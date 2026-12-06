"use client"

// 드립백·원두 사진 → AI 인식 → 취향에 맞는 추출 레시피 2개를 카드로 보여 준다(/coffee).
// AI 호출은 Econ2 Ask 와 같은 BAZE 게이트웨이를 브라우저에서 직접 부른다(키는 localStorage econ2.baze.key 를 함께 씀).
// 10초 안에 보이도록: 사진을 긴 변 768px JPEG 로 줄이고, 빠른 Haiku 모델 + 짧은 구조화 답(tool_use)만 받는다.
// 레시피 값은 lib/coffee-methods.ts 의 추출법 표를 바탕으로 AI 가 조정하고, 이상한 값은 기본 레시피로 되돌린다.

import { useCallback, useEffect, useRef, useState } from "react"
import { Camera, ChevronDown, Coffee, KeyRound, Pause, Play, RotateCcw, Square, Check, Loader2, ImageUp } from "lucide-react"
import {
  METHODS, METHOD_IDS, ROAST_LABEL, ROAST_TEMP, TASTES,
  fallbackPair, methodTable, templateRecipe,
  type Recipe, type Roast, type Taste,
} from "@/lib/coffee-methods"

const GW = "https://factchat-cloud.mindlogic.ai/v1/gateway"
const K_KEY = "econ2.baze.key"
const K_MODEL = "coffee.model"
const TARGET_MS = 10_000
const ABORT_MS = 30_000

type Bean = {
  name: string
  roaster: string
  origin: string
  process: string
  roast: Roast
  notes: string[]
  form: "drip_bag" | "whole_bean" | "ground" | "unknown"
  confidence: number
}
type Result = { bean: Bean; recipes: Recipe[]; ms: number; model: string }
type Phase = "idle" | "loading" | "done" | "error"

const ROASTS = Object.keys(ROAST_LABEL) as Roast[]
const FORM_LABEL: Record<Bean["form"], string> = { drip_bag: "드립백", whole_bean: "원두(홀빈)", ground: "분쇄 원두", unknown: "종류 모름" }

const TOOL = {
  name: "coffee_recipes",
  description: "사진 속 커피 정보와 취향에 맞는 추출 레시피 2개",
  input_schema: {
    type: "object",
    required: ["bean", "recipes"],
    properties: {
      bean: {
        type: "object",
        required: ["name", "roast", "form", "confidence"],
        properties: {
          name: { type: "string", description: "제품·원두 이름(읽은 그대로, 없으면 추정 설명)" },
          roaster: { type: "string" },
          origin: { type: "string", description: "산지(국가·지역·농장)" },
          process: { type: "string", description: "가공법(워시드·내추럴·허니 등)" },
          roast: { type: "string", enum: ROASTS },
          notes: { type: "array", items: { type: "string" }, maxItems: 4, description: "맛 노트(한국어)" },
          form: { type: "string", enum: ["drip_bag", "whole_bean", "ground", "unknown"] },
          confidence: { type: "number", description: "0~1, 사진에서 글자를 읽었으면 높게" },
        },
      },
      recipes: {
        type: "array",
        minItems: 2,
        maxItems: 2,
        items: {
          type: "object",
          required: ["method", "title", "why", "dose", "water", "temp", "grind", "total", "steps", "tip"],
          properties: {
            method: { type: "string", enum: METHOD_IDS },
            title: { type: "string" },
            why: { type: "string", description: "이 원두·취향에 왜 맞는지 한 문장" },
            dose: { type: "number" },
            water: { type: "number" },
            temp: { type: "number" },
            grind: { type: "string" },
            total: { type: "number", description: "총 시간(초)" },
            steps: {
              type: "array",
              items: {
                type: "object",
                required: ["at", "label"],
                properties: { at: { type: "number" }, label: { type: "string" }, to: { type: "number", description: "이 단계까지 누적 물 g" } },
              },
            },
            tip: { type: "string" },
          },
        },
      },
    },
  },
}

