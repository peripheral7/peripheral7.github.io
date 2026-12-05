"use client"

// 홈 화면 개편 시안(/home-draft): 화면 한 장을 꽉 채우는 벤토 그리드.
// - 칸(slot)의 모양은 SLOTS 와 globals.css 의 grid-template-areas 가 정하고, 어느 칸에 무엇(tile)이 들어갈지는 layout 이 정한다.
// - "배치 바꾸기"를 켜면 칸을 끌어 다른 칸에 놓아 서로 자리를 바꾼다(휴대폰은 길게 눌러 끈다). 배치는 이 브라우저의 localStorage 에만 저장된다.
// - 사진 글(갤러리)은 기본 배치에서 작은 칸에 둔다. 큰 칸으로 끌어 놓으면 크게 보인다.
// - Playlist 는 페이지를 옮기지 않고 이 화면 위에 창(<dialog>)으로 연다. /playlist 페이지는 바로가기용으로 그대로 둔다.
// - 색은 세 벌: Cream(주황) · Noir(검정·노랑) · Magpie(물까치 로고의 푸른 회색).

import Image from "next/image"
import { useEffect, useMemo, useRef, useState } from "react"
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
  { id: "cream", name: "Cream", swatch: "#ff5a1f" },
  { id: "noir", name: "Noir", swatch: "#ffd400" },
  { id: "magpie", name: "Magpie", swatch: "#3d6a96" },
] as const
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
  const [theme, setTheme] = useState<ThemeId>("cream")
  const [activeSlot, setActiveSlot] = useState<Slot | null>(null)
  const [playlistOpen, setPlaylistOpen] = useState(false)

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null")
      if (isValidLayout(saved, def)) setLayout(saved)
      const t = localStorage.getItem(THEME_KEY)
      if (THEMES.some((x) => x.id === t)) setTheme(t as ThemeId)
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
  function pickTheme(t: ThemeId) {
    localStorage.setItem(THEME_KEY, t)
    setTheme(t)
  }

  const postById = useMemo(() => new Map(posts.map((p) => [`post:${p.id}`, p])), [posts])
  const playlist = posts.find((p) => p.id === PLAYLIST_ID)
  const controls = (
    <Controls editing={editing} theme={theme} onEdit={() => setEditing((v) => !v)} onReset={reset} onTheme={pickTheme} />
  )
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
    <main className={`bento bento-${theme} min-h-svh bg-[var(--b-page)] p-2 text-[var(--b-ink)] sm:p-3`}>
      <h1 className="sr-only">Moon — The Field File</h1>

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

// 브랜드 칸 오른쪽 위 도구: 배치 바꾸기 · 처음대로 · 색 세 벌. 끄는 중에도 눌리도록 pointerdown 이 칸으로 올라가지 않게 막는다.
function Controls({
  editing, theme, onEdit, onReset, onTheme,
}: { editing: boolean; theme: ThemeId; onEdit: () => void; onReset: () => void; onTheme: (t: ThemeId) => void }) {
  const btn = "bento-press rounded-full px-3 py-1.5 text-xs font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--b-accent)]"
  return (
    <div
      onPointerDown={(e) => e.stopPropagation()}
      onTouchStart={(e) => e.stopPropagation()}
      className="flex items-center gap-1 rounded-full bg-[var(--b-tile)]/85 p-1 text-[var(--b-ink)] shadow-sm ring-1 ring-[var(--b-line)] backdrop-blur-md"
    >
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
      <span role="radiogroup" aria-label="색" className="flex items-center gap-1 px-1.5">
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
              theme === t.id ? "ring-2 ring-[var(--b-ink)]/60" : "ring-1 ring-black/10"
            }`}
            style={{ background: t.swatch }}
          />
        ))}
      </span>
    </div>
  )
}

/* ───────── Playlist 창 ───────── */

// 애플 시트처럼: 화면을 살짝 흐리게 덮고, 가운데(휴대폰은 아래)에서 떠오르는 둥근 창. Esc · 바깥 누르기 · 닫기 단추로 닫는다.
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
        <div className="relative grid place-items-center overflow-hidden px-4 pb-4">
          <Image
            src={post.image ?? "/placeholder.svg"}
            alt=""
            fill
            sizes="460px"
            className="scale-110 object-cover opacity-90 blur-[2px]"
          />
          <div className="relative h-[352px] w-full overflow-hidden rounded-xl bg-black/20 shadow-xl">
            {loaded && (
              <iframe
                title="Spotify 플레이리스트"
                src={SPOTIFY_SRC}
                width="100%"
                height="352"
                className="block border-0"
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
}: { tileId: string; size: "s" | "m" | "l"; post?: Post; controls: React.ReactNode; onOpenPlaylist: () => void }) {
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

function BrandTile({ controls }: { controls: React.ReactNode }) {
  return (
    <div className="relative flex h-full w-full flex-col justify-between gap-6 bg-[var(--b-brand)] p-4 text-[var(--b-brand-ink)] sm:p-5">
      <p className="max-w-[16ch] text-[clamp(1.5rem,2.4vw,2.4rem)] font-medium leading-[0.95] tracking-[-0.045em]">
        The Field File. Land, light and machines.
      </p>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <p className="max-w-[30ch] text-[0.8rem] leading-snug opacity-75">
          Moon의 작업 노트입니다. 감정평가 연구와 사진, 직접 만든 도구를 모았습니다.
        </p>
        <div className="relative z-30">{controls}</div>
      </div>
    </div>
  )
}

function HeroTile() {
  return (
    <figure className="relative h-full w-full bg-[var(--b-soft)]">
      <Image
        src="/images/hero-tree.jpg"
        alt="저녁 하늘 아래 숲 위로 가지를 뻗은 나무"
        fill
        priority
        sizes="(max-width: 1024px) 100vw, 34vw"
        className="object-cover"
      />
      <figcaption className="absolute inset-x-0 bottom-0 flex items-end justify-between bg-gradient-to-t from-black/45 to-transparent px-4 pb-3 pt-12 text-[0.75rem] text-white/90 tabular-nums">
        <span>2023.10.09</span>
        <span>Fig. 1</span>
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
      className={`${tileLink} flex flex-col justify-between bg-[var(--b-accent)] p-4 text-[var(--b-on-accent)] sm:p-5`}
    >
      <svg viewBox="0 0 12 12" className="ml-auto h-3 w-3 opacity-80 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden>
        <path d="M3 9l6-6M4 3h5v5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="flex items-center gap-3">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white">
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
        className="object-cover object-left-top"
      />
      <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-gradient-to-t from-black/70 via-black/30 to-transparent p-4 pt-16 text-white">
        <span>
          <span className="block text-base font-bold">SEPA 주간 보드</span>
          <span className="block text-xs text-white/75">시장 태세, 주도 업종, 감시 종목</span>
        </span>
        <span className="text-xs text-white/75">매주 갱신</span>
      </span>
    </a>
  )
}

function FeaturesTile() {
  return (
    <nav aria-labelledby="feat-title" className="flex h-full w-full flex-col justify-between gap-3 bg-[var(--b-tile)] p-4 sm:p-5">
      <h2 id="feat-title" className="text-xs font-medium text-[var(--b-mute)]">기능모음</h2>
      <ul className="grid">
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
      <span className="absolute right-2.5 top-2.5 rounded-full bg-black/35 px-2 py-0.5 text-[0.68rem] font-medium text-white backdrop-blur-sm">
        {post.category === "PHOTOGRAPHY" ? "Photo" : post.category === "RESEARCH" ? "Research" : "Study"}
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
