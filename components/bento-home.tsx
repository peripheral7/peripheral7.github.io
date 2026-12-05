"use client"

// 홈 화면 개편 시안(/home-draft): 화면 한 장을 꽉 채우는 벤토 그리드.
// - 칸(slot)의 모양은 아래 SLOTS 와 grid-template-areas 가 정하고, 어느 칸에 무엇(tile)이 들어갈지는 layout 이 정한다.
// - "배치 바꾸기"를 켜면 칸을 끌어 다른 칸에 놓아 서로 자리를 바꾼다(휴대폰은 길게 눌러 끈다). 배치는 이 브라우저의 localStorage 에만 저장된다.
// - 사진 글(갤러리)은 기본 배치에서 작은 칸에 둔다. 큰 칸으로 끌어 놓으면 크게 보인다.

import Image from "next/image"
import { useEffect, useMemo, useState } from "react"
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

const STORAGE_KEY = "home-bento-layout-v1"
const THEME_KEY = "home-bento-theme-v1"

// 칸 이름 = grid-area 이름. size 는 그 칸에 들어간 글을 얼마나 자세히 그릴지 정한다.
const SLOTS = ["brand", "p1", "p2", "magpie", "hero", "clock", "big", "sepa", "p3", "num", "feat"] as const
type Slot = (typeof SLOTS)[number]
const SLOT_SIZE: Record<Slot, "s" | "m" | "l"> = {
  brand: "m", p1: "s", p2: "s", magpie: "m", hero: "l", clock: "s",
  big: "l", sepa: "m", p3: "s", num: "s", feat: "m",
}

type Layout = Record<Slot, string>

