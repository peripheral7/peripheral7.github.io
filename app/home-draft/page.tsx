import type { Metadata } from "next"
import { BentoHome } from "@/components/bento-home"
import { posts } from "@/lib/posts"

// 시안 주소. 메인 홈(app/page.tsx)과 같은 화면이다.
export const metadata: Metadata = { title: "Home draft — The Field File", robots: { index: false } }

export default function HomeDraftPage() {
  return <BentoHome posts={posts.filter((p) => !p.hideOnBoard)} />
}
