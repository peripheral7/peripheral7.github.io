import type { Metadata } from "next"
import { SimplePostHeader } from "@/components/simple-post-header"
import { CoffeeRecipe } from "@/components/coffee-recipe"

export const metadata: Metadata = {
  title: "커피 레시피 — 사진으로 추출법 찾기",
  description: "드립백이나 원두 봉투를 찍어 올리면 AI 가 원두를 읽고 취향에 맞는 추출 레시피 2개를 타이머와 함께 보여 줍니다.",
}

export default function CoffeePage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SimplePostHeader
        eyebrow="Tool / Coffee"
        title="커피 레시피"
        subtitle="드립백·원두 사진 한 장으로 취향에 맞는 추출법 2가지를 바로 받아 보세요."
      />
      <div className="px-4 pb-20 pt-6">
        <CoffeeRecipe />
      </div>
    </div>
  )
}
