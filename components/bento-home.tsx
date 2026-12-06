"use client"

// 메인 홈(/ , 시안 주소 /home-draft 도 같은 화면): 화면 한 장을 꽉 채우는 벤토 그리드.
// - 칸(slot)의 모양은 SLOTS 와 globals.css 의 grid-template-areas 가 정하고, 어느 칸에 무엇(tile)이 들어갈지는 layout 이 정한다.
// - "배치 바꾸기"를 켜면 칸을 끌어 다른 칸에 놓아 서로 자리를 바꾼다(휴대폰은 길게 눌러 끈다). 배치는 이 브라우저의 localStorage 에만 저장된다.
// - 사진 글(갤러리)은 기본 배치에서 작은 칸에 둔다. 큰 칸으로 끌어 놓으면 크게 보인다.
// - Playlist 는 페이지를 옮기지 않고 이 화면 위에 창(<dialog>)으로 연다. /playlist 페이지는 바로가기용으로 그대로 둔다.
// - 색은 두 벌: Magpie(물까치 로고의 푸른 회색, 기본) · Noir(검정·노랑). 색 옆 조절 단추로 칸 사이 여백과 모서리 둥글기를 바꾼다.

import Image from "next/image"
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"
import { createPortal } from "react-dom"
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  TouchSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core"
import type { Post } from "@/lib/posts"
import { FEATURES } from "@/lib/features"

const STORAGE_KEY = "home-bento-layout-v2"
const THEME_KEY = "home-bento-theme-v1"
const PLAYLIST_ID = "05-playlist"
const SPOTIFY_SRC =
  "https://open.spotify.com/embed/playlist/4RuCo76AS11MiS9cpbnEqP?utm_source=generator&theme=0&si=38fb8c4cc6f04b79"

const THEMES = [
  { id: "magpie", name: "Magpie", swatch: "#3d6a96" },
  { id: "noir", name: "Noir", swatch: "#ffd400" },
] as const
const SHAPE_KEY = "home-bento-shape-v1"
type Shape = { gap: number; radius: number }
const DEFAULT_SHAPE: Shape = { gap: 8, radius: 6 }
const GAP_MAX = 24
const RADIUS_MAX = 28
type ThemeId = (typeof THEMES)[number]["id"]

// 칸 이름 = grid-area 이름. size 는 그 칸에 들어간 글을 얼마나 자세히 그릴지 정한다.
const SLOTS = ["brand", "p1", "p2", "magpie", "hero", "big", "sepa", "p3", "feat"] as const
type Slot = (typeof SLOTS)[number]
const SLOT_SIZE: Record<Slot, "s" | "m" | "l"> = {
  brand: "m", p1: "s", p2: "s", magpie: "m", hero: "l", big: "l", sepa: "m", p3: "s", feat: "m",
}

type Layout = Record<Slot, string>

function defaultLayout(posts: Post[]): Layout {
  // 연구 글을 큰 칸에, 사진·기타 글은 작은 칸에.
  const research = posts.find((p) => p.category === "RESEARCH") ?? posts[0]
  const rest = posts.filter((p) => p !== research)
  const id = (p?: Post) => (p ? `post:${p.id}` : "empty")
  return {
    brand: "brand", magpie: "magpie", hero: "hero", sepa: "sepa", feat: "feat",
    big: id(research), p1: id(rest[0]), p2: id(rest[1]), p3: id(rest[2]),
  }
}

function isValidLayout(v: unknown, def: Layout): v is Layout {
  if (!v || typeof v !== "object") return false
  const values = SLOTS.map((s) => (v as Record<string, unknown>)[s])
  if (values.some((x) => typeof x !== "string")) return false
  // 글이 늘거나 줄면 저장된 배치는 버리고 기본값으로 돌아간다.
  return [...values].sort().join("|") === Object.values(def).sort().join("|")
}

