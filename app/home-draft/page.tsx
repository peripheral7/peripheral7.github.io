import type { Metadata } from "next"
import { BentoHome } from "@/components/bento-home"
import { posts } from "@/lib/posts"

// 홈 화면 개편 시안. 확정되면 app/page.tsx 가 이 화면을 쓰게 바꾼다.
export const metadata: Metadata = { title: "Home draft — The Field File", robots: { index: false } }

export default function HomeDraftPage() {
  return <BentoHome posts={posts.filter((p) => !p.hideOnBoard)} />
}
