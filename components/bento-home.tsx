"use client"

// 메인 홈(/ , 시안 주소 /home-draft 도 같은 화면): 화면 한 장을 꽉 채우는 벤토 그리드.
// - 칸(slot)의 모양은 SLOTS 와 globals.css 의 grid-template-areas 가 정하고, 어느 칸에 무엇(tile)이 들어갈지는 layout 이 정한다.
// - "배치 바꾸기"를 켜면 칸을 끌어 다른 칸에 놓아 서로 자리를 바꾼다(휴대폰은 길게 눌러 끈다). 배치는 이 브라우저의 localStorage 에만 저장된다.
// - 사진 글(갤러리)은 기본 배치에서 작은 칸에 둔다. 큰 칸으로 끌어 놓으면 크게 보인다.
// - Playlist 는 페이지를 옮기지 않고 이 화면 위에 창(<dialog>)으로 연다. /playlist 페이지는 바로가기용으로 그대로 둔다.
// - 색은 Noir(검정·노랑) 하나로 고정, 여백·모서리도 고정(SHAPE).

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
const PLAYLIST_ID = "05-playlist"
const SPOTIFY_SRC =
  "https://open.spotify.com/embed/playlist/4RuCo76AS11MiS9cpbnEqP?utm_source=generator&theme=0&si=38fb8c4cc6f04b79"

// 색 · 여백 · 모서리는 고정(2026-12-06): Noir(검정·노랑), 여백 8px, 모서리 0. 조절 단추는 없앴다.
const SHAPE = { gap: 8, radius: 0 }

// 칸 이름 = grid-area 이름. size 는 그 칸에 들어간 글을 얼마나 자세히 그릴지 정한다.
const SLOTS = ["brand", "p1", "p2", "magpie", "hero", "big", "sepa", "jarvis", "p3", "feat"] as const
type Slot = (typeof SLOTS)[number]
const SLOT_SIZE: Record<Slot, "s" | "m" | "l"> = {
  brand: "m", p1: "s", p2: "s", magpie: "m", hero: "l", big: "l", sepa: "m", jarvis: "m", p3: "s", feat: "m",
}

type Layout = Record<Slot, string>

function defaultLayout(posts: Post[]): Layout {
  // 연구 글을 큰 칸에, 사진·기타 글은 작은 칸에.
  const research = posts.find((p) => p.category === "RESEARCH") ?? posts[0]
  const rest = posts.filter((p) => p !== research)
  const id = (p?: Post) => (p ? `post:${p.id}` : "empty")
  return {
    brand: "brand", magpie: "magpie", hero: "hero", sepa: "sepa", jarvis: "jarvis", feat: "feat",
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
  const [activeSlot, setActiveSlot] = useState<Slot | null>(null)
  const [playlistOpen, setPlaylistOpen] = useState(false)

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null")
      if (isValidLayout(saved, def)) setLayout(saved)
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

  const postById = useMemo(() => new Map(posts.map((p) => [`post:${p.id}`, p])), [posts])
  const playlist = posts.find((p) => p.id === PLAYLIST_ID)
  const tileFor = (slot: Slot) => (
    <Tile
      tileId={layout[slot]}
      size={SLOT_SIZE[slot]}
      post={postById.get(layout[slot])}
      onOpenPlaylist={() => setPlaylistOpen(true)}
    />
  )

  return (
    <main
      className={`bento bento-noir min-h-svh bg-[var(--b-page)] p-[var(--b-gap)] text-[var(--b-ink)]`}
      style={{ ["--b-gap" as string]: `${SHAPE.gap}px`, ["--b-radius" as string]: `${SHAPE.radius}px` }}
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
  tileId, size, post, onOpenPlaylist,
}: { tileId: string; size: "s" | "m" | "l"; post?: Post; onOpenPlaylist: () => void }) {
  if (post) return <PostTile post={post} size={size} onOpenPlaylist={onOpenPlaylist} />
  switch (tileId) {
    case "brand": return <BrandTile />
    case "hero": return <HeroTile />
    case "magpie": return <MagpieTile />
    case "sepa": return <SepaTile />
    case "jarvis": return <JarvisTile />
    case "feat": return <FeaturesTile />
    default: return <div className="h-full w-full bg-[var(--b-soft)]" />
  }
}

const tileLink =
  "bento-press group relative block h-full w-full focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-[var(--b-accent)]"

// 제목은 크게, 설명은 두 줄(「그 외 …」부터 둘째 줄). 낱말 중간에서 끊기지 않게 keep-all.
function BrandTile() {
  return (
    <div className="relative flex h-full w-full flex-col justify-between gap-4 bg-[var(--b-brand)] p-4 text-[var(--b-brand-ink)] sm:p-5">
      <p className="text-[clamp(2.75rem,5.2vw,5.5rem)] font-medium leading-[0.9] tracking-[-0.05em]">Field File</p>
      <p className="text-[0.85rem] leading-snug opacity-75 [word-break:keep-all]">
        부동산, 공원, 현장조사.
        <br />
        그 외 모멘텀 투자, 맨큐의 경제학 학습자료.
      </p>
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

function JarvisTile() {
  // 그림이 아니라 그 페이지(/moods/)를 작게 그대로 띄운다. 누르는 것은 바깥 링크가 받는다(안쪽은 pointer-events 없음).
  return (
    <a href="/moods/" className={`${tileLink} overflow-hidden bg-black`}>
      <iframe
        src="/moods/?embed=1"
        title="Assistant by Mood 미리보기"
        loading="lazy"
        tabIndex={-1}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full border-0 transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
      />
      <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-gradient-to-t from-black/70 via-black/30 to-transparent p-4 pt-10 text-white">
        <span>
          <span className="block text-base font-bold">Assistant by Mood</span>
          <span className="block text-xs text-white/75">기분마다 다르게 움직이는 비서</span>
        </span>
        <span className="grid text-xs text-white/75 [&>*]:col-start-1 [&>*]:row-start-1 [&>*]:text-right [&>*]:transition-opacity [&>*]:duration-200">
          <span className="group-hover:opacity-0">기분 100가지</span>
          <span className="opacity-0 group-hover:opacity-100">열기 ↗</span>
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