export function BentoHome({ posts }: { posts: Post[] }) {
  const def = useMemo(() => defaultLayout(posts), [posts])
  const [layout, setLayout] = useState<Layout>(def)
  const [editing, setEditing] = useState(false)
  const [theme, setTheme] = useState<ThemeId>("magpie")
  const [shape, setShape] = useState<Shape>(DEFAULT_SHAPE)
  const [activeSlot, setActiveSlot] = useState<Slot | null>(null)
  const [playlistOpen, setPlaylistOpen] = useState(false)

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null")
      if (isValidLayout(saved, def)) setLayout(saved)
      const t = localStorage.getItem(THEME_KEY)
      if (THEMES.some((x) => x.id === t)) setTheme(t as ThemeId)
      const sh = JSON.parse(localStorage.getItem(SHAPE_KEY) ?? "null")
      if (sh && typeof sh.gap === "number" && typeof sh.radius === "number") {
        setShape({ gap: Math.min(GAP_MAX, Math.max(0, sh.gap)), radius: Math.min(RADIUS_MAX, Math.max(0, sh.radius)) })
      }
    } catch {}
  }, [def])

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 220, tolerance: 8 } }),
  )

  function onDragStart(e: DragStartEvent) {
    setActiveSlot(e.active.id as Slot)
  }
  function onDragEnd(e: DragEndEvent) {
    setActiveSlot(null)
    const from = e.active.id as Slot
    const to = e.over?.id as Slot | undefined
    if (!to || from === to) return
    setLayout((prev) => {
      const next = { ...prev, [from]: prev[to], [to]: prev[from] }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      return next
    })
  }
  function reset() {
    localStorage.removeItem(STORAGE_KEY)
    setLayout(def)
  }
  function changeShape(next: Shape) {
    localStorage.setItem(SHAPE_KEY, JSON.stringify(next))
    setShape(next)
  }
  function pickTheme(t: ThemeId) {
    localStorage.setItem(THEME_KEY, t)
    setTheme(t)
  }

  const postById = useMemo(() => new Map(posts.map((p) => [`post:${p.id}`, p])), [posts])
  const playlist = posts.find((p) => p.id === PLAYLIST_ID)
  const controlProps = { editing, theme, shape, onEdit: () => setEditing((v) => !v), onReset: reset, onTheme: pickTheme, onShape: changeShape }
  const controls = { edit: <Controls part="edit" {...controlProps} />, style: <Controls part="style" {...controlProps} /> }
  const tileFor = (slot: Slot) => (
    <Tile
      tileId={layout[slot]}
      size={SLOT_SIZE[slot]}
      post={postById.get(layout[slot])}
      controls={controls}
      onOpenPlaylist={() => setPlaylistOpen(true)}
    />
  )

  return (
    <main
      className={`bento bento-${theme} min-h-svh bg-[var(--b-page)] p-[var(--b-gap)] text-[var(--b-ink)]`}
      style={{ ["--b-gap" as string]: `${shape.gap}px`, ["--b-radius" as string]: `${shape.radius}px` }}
    >
      <h1 className="sr-only">Field File</h1>

      <DndContext sensors={sensors} onDragStart={onDragStart} onDragEnd={onDragEnd} onDragCancel={() => setActiveSlot(null)}>
        <div className="bento-grid">
          {SLOTS.map((slot) => (
            <Cell key={slot} slot={slot} editing={editing}>
              {tileFor(slot)}
            </Cell>
          ))}
        </div>
        <DragOverlay dropAnimation={{ duration: 180, easing: "cubic-bezier(0.23, 1, 0.32, 1)" }}>
          {activeSlot ? (
            <div className="h-full w-full overflow-hidden rounded-[var(--b-radius)] shadow-2xl ring-2 ring-[var(--b-accent)]">{tileFor(activeSlot)}</div>
          ) : null}
        </DragOverlay>
      </DndContext>

      {playlist && <PlaylistWindow post={playlist} open={playlistOpen} onClose={() => setPlaylistOpen(false)} />}
    </main>
  )
}

function Cell({ slot, editing, children }: { slot: Slot; editing: boolean; children: React.ReactNode }) {
  const drag = useDraggable({ id: slot, disabled: !editing })
  const drop = useDroppable({ id: slot, disabled: !editing })
  const setRef = (el: HTMLDivElement | null) => {
    drag.setNodeRef(el)
    drop.setNodeRef(el)
  }
  return (
    <div
      ref={setRef}
      style={{ gridArea: slot }}
      {...(editing ? { ...drag.attributes, ...drag.listeners } : {})}
      className={`relative min-h-0 min-w-0 overflow-hidden rounded-[var(--b-radius)] ${
        editing ? "bento-editing cursor-grab touch-none select-none [&_a]:pointer-events-none [&_[data-tile-action]]:pointer-events-none" : ""
      } ${drag.isDragging ? "opacity-30" : ""} ${
        drop.isOver && !drag.isDragging ? "ring-2 ring-[var(--b-accent)] ring-offset-2 ring-offset-[var(--b-page)]" : ""
      }`}
    >
      {children}
    </div>
  )
}