function defaultLayout(posts: Post[]): Layout {
  // 연구 글(사진이 아닌 글)을 큰 칸에, 사진·기타 글은 작은 칸에.
  const research = posts.find((p) => p.category === "RESEARCH") ?? posts[0]
  const rest = posts.filter((p) => p !== research)
  const id = (p?: Post) => (p ? `post:${p.id}` : "empty")
  return {
    brand: "brand", magpie: "magpie", hero: "hero", clock: "clock", sepa: "sepa", num: "num", feat: "feat",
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
  const [dark, setDark] = useState(false)
  const [activeSlot, setActiveSlot] = useState<Slot | null>(null)

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null")
      if (isValidLayout(saved, def)) setLayout(saved)
      setDark(localStorage.getItem(THEME_KEY) === "noir")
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
  function toggleTheme() {
    setDark((d) => {
      localStorage.setItem(THEME_KEY, d ? "cream" : "noir")
      return !d
    })
  }

  const postById = useMemo(() => new Map(posts.map((p) => [`post:${p.id}`, p])), [posts])
  const controls = (
    <Controls editing={editing} dark={dark} onEdit={() => setEditing((v) => !v)} onReset={reset} onTheme={toggleTheme} />
  )
  const tileFor = (slot: Slot) => (
    <Tile tileId={layout[slot]} size={SLOT_SIZE[slot]} post={postById.get(layout[slot])} controls={controls} />
  )

  return (
    <main className={`bento ${dark ? "bento-noir" : "bento-cream"} min-h-svh bg-[var(--b-page)] p-2 text-[var(--b-ink)] sm:p-3`}>
      <h1 className="sr-only">Moon — The Field File</h1>

      <DndContext sensors={sensors} onDragStart={onDragStart} onDragEnd={onDragEnd} onDragCancel={() => setActiveSlot(null)}>
        <div className="bento-grid">
          {SLOTS.map((slot) => (
            <Cell key={slot} slot={slot} editing={editing}>
              {tileFor(slot)}
            </Cell>
          ))}
        </div>
        <DragOverlay dropAnimation={{ duration: 180 }}>
          {activeSlot ? (
            <div className="h-full w-full scale-[1.02] opacity-90 shadow-2xl ring-2 ring-[var(--b-accent)]">{tileFor(activeSlot)}</div>
          ) : null}
        </DragOverlay>
      </DndContext>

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
      className={`relative min-h-0 min-w-0 overflow-hidden rounded-[var(--b-radius)] transition-[opacity,box-shadow] ${
        editing ? "cursor-grab touch-none select-none [&_a]:pointer-events-none" : ""
      } ${drag.isDragging ? "opacity-30" : ""} ${
        drop.isOver && !drag.isDragging ? "ring-2 ring-[var(--b-accent)] ring-offset-2 ring-offset-[var(--b-page)]" : ""
      }`}
    >
      {children}
      {editing && (
        <span className="pointer-events-none absolute left-1/2 top-1/2 z-20 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full bg-[var(--b-tile)]/90 px-2 py-1 font-mono text-[0.55rem] uppercase tracking-[0.15em] text-[var(--b-ink)] shadow">
          ⠿ 끌어서 옮기기
        </span>
      )}
    </div>
  )
}

// 브랜드 칸 오른쪽 위 도구: 배치 바꾸기 · 처음대로 · 색. 칸을 끄는 중에도 눌리도록 pointerdown 이 칸으로 올라가지 않게 막는다.
function Controls({ editing, dark, onEdit, onReset, onTheme }: { editing: boolean; dark: boolean; onEdit: () => void; onReset: () => void; onTheme: () => void }) {
  const btn = "rounded-full px-2.5 py-1.5 transition-colors"
  return (
    <div
      onPointerDown={(e) => e.stopPropagation()}
      onTouchStart={(e) => e.stopPropagation()}
      className="pointer-events-auto flex items-center gap-0.5 rounded-full bg-[var(--b-tile)] p-0.5 font-mono text-[0.6rem] uppercase tracking-[0.12em] text-[var(--b-ink)] shadow-sm ring-1 ring-[var(--b-line)]"
    >
      <button type="button" onClick={onEdit} aria-pressed={editing} className={`${btn} ${editing ? "bg-[var(--b-accent)] text-[var(--b-on-accent)]" : "hover:bg-[var(--b-soft)]"}`}>
        {editing ? "완료" : "배치 바꾸기"}
      </button>
      {editing && (
        <button type="button" onClick={onReset} className={`${btn} hover:bg-[var(--b-soft)]`}>처음대로</button>
      )}
      <button type="button" onClick={onTheme} aria-label="색 바꾸기" className={`${btn} hover:bg-[var(--b-soft)]`}>
        {dark ? "Noir" : "Cream"}
      </button>
    </div>
  )
}

/* ───────── 칸 안에 그리는 것들 ───────── */

function Tile({ tileId, size, post, controls }: { tileId: string; size: "s" | "m" | "l"; post?: Post; controls: React.ReactNode }) {
  if (post) return <PostTile post={post} size={size} />
  switch (tileId) {
    case "brand": return <BrandTile controls={controls} />
    case "hero": return <HeroTile />
    case "magpie": return <MagpieTile />
    case "sepa": return <SepaTile />
    case "clock": return <ClockTile />
    case "num": return <NumberTile />
    case "feat": return <FeaturesTile />
    default: return <div className="h-full w-full bg-[var(--b-soft)]" />
  }
}

const label = "font-mono text-[0.58rem] uppercase tracking-[0.22em]"

function BrandTile({ controls }: { controls: React.ReactNode }) {
  return (
    <div className="relative flex h-full w-full flex-col justify-between bg-[var(--b-cream)] p-4 text-[var(--b-accent)] sm:p-5">
      <div className="absolute right-3 top-3 z-30">{controls}</div>
      <p className="text-[clamp(1.4rem,2.4vw,2.4rem)] font-medium leading-[0.95] tracking-[-0.04em]">
        The Field File
        <br />
        Land, Light &amp; Machines
      </p>
      <div className={`${label} flex items-end justify-between gap-3 opacity-80`}>
        <span>
          Moon · 2026
          <br />
          Land evaluation research &amp; photographs
        </span>
        <span>No. 027</span>
      </div>
    </div>
  )
}

function HeroTile() {
  return (
    <figure className="relative h-full w-full bg-[var(--b-soft)]">
      <Image
        src="/images/hero-tree.jpg"
        alt="A bare-branched tree reaching across a pale evening sky above dense forest"
        fill
        priority
        sizes="(max-width: 1024px) 100vw, 34vw"
        className="object-cover"
      />
      <figcaption className={`${label} absolute inset-x-0 bottom-0 flex justify-between bg-gradient-to-t from-black/50 to-transparent p-3 pt-10 text-white`}>
        <span>20231009 · 17:55</span>
        <span>Fig. 01 — Field Study</span>
      </figcaption>
    </figure>
  )
}

function MagpieTile() {
  return (
    <a
      href="https://magpielabs.kr/"
      target="_blank"
      rel="noopener noreferrer"
      className="group flex h-full w-full flex-col justify-between bg-[var(--b-accent)] p-4 text-[var(--b-on-accent)] sm:p-5"
    >
      <span className={`${label} flex justify-between opacity-90`}>
        <span>Company</span>
        <span>↗</span>
      </span>
      <span className="flex items-center gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-full ring-1 ring-current/60">
          <Image src="/images/whereto/logo-magpie.svg" alt="" width={24} height={24} className="h-6 w-6 brightness-0 [.bento-cream_&]:invert" />
        </span>
        <span className="text-xl font-extrabold tracking-[0.06em] group-hover:underline group-hover:underline-offset-4">Magpie Labs</span>
      </span>
    </a>
  )
}

function SepaTile() {
  return (
    <a href="/sepa/weekly/" className="group flex h-full w-full flex-col bg-[var(--b-tile)]">
      <span className="relative min-h-0 flex-1 overflow-hidden">
        <Image
          src="/images/sepa/weekly.png"
          alt="SEPA 에이전트 주간 보드 화면"
          fill
          sizes="(max-width: 1024px) 100vw, 18vw"
          className="object-cover object-left-top transition-transform duration-700 group-hover:scale-[1.03]"
        />
      </span>
      <span className="flex items-baseline justify-between gap-2 p-3">
        <span className="text-sm font-extrabold tracking-[0.06em]">SEPA 에이전트</span>
        <span className={`${label} text-[var(--b-mute)]`}>Weekly</span>
      </span>
    </a>
  )
}

function ClockTile() {
  const [now, setNow] = useState<Date | null>(null)
  useEffect(() => {
    setNow(new Date())
    const t = setInterval(() => setNow(new Date()), 15_000)
    return () => clearInterval(t)
  }, [])
  const h = now ? (now.getHours() % 12) + now.getMinutes() / 60 : 10
  const m = now ? now.getMinutes() : 10
  return (
    <div className="grid h-full w-full place-items-center bg-[var(--b-tile)] p-3">
      <svg viewBox="0 0 100 100" className="aspect-square h-full max-h-full w-auto max-w-full" role="img" aria-label="지금 시각">
        <circle cx="50" cy="50" r="46" fill="var(--b-soft)" />
        {Array.from({ length: 12 }, (_, i) => (
          <line
            key={i}
            x1="50" y1="8" x2="50" y2={i % 3 === 0 ? 14 : 11}
            stroke="var(--b-mute)" strokeWidth="0.8"
            transform={`rotate(${i * 30} 50 50)`}
          />
        ))}
        <line x1="50" y1="50" x2="50" y2="28" stroke="var(--b-ink)" strokeWidth="1.6" strokeLinecap="round" transform={`rotate(${h * 30} 50 50)`} />
        <line x1="50" y1="50" x2="50" y2="17" stroke="var(--b-accent)" strokeWidth="1" strokeLinecap="round" transform={`rotate(${m * 6} 50 50)`} />
        <circle cx="50" cy="50" r="1.6" fill="var(--b-ink)" />
      </svg>
    </div>
  )
}

function NumberTile() {
  return (
    <div className="relative flex h-full w-full items-center justify-center bg-[var(--b-soft)] text-[var(--b-accent)]">
      <span className={`${label} absolute left-3 top-3 text-[var(--b-mute)]`}>Filed</span>
      <span className="text-[clamp(1rem,1.2vw,1.2rem)]">20</span>
      <span className="mx-2 flex flex-col text-[clamp(2.6rem,4.6vw,5rem)] font-light leading-[0.85] tracking-[-0.05em]">
        <span>2</span>
        <span>6</span>
      </span>
      <span className="text-[clamp(1rem,1.2vw,1.2rem)]">12</span>
    </div>
  )
}

function FeaturesTile() {
  return (
    <nav aria-label="기능모음" className="flex h-full w-full flex-col justify-between bg-[var(--b-tile)] p-4 sm:p-5">
      <span className={`${label} text-[var(--b-mute)]`}>기능모음</span>
      <ul className="mt-3 flex flex-col gap-1.5">
        {FEATURES.map((f) => (
          <li key={f.href}>
            <a href={f.href} className="group flex items-baseline justify-between gap-3 border-b border-[var(--b-line)] pb-1.5 text-sm hover:text-[var(--b-accent)]">
              <span className="truncate">{f.label}</span>
              <span className="text-[var(--b-mute)] group-hover:text-[var(--b-accent)]">→</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}

function PostTile({ post, size }: { post: Post; size: "s" | "m" | "l" }) {
  const large = size === "l"
  const inner = (
    <>
      {post.image ? (
        <Image
          src={post.image}
          alt={post.imageAlt ?? post.title}
          fill
          sizes={large ? "(max-width: 1024px) 100vw, 34vw" : "(max-width: 1024px) 50vw, 17vw"}
          className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
        />
      ) : (
        <div className="absolute inset-0 bg-[var(--b-soft)]" />
      )}
      <span className={`${label} absolute right-2 top-2 rounded-full bg-black/35 px-2 py-1 text-white backdrop-blur-sm`}>
        {post.category === "PHOTOGRAPHY" ? "Photo" : post.category}
      </span>
      <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 via-black/25 to-transparent p-3 pt-12 text-white sm:p-4 sm:pt-16">
        <span className={`block font-bold leading-tight ${large ? "text-[clamp(1.1rem,1.8vw,1.7rem)]" : "text-sm"}`}>{post.title}</span>
        {large && <span className="mt-1.5 block text-sm leading-snug text-white/80">{post.meta}</span>}
        {large && post.tags && (
          <span className={`${label} mt-2 block text-white/70`}>{post.tags.map((t) => `#${t}`).join("  ")}</span>
        )}
        {!large && post.date && <span className={`${label} mt-1 block text-white/70`}>{post.date}</span>}
      </span>
    </>
  )
  return post.href ? (
    <a href={post.href} className="group relative block h-full w-full">{inner}</a>
  ) : (
    <article className="group relative h-full w-full">{inner}</article>
  )
}