const system = (taste: Taste) => `너는 스페셜티 커피 바리스타다. 사진(드립백 포장·원두 봉투·원두 자체)을 보고 커피 정보를 읽은 뒤, 아래 추출법 표에서 2개를 골라 이 원두와 취향에 맞게 값을 조정한 레시피를 coffee_recipes 도구로만 답한다.

규칙
- 모든 글은 한국어, 짧게. why 는 한 문장, tip 은 한 문장, 단계 label 은 15자 안팎.
- 드립백이면 드립백 전용 방법(dripbag_*)을 쓴다. 원두·분쇄 원두면 드립백 전용은 쓰지 않는다.
- 취향 "${TASTES.find((t) => t.id === taste)!.label}"(${TASTES.find((t) => t.id === taste)!.hint})에 맞춘다. 아이스 취향이면 하나는 iced_pour.
- 로스팅이 밝을수록 물 온도↑·조금 가늘게, 어두울수록 온도↓·조금 굵게. 기준 온도: ${ROASTS.map((r) => `${r} ${ROAST_TEMP[r]}°C`).join(", ")}.
- 표의 단계 구조와 비율을 바탕으로 숫자만 조정한다(비율 1:12~1:17, 드립백은 원두 10~12g). steps 의 at 은 0부터 오름차순, to 는 누적 물 g, 마지막 to 는 water 이하.
- 사진에 커피가 없거나 읽을 수 없으면 confidence 를 0.2 이하로 두고 보이는 대로 추정한다.

추출법 표
${methodTable()}`

const num = (v: unknown, lo: number, hi: number, d: number) => {
  const n = typeof v === "number" ? v : Number(v)
  return Number.isFinite(n) ? Math.min(hi, Math.max(lo, Math.round(n))) : d
}
const str = (v: unknown, d = "") => (typeof v === "string" && v.trim() ? v.trim().slice(0, 120) : d)

function cleanBean(b: any): Bean {
  return {
    name: str(b?.name, "이름 모를 커피"),
    roaster: str(b?.roaster),
    origin: str(b?.origin),
    process: str(b?.process),
    roast: ROASTS.includes(b?.roast) ? b.roast : "medium",
    notes: Array.isArray(b?.notes) ? b.notes.filter((x: unknown) => typeof x === "string" && x.trim()).slice(0, 4) : [],
    form: ["drip_bag", "whole_bean", "ground", "unknown"].includes(b?.form) ? b.form : "unknown",
    confidence: Math.min(1, Math.max(0, Number(b?.confidence) || 0)),
  }
}

function cleanRecipe(r: any, bean: Bean, fallbackId: string): Recipe {
  const id = METHOD_IDS.includes(r?.method) ? r.method : fallbackId
  const base = templateRecipe(id, bean.roast)
  if (!r || typeof r !== "object") return base
  const water = num(r.water, 100, 400, base.water)
  const total = num(r.total, 60, 600, base.total)
  let steps = Array.isArray(r.steps)
    ? r.steps
        .map((s: any) => ({ at: num(s?.at, 0, total, -1), label: str(s?.label), to: s?.to == null ? undefined : num(s.to, 1, water, 0) || undefined }))
        .filter((s: { at: number; label: string }) => s.at >= 0 && s.label)
        .sort((a: { at: number }, b: { at: number }) => a.at - b.at)
    : []
  if (steps.length < 2 || steps[0].at !== 0) steps = base.steps
  return {
    method: id,
    title: str(r.title, base.title),
    why: str(r.why, base.why),
    dose: num(r.dose, 5, 40, base.dose),
    water,
    temp: num(r.temp, 80, 100, base.temp),
    grind: str(r.grind, base.grind),
    total,
    steps,
    tip: str(r.tip, base.tip),
  }
}

async function shrink(file: File): Promise<{ data: string; url: string }> {
  const bmp = await createImageBitmap(file, { imageOrientation: "from-image" } as ImageBitmapOptions)
  const s = Math.min(1, 768 / Math.max(bmp.width, bmp.height))
  const c = document.createElement("canvas")
  c.width = Math.round(bmp.width * s)
  c.height = Math.round(bmp.height * s)
  c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height)
  bmp.close?.()
  const url = c.toDataURL("image/jpeg", 0.8)
  return { data: url.split(",")[1], url }
}