// 브랜드 칸 도구 두 묶음: part="edit" 배치 바꾸기 · 처음대로(왼쪽 위), part="style" 색 두 벌 · 여백/모서리 조절(오른쪽 아래).
// 끄는 중에도 눌리도록 pointerdown 이 칸으로 올라가지 않게 막는다.
function Controls({
  part, editing, theme, shape, onEdit, onReset, onTheme, onShape,
}: {
  part: "edit" | "style"; editing: boolean; theme: ThemeId; shape: Shape
  onEdit: () => void; onReset: () => void; onTheme: (t: ThemeId) => void; onShape: (s: Shape) => void
}) {
  const btn = "bento-press rounded-[calc(var(--b-radius)*0.6)] px-3 py-1.5 text-xs font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--b-accent)]"
  return (
    <div
      onPointerDown={(e) => e.stopPropagation()}
      onTouchStart={(e) => e.stopPropagation()}
      className="flex items-center gap-1 rounded-[calc(var(--b-radius)*0.8)] bg-[var(--b-tile)]/85 p-1 text-[var(--b-ink)] shadow-sm ring-1 ring-[var(--b-line)] backdrop-blur-md"
    >
      {part === "edit" ? (
      <>
      <button
        type="button"
        onClick={onEdit}
        aria-pressed={editing}
        className={`${btn} ${editing ? "bg-[var(--b-accent)] text-[var(--b-on-accent)]" : "hover:bg-[var(--b-soft)]"}`}
      >
        {editing ? "완료" : "배치 바꾸기"}
      </button>
      {editing && (
        <button type="button" onClick={onReset} className={`${btn} hover:bg-[var(--b-soft)]`}>
          처음대로
        </button>
      )}
      </>
      ) : (
      <>
      {/* 고른 색은 얇은 테(1.5px)를 2px 띄워 두르고, 원 사이를 10px 띄워 테가 옆 원에 닿지 않게 한다 */}
      <span role="radiogroup" aria-label="색" className="flex items-center gap-2.5 px-2">
        {THEMES.map((t) => (
          <button
            key={t.id}
            type="button"
            role="radio"
            aria-checked={theme === t.id}
            aria-label={t.name}
            title={t.name}
            onClick={() => onTheme(t.id)}
            className={`bento-press h-4 w-4 rounded-full ring-offset-2 ring-offset-[var(--b-tile)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--b-accent)] ${
              theme === t.id ? "ring-[1.5px] ring-[var(--b-ink)]/55" : "ring-1 ring-black/10 ring-offset-0"
            }`}
            style={{ background: t.swatch }}
          />
        ))}
      </span>
      <ShapeButton shape={shape} onShape={onShape} />
      </>
      )}
    </div>
  )
}

