import { BentoHome } from "@/components/bento-home"
import { posts } from "@/lib/posts"

// 메인 홈: 화면 한 장을 꽉 채우는 벤토 그리드(components/bento-home.tsx).
export default function Page() {
  return <BentoHome posts={posts.filter((post) => !post.hideOnBoard)} />
}