async function pickModel(key: string, signal: AbortSignal) {
  const saved = localStorage.getItem(K_MODEL)
  if (saved) return saved
  const res = await fetch(GW + "/models/", { headers: { "x-api-key": key }, signal })
  if (!res.ok) throw new Error(res.status === 401 ? "API 키가 맞지 않아요. 키를 다시 넣어 주세요." : `모델 목록을 받지 못했어요(${res.status}).`)
  const j = await res.json()
  const ids: string[] = (Array.isArray(j) ? j : j.data || j.models || []).map((m: any) => (typeof m === "string" ? m : m.id || m.name)).filter(Boolean)
  const ver = (id: string) => (id.match(/\d+/g) || []).map(Number)
  const newest = (a: string, b: string) => { const x = ver(a), y = ver(b); for (let k = 0; k < Math.max(x.length, y.length); k++) if ((y[k] || 0) !== (x[k] || 0)) return (y[k] || 0) - (x[k] || 0); return 0 }
  const m = ids.filter((i) => /claude.*haiku/i.test(i)).sort(newest)[0] || ids.filter((i) => /claude.*sonnet/i.test(i)).sort(newest)[0] || ids.filter((i) => /claude/i.test(i)).sort(newest)[0]
  if (!m) throw new Error("이 키로 쓸 수 있는 Claude 모델이 없어요.")
  localStorage.setItem(K_MODEL, m)
  return m
}

async function analyze(key: string, image: string, taste: Taste, signal: AbortSignal): Promise<Omit<Result, "ms">> {
  const model = await pickModel(key, signal)
  const res = await fetch(GW + "/claude/v1/messages", {
    method: "POST",
    signal,
    headers: { "content-type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01" },
    body: JSON.stringify({
      model,
      max_tokens: 1200,
      system: [{ type: "text", text: system(taste) }],
      tools: [TOOL],
      tool_choice: { type: "tool", name: TOOL.name },
      messages: [{ role: "user", content: [
        { type: "image", source: { type: "base64", media_type: "image/jpeg", data: image } },
        { type: "text", text: `이 커피에 맞는 레시피 2개. 취향: ${TASTES.find((t) => t.id === taste)!.label}` },
      ] }],
    }),
  })
  if (!res.ok) {
    let msg = ""
    try { const j = await res.json(); msg = j?.error?.message || j?.detail?.message || "" } catch {}
    if (res.status === 404 || /model/i.test(msg)) localStorage.removeItem(K_MODEL)
    throw new Error(res.status === 401 ? "API 키가 맞지 않아요. 키를 다시 넣어 주세요." : res.status === 429 || res.status >= 500 ? "AI 서비스가 바빠요. 잠시 뒤 다시 해 주세요." : `AI 요청이 거절됐어요(${res.status}) ${msg}`.trim())
  }
  const j = await res.json()
  const input = (j.content || []).find((b: any) => b.type === "tool_use")?.input
  if (!input) throw new Error("AI 답을 읽지 못했어요. 다시 해 주세요.")
  const bean = cleanBean(input.bean)
  const pair = fallbackPair(bean.form, taste)
  const raw: any[] = Array.isArray(input.recipes) ? input.recipes : []
  const recipes = [0, 1].map((i) => cleanRecipe(raw[i], bean, pair[i]))
  if (recipes[0].method === recipes[1].method) recipes[1] = templateRecipe(pair.find((p) => p !== recipes[0].method)!, bean.roast)
  return { bean, recipes, model }
}