// 색 바로 옆 조절 단추: 누르면 단추 아래에 작은 창(여백 · 모서리 슬라이더)이 단추 쪽에서 펼쳐진다.
// 칸이 overflow-hidden 이라 창은 <main> 으로 옮겨(portal) 단추 위치에 고정으로 띄운다. 바깥 누르기 · Esc 로 닫는다.
function ShapeButton({ shape, onShape }: { shape: Shape; onShape: (s: Shape) => void }) {
  const btnRef = useRef<HTMLButtonElement>(null)
  const popRef = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [pos, setPos] = useState<{ top: number; left: number; origin: string } | null>(null)

  useLayoutEffect(() => {
    if (!open) return
    const place = () => {
      const r = btnRef.current?.getBoundingClientRect()
      if (!r) return
      const w = 248
      const left = Math.max(8, Math.min(window.innerWidth - w - 8, r.right - w))
      // 창이 단추 쪽에서 펼쳐지도록 변형 기준점을 단추 가운데 위로 둔다
      setPos({ top: r.bottom + 8, left, origin: `${Math.round(r.left + r.width / 2 - left)}px 0` })
    }
    place()
    window.addEventListener("resize", place)
    window.addEventListener("scroll", place, true)
    return () => {
      window.removeEventListener("resize", place)
      window.removeEventListener("scroll", place, true)
    }
  }, [open, shape.gap])   // 여백을 바꾸면 단추가 움직이니 창도 따라간다

  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node
      if (!popRef.current?.contains(t) && !btnRef.current?.contains(t)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false)
        btnRef.current?.focus()
      }
    }
    document.addEventListener("pointerdown", onDown, true)
    document.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("pointerdown", onDown, true)
      document.removeEventListener("keydown", onKey)
    }
  }, [open])

  return (
    <>
      <button
        ref={btnRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label="여백과 모서리 조절"
        title="여백 · 모서리"
        className={`bento-press grid h-7 w-7 place-items-center rounded-[calc(var(--b-radius)*0.6)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--b-accent)] ${
          open ? "bg-[var(--b-soft)]" : "hover:bg-[var(--b-soft)]"
        }`}
      >
        <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" aria-hidden>
          <path d="M2 4.5h7M12.5 4.5H14M2 11.5h2M7.5 11.5H14" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
          <circle cx="10.75" cy="4.5" r="1.75" fill="none" stroke="currentColor" strokeWidth="1.4" />
          <circle cx="5.75" cy="11.5" r="1.75" fill="none" stroke="currentColor" strokeWidth="1.4" />
        </svg>
      </button>
      {open &&
        pos &&
        createPortal(
          <div
            ref={popRef}
            role="dialog"
            aria-label="여백과 모서리"
            className="bento-pop fixed z-[60] grid w-[208px] gap-2.5 rounded-[calc(var(--b-radius)+4px)] bg-[var(--b-tile)]/90 px-3.5 py-3 text-[var(--b-ink)] shadow-[0_0_0_0.5px_rgb(0_0_0/0.12),0_16px_40px_-12px_rgb(0_0_0/0.35)] backdrop-blur-xl"
            style={{ top: pos.top, left: pos.left, transformOrigin: pos.origin }}
          >
            <ShapeSlider label="여백" value={shape.gap} max={GAP_MAX} onChange={(gap) => onShape({ ...shape, gap })} />
            <ShapeSlider label="모서리" value={shape.radius} max={RADIUS_MAX} onChange={(radius) => onShape({ ...shape, radius })} />
          </div>,
          // 테마 색 변수(--b-*)를 이어받도록 body 가 아니라 화면 최상위 <main class="bento"> 안에 띄운다
          document.querySelector<HTMLElement>("main.bento") ?? document.body,
        )}
    </>
  )
}

function ShapeSlider({ label, value, max, onChange }: { label: string; value: number; max: number; onChange: (v: number) => void }) {
  return (
    <label className="flex items-center gap-3 text-xs">
      <span className="w-9 shrink-0 text-[var(--b-mute)]">{label}</span>
      <input
        type="range"
        min={0}
        max={max}
        step={1}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-label={`${label} ${value}px`}
        className="bento-range min-w-0 flex-1"
      />
    </label>
  )
}

/* ───────── Playlist 창 ───────── */

// 애플 시트처럼: 화면을 살짝 어둡게 덮고(흐리지 않음), 가운데(휴대폰은 아래)에서 떠오르는 둥근 창. Esc · 바깥 누르기 · 닫기 단추로 닫는다.
// <dialog>.showModal() 이 포커스 가두기 · Esc · 배경 스크롤을 맡는다. Spotify 는 창을 처음 열 때만 불러온다.
function PlaylistWindow({ post, open, onClose }: { post: Post; open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const [loaded, setLoaded] = useState(false)
  const [closing, setClosing] = useState(false)

  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) {
      setLoaded(true)
      setClosing(false)
      d.showModal()
    } else if (!open && d.open) {
      // 닫힘은 열림보다 짧게(180ms) 사라지고 나서 dialog 를 닫는다.
      setClosing(true)
      const t = setTimeout(() => {
        d.close()
        setClosing(false)
      }, 180)
      return () => clearTimeout(t)
    }
  }, [open])

  return (
    <dialog
      ref={ref}
      aria-labelledby="playlist-title"
      data-closing={closing || undefined}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
      className="bento-sheet"
    >
      <div className="bento-sheet-panel">
        <header className="flex h-12 items-center justify-between gap-3 pl-5 pr-2.5">
          <div className="min-w-0">
            <h2 id="playlist-title" className="truncate text-[0.95rem] font-semibold tracking-[-0.01em]">
              {post.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="bento-press grid h-8 w-8 place-items-center rounded-full bg-black/[0.06] text-black/60 hover:bg-black/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0a84ff]"
          >
            <svg viewBox="0 0 12 12" className="h-3 w-3" aria-hidden>
              <path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </button>
        </header>
        <div className="bento-sheet-body relative grid place-items-center overflow-hidden px-4 pb-4">
          <Image
            src={post.image ?? "/placeholder.svg"}
            alt=""
            fill
            sizes="680px"
            className="object-cover"
          />
          <div className="bento-sheet-player relative h-[min(560px,66svh)] w-full overflow-hidden rounded-xl bg-black/20 shadow-xl">
            {loaded && (
              <iframe
                title="Spotify 플레이리스트"
                src={SPOTIFY_SRC}
                width="100%"
                height="100%"
                className="block h-full border-0"
                allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                loading="lazy"
              />
            )}
          </div>
        </div>
      </div>
    </dialog>
  )
}

/* ───────── 칸 안에 그리는 것들 ───────── */

function Tile({
  tileId, size, post, controls, onOpenPlaylist,
}: { tileId: string; size: "s" | "m" | "l"; post?: Post; controls: BrandControls; onOpenPlaylist: () => void }) {
  if (post) return <PostTile post={post} size={size} onOpenPlaylist={onOpenPlaylist} />
  switch (tileId) {
    case "brand": return <BrandTile controls={controls} />
    case "hero": return <HeroTile />
    case "magpie": return <MagpieTile />
    case "sepa": return <SepaTile />
    case "feat": return <FeaturesTile />
    default: return <div className="h-full w-full bg-[var(--b-soft)]" />
  }
}

const tileLink =
  "bento-press group relative block h-full w-full focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-[var(--b-accent)]"

type BrandControls = { edit: React.ReactNode; style: React.ReactNode }

// 색 · 여백/모서리는 오른쪽 아래. 배치 바꾸기 단추는 뺐다(2026-12-06) — 저장해 둔 배치는 그대로 쓴다.
function BrandTile({ controls }: { controls: BrandControls }) {
  return (
    <div className="relative flex h-full w-full flex-col justify-between gap-4 bg-[var(--b-brand)] p-4 text-[var(--b-brand-ink)] sm:p-5">
      <div className="flex flex-col items-start gap-3">
        <p className="max-w-[16ch] text-[clamp(1.5rem,2.4vw,2.4rem)] font-medium leading-[0.95] tracking-[-0.045em]">
          Field File
        </p>
      </div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <p className="max-w-[30ch] text-[0.8rem] leading-snug opacity-75">
          부동산, 공원, 현장조사. 그 외 모멘텀 투자, 맨큐의 경제학 학습자료.
        </p>
        <div className="relative z-30">{controls.style}</div>
      </div>
    </div>
  )
}

// 누르면 뒤 화면을 흐리게 덮고 사진을 가운데 크게 띄운다. Esc · 바깥 누르기 · 닫기 단추로 닫는다.
function HeroTile() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button
        type="button"
        data-tile-action
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-label="나무 사진 크게 보기"
        className={`${tileLink} cursor-zoom-in bg-[var(--b-soft)] text-left`}
      >
        <Image
          src="/images/hero-tree.jpg"
          alt="저녁 하늘 아래 숲 위로 가지를 뻗은 나무"
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 34vw"
          className="object-cover transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        />
        <span className="absolute inset-x-0 bottom-0 flex items-end justify-between bg-gradient-to-t from-black/45 to-transparent px-4 pb-3 pt-12 text-[0.75rem] text-white/90 tabular-nums">
          <span>2023.10.09</span>
          <span className="grid [&>*]:col-start-1 [&>*]:row-start-1 [&>*]:text-right [&>*]:transition-opacity [&>*]:duration-200">
            <span className="group-hover:opacity-0">Fig. 1</span>
            <span aria-hidden className="opacity-0 group-hover:opacity-100">크게 보기 ↗</span>
          </span>
        </span>
      </button>
      <PhotoZoom open={open} onClose={() => setOpen(false)} src="/images/hero-tree.jpg" alt="저녁 하늘 아래 숲 위로 가지를 뻗은 나무" />
    </>
  )
}