const mmss = (sec: number) => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, "0")}`

export function CoffeeRecipe() {
  const [key, setKey] = useState("")
  const [keyOpen, setKeyOpen] = useState(false)
  const [taste, setTaste] = useState<Taste>("balanced")
  const [photo, setPhoto] = useState<{ data: string; url: string } | null>(null)
  const [phase, setPhase] = useState<Phase>("idle")
  const [err, setErr] = useState("")
  const [result, setResult] = useState<Result | null>(null)
  const [elapsed, setElapsed] = useState(0)
  const ctl = useRef<AbortController | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const outRef = useRef<HTMLDivElement>(null)

  // 휴대폰에서는 진행 상태·결과가 화면 아래에 생기므로 보이게 내린다
  useEffect(() => { if (phase === "loading" || phase === "done") outRef.current?.scrollIntoView({ behavior: "smooth", block: phase === "done" ? "start" : "nearest" }) }, [phase])

  useEffect(() => { const k = localStorage.getItem(K_KEY) || ""; setKey(k); if (!k) setKeyOpen(true) }, [])

  const run = useCallback(async (p = photo, t = taste) => {
    if (!p) return
    if (!key) { setKeyOpen(true); setErr("먼저 BAZE API 키를 넣어 주세요."); setPhase("error"); return }
    ctl.current?.abort()
    const c = new AbortController()
    ctl.current = c
    const t0 = performance.now()
    setPhase("loading"); setErr(""); setResult(null); setElapsed(0)
    const tick = setInterval(() => setElapsed(performance.now() - t0), 100)
    const kill = setTimeout(() => c.abort("timeout"), ABORT_MS)
    try {
      const r = await analyze(key, p.data, t, c.signal)
      setResult({ ...r, ms: performance.now() - t0 })
      setPhase("done")
    } catch (e: any) {
      if (c.signal.aborted) { setErr(c.signal.reason === "timeout" ? "30초가 지나 멈췄어요. 다시 해 주세요." : "분석을 멈췄어요."); setPhase("error") }
      else { setErr(e?.message || "알 수 없는 오류"); setPhase("error") }
    } finally {
      clearInterval(tick); clearTimeout(kill)
      if (ctl.current === c) ctl.current = null
    }
  }, [key, photo, taste])

  const onFile = async (f?: File | null) => {
    if (!f) return
    try {
      const p = await shrink(f)
      setPhoto(p)
      run(p)
    } catch { setErr("사진을 열지 못했어요. JPG·PNG 로 다시 올려 주세요."); setPhase("error") }
  }

  const saveKey = (k: string) => {
    k = k.trim()
    if (k) localStorage.setItem(K_KEY, k); else localStorage.removeItem(K_KEY)
    localStorage.removeItem(K_MODEL)
    setKey(k); setKeyOpen(!k)
    if (k && phase === "error") setErr("")
  }

  return (
    <div className="mx-auto w-full max-w-3xl space-y-5">
      {/* 1. 취향 + 사진 */}
      <section className="rounded-2xl border border-[#e6d9c8] bg-[#fbf7f1] p-4 sm:p-5">
        <p className="mb-2 text-sm font-semibold text-[#5b3a29]">어떤 맛이 좋아요?</p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {TASTES.map((t) => (
            <button key={t.id} type="button" onClick={() => { setTaste(t.id); if (photo && phase !== "loading") run(photo, t.id) }}
              aria-pressed={taste === t.id}
              className={`rounded-xl border px-3 py-2 text-left transition-colors ${taste === t.id ? "border-[#6f4e37] bg-[#6f4e37] text-white" : "border-[#e6d9c8] bg-white text-[#5b3a29] hover:border-[#c8a98a]"}`}>
              <span className="block text-sm font-semibold">{t.label}</span>
              <span className={`block text-[11px] leading-tight ${taste === t.id ? "text-white/80" : "text-[#8a6d5a]"}`}>{t.hint}</span>
            </button>
          ))}
        </div>

        <input ref={fileRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => { onFile(e.target.files?.[0]); e.target.value = "" }} />
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => { e.preventDefault(); onFile(e.dataTransfer.files?.[0]) }}
          className="mt-4 flex flex-col items-center gap-3 rounded-xl border-2 border-dashed border-[#d8c3aa] bg-white p-4 sm:flex-row">
          {photo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={photo.url} alt="올린 커피 사진" className="h-28 w-28 shrink-0 rounded-lg object-cover" />
          ) : (
            <div className="flex h-28 w-28 shrink-0 items-center justify-center rounded-lg bg-[#f3eadf] text-[#b08f73]"><Coffee className="h-10 w-10" /></div>
          )}
          <div className="min-w-0 flex-1 text-center sm:text-left">
            <p className="text-sm font-semibold text-[#5b3a29]">드립백·원두 봉투를 찍어 올리세요</p>
            <p className="mt-0.5 text-xs text-[#8a6d5a]">이름·산지·로스팅이 보이게 찍으면 더 정확해요. 사진을 끌어다 놓아도 됩니다.</p>
            <div className="mt-3 flex flex-wrap justify-center gap-2 sm:justify-start">
              <button type="button" onClick={() => fileRef.current?.click()} disabled={phase === "loading"}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#6f4e37] px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
                {photo ? <ImageUp className="h-4 w-4" /> : <Camera className="h-4 w-4" />}{photo ? "다른 사진" : "사진 찍기·올리기"}
              </button>
              {photo && phase !== "loading" && (
                <button type="button" onClick={() => run()} className="inline-flex items-center gap-1.5 rounded-full border border-[#6f4e37] px-4 py-2 text-sm font-semibold text-[#6f4e37]">
                  <RotateCcw className="h-4 w-4" />다시 분석
                </button>
              )}
            </div>
          </div>
        </div>

        {/* API 키 */}
        <div className="mt-3 text-xs text-[#8a6d5a]">
          <button type="button" onClick={() => setKeyOpen((o) => !o)} className="inline-flex items-center gap-1 underline-offset-2 hover:underline">
            <KeyRound className="h-3.5 w-3.5" />{key ? "BAZE 키 저장됨 · 바꾸기" : "BAZE API 키 넣기"}
          </button>
          {keyOpen && (
            <form className="mt-2 flex gap-2" onSubmit={(e) => { e.preventDefault(); saveKey(String(new FormData(e.currentTarget).get("k") || "")) }}>
              <input name="k" type="password" autoComplete="off" spellCheck={false} defaultValue={key} placeholder="baze_…"
                className="min-w-0 flex-1 rounded-lg border border-[#e6d9c8] bg-white px-3 py-1.5 text-sm text-[#3b2a20]" />
              <button className="shrink-0 rounded-lg bg-[#3b2a20] px-3 py-1.5 text-sm font-semibold text-white">저장</button>
            </form>
          )}
          {keyOpen && <p className="mt-1">키는 이 브라우저에만 저장돼요(Econ2 Ask 와 같은 키).</p>}
        </div>
      </section>

      <div ref={outRef} className="scroll-mt-20 space-y-5">
      {/* 2. 진행 상태 */}
      {phase === "loading" && (
        <section aria-live="polite" className="rounded-2xl border border-[#e6d9c8] bg-white p-4">
          <div className="flex items-center gap-3">
            <Loader2 className="h-5 w-5 shrink-0 animate-spin text-[#6f4e37]" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-[#3b2a20]">{elapsed < 2500 ? "사진 속 글자 읽는 중" : elapsed < 6000 ? "원두 특성 파악 중" : "레시피 맞추는 중"} · {(elapsed / 1000).toFixed(1)}초</p>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#f3eadf]">
                <div className="h-full rounded-full bg-[#6f4e37] transition-[width] duration-100" style={{ width: `${Math.min(100, (elapsed / TARGET_MS) * 100)}%` }} />
              </div>
            </div>
            <button type="button" onClick={() => ctl.current?.abort("user")} className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#c0392b] px-3 py-1.5 text-sm font-semibold text-[#c0392b]">
              <Square className="h-3.5 w-3.5" />정지
            </button>
          </div>
        </section>
      )}
      {phase === "error" && err && <p role="alert" className="rounded-xl bg-[#fdecea] px-4 py-3 text-sm text-[#a5281b]">{err}</p>}

      {/* 3. 결과 */}
      {phase === "done" && result && (
        <>
          <BeanCard bean={result.bean} ms={result.ms} />
          <div className="grid items-start gap-4 md:grid-cols-2">
            {result.recipes.map((r, i) => <RecipeCard key={r.method + i} recipe={r} index={i} defaultOpen={i === 0} />)}
          </div>
        </>
      )}
      </div>
    </div>
  )
}

function BeanCard({ bean, ms }: { bean: Bean; ms: number }) {
  const rows = [["산지", bean.origin], ["가공", bean.process], ["로스터리", bean.roaster]].filter(([, v]) => v)
  return (
    <section className="coffee-pop rounded-2xl border border-[#e6d9c8] bg-white p-4 sm:p-5">
      <div className="flex flex-wrap items-center gap-2 text-[11px]">
        <span className="rounded-full bg-[#f3eadf] px-2 py-0.5 font-semibold text-[#6f4e37]">{FORM_LABEL[bean.form]}</span>
        <span className="rounded-full bg-[#3b2a20] px-2 py-0.5 font-semibold text-white">{ROAST_LABEL[bean.roast]} 로스팅</span>
        {bean.confidence < 0.4 && <span className="rounded-full bg-[#fff4d6] px-2 py-0.5 text-[#8a6100]">사진에서 잘 안 보여 추정했어요</span>}
        <span className="ml-auto font-mono text-[#a08a78]">{(ms / 1000).toFixed(1)}초</span>
      </div>
      <h2 className="mt-2 break-keep text-lg font-bold text-[#3b2a20]">{bean.name}</h2>
      {rows.length > 0 && (
        <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 text-sm">
          {rows.map(([k, v]) => <div key={k} className="contents"><dt className="text-[#8a6d5a]">{k}</dt><dd className="min-w-0 break-words text-[#3b2a20]">{v}</dd></div>)}
        </dl>
      )}
      {bean.notes.length > 0 && <div className="mt-3 flex flex-wrap gap-1.5">{bean.notes.map((n) => <span key={n} className="rounded-full border border-[#e6d9c8] px-2.5 py-0.5 text-xs text-[#6f4e37]">{n}</span>)}</div>}
    </section>
  )
}

function RecipeCard({ recipe: r, index, defaultOpen }: { recipe: Recipe; index: number; defaultOpen: boolean }) {
  const [open, setOpen] = useState(defaultOpen)
  const [ms, setMs] = useState(0)
  const [state, setState] = useState<"ready" | "running" | "paused" | "done">("ready")
  const base = useRef(0)
  const lastStep = useRef(-1)

  useEffect(() => {
    if (state !== "running") return
    const id = setInterval(() => setMs(performance.now() - base.current), 200)
    return () => clearInterval(id)
  }, [state])

  const sec = ms / 1000
  const cur = r.steps.reduce((k, s, i) => (s.at <= sec ? i : k), 0)
  useEffect(() => {
    if (state === "running" && cur !== lastStep.current) { if (lastStep.current >= 0) navigator.vibrate?.(120); lastStep.current = cur }
  }, [cur, state])

  const start = () => { base.current = performance.now() - ms; setState("running"); setOpen(true) }
  const pause = () => { setMs(performance.now() - base.current); setState("paused") }
  const finish = () => { if (state === "running") setMs(performance.now() - base.current); setState("done") }
  const reset = () => { setMs(0); lastStep.current = -1; setState("ready") }

  const ratio = (r.water / r.dose).toFixed(1).replace(/\.0$/, "")
  const pct = Math.min(100, (sec / r.total) * 100)
  const over = sec >= r.total && state === "running"
  const name = METHODS.find((m) => m.id === r.method)?.name ?? r.title

  return (
    <article className="coffee-pop overflow-hidden rounded-2xl border border-[#e6d9c8] bg-white shadow-sm" style={{ animationDelay: `${120 + index * 120}ms` }}>
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="flex w-full items-start gap-3 bg-[#3b2a20] p-4 text-left text-white">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#c8a98a] font-mono text-sm font-bold text-[#3b2a20]">{index + 1}</span>
        <span className="min-w-0 flex-1">
          <span className="block break-keep text-base font-bold">{r.title}</span>
          <span className="block text-[11px] text-white/60">{name}</span>
          <span className="mt-1.5 flex flex-wrap gap-x-3 gap-y-0.5 font-mono text-xs text-white/85">
            <span>{r.dose}g : {r.water}g (1:{ratio})</span><span>{r.temp}°C</span><span>{mmss(r.total)}</span>
          </span>
        </span>
        <ChevronDown className={`mt-1 h-5 w-5 shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      <div className={`grid transition-[grid-template-rows] duration-300 ease-out ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
        <div className="min-h-0 overflow-hidden">
          <div className="space-y-3 p-4">
            <p className="break-keep text-sm text-[#5b3a29]">{r.why}</p>
            <p className="text-xs text-[#8a6d5a]">분쇄: <span className="text-[#3b2a20]">{r.grind}</span></p>

            {/* 타이머 */}
            <div className="rounded-xl bg-[#fbf7f1] p-3">
              <div className="flex items-baseline justify-between gap-2">
                <span className={`font-mono text-3xl font-bold tabular-nums ${over ? "text-[#c0392b]" : "text-[#3b2a20]"}`}>{mmss(sec)}</span>
                <span className="text-xs text-[#8a6d5a]">{state === "done" ? "완료 ✓" : over ? "시간 다 됐어요 — 완료를 누르세요" : `/ ${mmss(r.total)}`}</span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#eadccb]">
                <div className={`h-full rounded-full transition-[width] duration-200 ${state === "done" ? "bg-[#2e7d32]" : "bg-[#6f4e37]"}`} style={{ width: `${state === "done" ? 100 : pct}%` }} />
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {state === "running" ? (
                  <Btn onClick={pause} icon={<Pause className="h-4 w-4" />} label="정지" tone="line" />
                ) : state !== "done" ? (
                  <Btn onClick={start} icon={<Play className="h-4 w-4" />} label={state === "paused" ? "계속" : "시작"} tone="solid" />
                ) : null}
                {(state === "running" || state === "paused") && <Btn onClick={finish} icon={<Check className="h-4 w-4" />} label="완료" tone="ok" />}
                {state !== "ready" && <Btn onClick={reset} icon={<RotateCcw className="h-4 w-4" />} label="처음부터" tone="ghost" />}
              </div>
            </div>

            <ol className="space-y-1">
              {r.steps.map((s, i) => {
                const active = state !== "ready" && state !== "done" && i === cur
                const past = state === "done" || (state !== "ready" && i < cur)
                return (
                  <li key={i} className={`flex gap-3 rounded-lg px-2 py-1.5 text-sm transition-colors ${active ? "bg-[#6f4e37] text-white" : past ? "text-[#b5a091]" : "text-[#3b2a20]"}`}>
                    <span className="w-10 shrink-0 font-mono tabular-nums">{mmss(s.at)}</span>
                    <span className="min-w-0 flex-1 break-keep">{s.label}</span>
                    {s.to != null && <span className={`shrink-0 font-mono tabular-nums ${active ? "text-white" : "text-[#8a6d5a]"}`}>{s.to}g</span>}
                  </li>
                )
              })}
            </ol>
            <p className="break-keep rounded-lg border-l-4 border-[#c8a98a] bg-[#fbf7f1] px-3 py-2 text-xs text-[#5b3a29]">💡 {r.tip}</p>
          </div>
        </div>
      </div>
    </article>
  )
}

function Btn({ onClick, icon, label, tone }: { onClick: () => void; icon: React.ReactNode; label: string; tone: "solid" | "line" | "ok" | "ghost" }) {
  const cls = {
    solid: "bg-[#6f4e37] text-white",
    line: "border border-[#6f4e37] text-[#6f4e37] bg-white",
    ok: "bg-[#2e7d32] text-white",
    ghost: "text-[#8a6d5a]",
  }[tone]
  return <button type="button" onClick={onClick} className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold ${cls}`}>{icon}{label}</button>
}