function PhotoZoom({ open, onClose, src, alt }: { open: boolean; onClose: () => void; src: string; alt: string }) {
  const ref = useRef<HTMLDialogElement>(null)
  const [closing, setClosing] = useState(false)

  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) {
      setClosing(false)
      d.showModal()
    } else if (!open && d.open) {
      setClosing(true)
      const t = setTimeout(() => {
        d.close()
        setClosing(false)
      }, 180)
      return () => clearTimeout(t)
    }
  }, [open])

  return (
    <dialog
      ref={ref}
      aria-label="나무 사진 크게 보기"
      data-closing={closing || undefined}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      // 사진 바깥 어디를 눌러도 닫힌다(사진을 눌러도 닫힌다 — 확대 창에서 할 일이 닫기뿐이라)
      onClick={onClose}
      className="bento-zoom"
    >
      {/* 1000×1500 세로 사진: 화면 높이 88% · 폭 92% 안에서 비율대로 */}
      <img src={src} alt={alt} className="bento-zoom-img" />
      <button
        type="button"
        onClick={onClose}
        aria-label="닫기"
        // 배경 없이 흰 X 만(누르기 쉽게 단추 영역은 40px 유지)
        className="bento-press fixed right-3 top-3 grid h-10 w-10 place-items-center text-white/80 drop-shadow-[0_1px_2px_rgb(0_0_0/0.5)] transition-colors duration-150 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-white"
      >
        <svg viewBox="0 0 12 12" className="h-4 w-4" aria-hidden>
          <path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
        </svg>
      </button>
    </dialog>
  )
}

function MagpieTile() {
  return (
    <a
      href="https://magpielabs.kr/"
      target="_blank"
      rel="noopener noreferrer"
      // 마우스를 올리면 바탕이 한 단계 밝아지고(#4a6079), 로고가 살짝 떠오르며 화살표가 오른쪽 위로 움직인다(마우스 기기에서만)
      className={`${tileLink} flex flex-col justify-between bg-[#3f5368] p-4 text-[#f7f3ee] transition-colors duration-200 hover:bg-[#4a6079] sm:p-5`}
    >
      <svg viewBox="0 0 12 12" className="ml-auto h-3 w-3 opacity-80 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden>
        <path d="M3 9l6-6M4 3h5v5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="flex items-center gap-3">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#f7f3ee] transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:-translate-y-0.5 motion-reduce:transition-none">
          <Image src="/images/whereto/logo-magpie.svg" alt="" width={28} height={28} className="h-7 w-7" />
        </span>
        <span>
          <span className="block text-lg font-bold leading-tight tracking-[-0.01em] sm:text-xl">Magpie Labs</span>
          <span className="hidden text-xs opacity-80 sm:block">회사 소개 페이지로 이동</span>
        </span>
      </span>
    </a>
  )
}

function SepaTile() {
  // 캡처는 보드 본문만 여백 없이 잘라 둔 것(/images/sepa/weekly.png). 칸을 꽉 채우고 이름은 그 위 아래쪽에 얹는다.
  return (
    <a href="/sepa/weekly/" className={`${tileLink} bg-[var(--b-tile)]`}>
      <Image
        src="/images/sepa/weekly.png"
        alt="SEPA 주간 보드 화면"
        fill
        sizes="(max-width: 1024px) 100vw, 34vw"
        className="object-cover object-left-top transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
      />
      {/* 마우스를 올리면 사진 칸들처럼 화면이 살짝 커지고, 오른쪽 아래 글자가 "보드 열기 ↗" 로 바뀐다 */}
      <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-gradient-to-t from-black/70 via-black/30 to-transparent p-4 pt-16 text-white">
        <span>
          <span className="block text-base font-bold">SEPA 주간 보드</span>
          <span className="block text-xs text-white/75">시장 태세, 주도 업종, 감시 종목</span>
        </span>
        <span className="grid text-xs text-white/75 [&>*]:col-start-1 [&>*]:row-start-1 [&>*]:text-right [&>*]:transition-opacity [&>*]:duration-200">
          <span className="group-hover:opacity-0">매주 갱신</span>
          <span className="opacity-0 group-hover:opacity-100">보드 열기 ↗</span>
        </span>
      </span>
    </a>
  )
}

function FeaturesTile() {
  return (
    <nav aria-labelledby="feat-title" className="flex h-full w-full flex-col justify-between gap-3 bg-[var(--b-tile)] p-4 sm:p-5">
      <h2 id="feat-title" className="shrink-0 text-xs font-medium text-[var(--b-mute)]">기능모음</h2>
      {/* 항목이 칸보다 길면 목록만 안에서 스크롤된다(페이지로 스크롤이 넘어가지 않게 overscroll-contain) */}
      <ul className="bento-feat-list grid min-h-0 overflow-y-auto overscroll-contain">
        {FEATURES.map((f) => (
          <li key={f.href}>
            <a
              href={f.href}
              className="block truncate border-t border-[var(--b-line)] py-2.5 text-[1.05rem] font-medium tracking-[-0.01em] transition-colors duration-150 hover:text-[var(--b-accent)] focus-visible:text-[var(--b-accent)] focus-visible:outline-none"
            >
              {f.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}

function PostTile({ post, size, onOpenPlaylist }: { post: Post; size: "s" | "m" | "l"; onOpenPlaylist: () => void }) {
  const large = size === "l"
  const inner = (
    <>
      {post.image ? (
        <Image
          src={post.image}
          alt={post.imageAlt ?? post.title}
          fill
          sizes={large ? "(max-width: 1024px) 100vw, 34vw" : "(max-width: 1024px) 50vw, 17vw"}
          className="object-cover transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        />
      ) : (
        <div className="absolute inset-0 bg-[var(--b-soft)]" />
      )}
      {/* 분류 표시: 마우스를 올리면 SEPA 칸처럼 "열기 ↗"(Playlist 는 "듣기 ↗")로 바뀐다. 두 글자를 한 칸에 겹쳐 폭이 들썩이지 않게 */}
      <span className="absolute right-2.5 top-2.5 grid rounded-[calc(var(--b-radius)/2)] bg-black/35 px-2 py-0.5 text-[0.68rem] font-medium text-white backdrop-blur-sm [&>*]:col-start-1 [&>*]:row-start-1 [&>*]:text-center [&>*]:transition-opacity [&>*]:duration-200">
        <span className={post.href || post.id === PLAYLIST_ID ? "group-hover:opacity-0" : ""}>
          {post.category === "PHOTOGRAPHY" ? "Photo" : post.category === "RESEARCH" ? "Research" : "Study"}
        </span>
        {(post.href || post.id === PLAYLIST_ID) && (
          <span aria-hidden className="opacity-0 group-hover:opacity-100">{post.id === PLAYLIST_ID ? "듣기 ↗" : "열기 ↗"}</span>
        )}
      </span>
      <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 via-black/25 to-transparent p-3 pt-12 text-left text-white sm:p-4 sm:pt-16">
        <span className={`block font-bold leading-tight tracking-[-0.01em] ${large ? "text-[clamp(1.15rem,1.8vw,1.75rem)]" : "text-sm"}`}>
          {post.title}
        </span>
        {large && <span className="mt-1.5 block max-w-[46ch] text-sm leading-snug text-white/80">{post.meta}</span>}
        {post.date && <span className="mt-1 block text-[0.7rem] text-white/65 tabular-nums">{post.date}</span>}
      </span>
    </>
  )
  if (post.id === PLAYLIST_ID) {
    return (
      <button type="button" data-tile-action onClick={onOpenPlaylist} aria-haspopup="dialog" className={tileLink}>
        {inner}
      </button>
    )
  }
  return post.href ? (
    <a href={post.href} className={tileLink}>{inner}</a>
  ) : (
    <article className="group relative h-full w-full">{inner}</article>
  )
}
