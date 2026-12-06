// 커피 레시피 추천(/coffee, components/coffee-recipe.tsx)이 쓰는 기본 데이터.
// AI 는 사진에서 원두 정보를 읽고, 아래 추출법 중 2개를 골라 로스팅·취향에 맞게 값만 조정한다.
// AI 답이 비거나 이상하면 여기 기본 레시피(template)를 로스팅에 맞춰 그대로 보여 준다.

export type Roast = "light" | "medium-light" | "medium" | "medium-dark" | "dark"
export type Taste = "bright" | "balanced" | "sweet" | "iced"

export type Step = { at: number; label: string; to?: number } // at=시작 초, to=누적 물 g
export type Recipe = {
  method: string
  title: string
  why: string
  dose: number // 원두 g
  water: number // 총 물 g
  temp: number // °C
  grind: string
  total: number // 총 추출 시간(초)
  steps: Step[]
  tip: string
}

export const TASTES: { id: Taste; label: string; hint: string }[] = [
  { id: "bright", label: "산미·화사", hint: "과일·꽃 향을 살리고 가볍게" },
  { id: "balanced", label: "균형", hint: "단맛·산미·바디 고르게" },
  { id: "sweet", label: "단맛·바디", hint: "고소하고 묵직하게, 쓴맛은 적게" },
  { id: "iced", label: "아이스", hint: "얼음에 내려 차갑게" },
]

export const ROAST_LABEL: Record<Roast, string> = {
  light: "라이트",
  "medium-light": "미디엄 라이트",
  medium: "미디엄",
  "medium-dark": "미디엄 다크",
  dark: "다크",
}

// 로스팅별 물 온도(°C) — 밝을수록 높게, 어두울수록 낮게
export const ROAST_TEMP: Record<Roast, number> = { light: 94, "medium-light": 93, medium: 91, "medium-dark": 88, dark: 86 }

type Method = { id: string; name: string; forDripBag?: boolean; template: Omit<Recipe, "why" | "temp"> }

export const METHODS: Method[] = [
  {
    id: "dripbag_pour",
    name: "드립백 3회 붓기",
    forDripBag: true,
    template: {
      method: "dripbag_pour", title: "드립백 3회 붓기", dose: 10, water: 160, grind: "드립백 그대로", total: 120,
      steps: [
        { at: 0, label: "뜸 들이기 — 가루가 젖을 만큼", to: 25 },
        { at: 30, label: "1차 붓기 — 가장자리까지 천천히", to: 80 },
        { at: 60, label: "2차 붓기", to: 125 },
        { at: 85, label: "3차 붓기 — 마지막", to: 160 },
        { at: 110, label: "다 빠지면 드립백 빼기" },
      ],
      tip: "컵 높이를 낮게 두면 드립백이 물에 잠기지 않아 맛이 깔끔하다.",
    },
  },
  {
    id: "dripbag_steep",
    name: "드립백 침지(담가 우리기)",
    forDripBag: true,
    template: {
      method: "dripbag_steep", title: "드립백 침지", dose: 10, water: 150, grind: "드립백 그대로", total: 180,
      steps: [
        { at: 0, label: "뜸 들이기", to: 30 },
        { at: 30, label: "남은 물을 한 번에 붓기 — 드립백이 잠기게", to: 150 },
        { at: 60, label: "뚜껑 덮고 우리기" },
        { at: 150, label: "드립백 2~3번 흔들어 빼기" },
      ],
      tip: "바디가 진해진다. 쓴맛이 나면 우리는 시간을 30초 줄인다.",
    },
  },
  {
    id: "v60",
    name: "V60 핸드드립",
    template: {
      method: "v60", title: "V60 핸드드립", dose: 15, water: 240, grind: "중간 가늘게(설탕 굵기)", total: 165,
      steps: [
        { at: 0, label: "뜸 들이기 — 원두 2배 물", to: 40 },
        { at: 40, label: "1차 — 원을 그리며", to: 120 },
        { at: 75, label: "2차", to: 190 },
        { at: 105, label: "3차 — 가운데로", to: 240 },
        { at: 135, label: "드립퍼 살짝 흔들어 평평하게, 다 빠질 때까지" },
      ],
      tip: "다 빠지는 시간이 2분 30초~3분이면 적당. 빠르면 더 가늘게, 느리면 더 굵게.",
    },
  },
  {
    id: "kalita",
    name: "칼리타 웨이브",
    template: {
      method: "kalita", title: "칼리타 웨이브", dose: 16, water: 250, grind: "중간(굵은 소금)", total: 195,
      steps: [
        { at: 0, label: "뜸 들이기", to: 45 },
        { at: 40, label: "1차", to: 110 },
        { at: 70, label: "2차", to: 160 },
        { at: 100, label: "3차", to: 210 },
        { at: 130, label: "4차 — 마지막", to: 250 },
        { at: 160, label: "다 빠질 때까지 기다리기" },
      ],
      tip: "평평한 바닥이라 맛이 안정적이다. 같은 높이로 조금씩 나눠 붓는다.",
    },
  },
  {
    id: "french_press",
    name: "프렌치프레스",
    template: {
      method: "french_press", title: "프렌치프레스", dose: 18, water: 300, grind: "굵게(빵가루)", total: 240,
      steps: [
        { at: 0, label: "물을 한 번에 붓기", to: 300 },
        { at: 30, label: "가볍게 저어 가루 가라앉히기" },
        { at: 60, label: "뚜껑 덮고 기다리기" },
        { at: 225, label: "천천히 눌러 내리기" },
      ],
      tip: "누른 뒤 바로 다른 잔에 옮겨야 더 우러나지 않는다.",
    },
  },
  {
    id: "aeropress",
    name: "에어로프레스",
    template: {
      method: "aeropress", title: "에어로프레스", dose: 15, water: 220, grind: "중간 가늘게", total: 120,
      steps: [
        { at: 0, label: "물 붓기", to: 220 },
        { at: 10, label: "10번 젓기" },
        { at: 20, label: "캡 끼우고 우리기" },
        { at: 90, label: "30초 동안 천천히 누르기" },
      ],
      tip: "누를 때 쉭 소리가 나면 멈춘다 — 마지막 찌꺼기의 쓴맛을 피한다.",
    },
  },
  {
    id: "moka",
    name: "모카포트",
    template: {
      method: "moka", title: "모카포트", dose: 15, water: 150, grind: "가늘게(에스프레소보다 조금 굵게)", total: 300,
      steps: [
        { at: 0, label: "뜨거운 물을 아래 칸 밸브 밑까지, 가루는 꾹 누르지 말고 평평하게", to: 150 },
        { at: 30, label: "중약불에 올리기" },
        { at: 210, label: "커피가 나오기 시작 — 뚜껑 열어 두기" },
        { at: 270, label: "꿀렁 소리 나면 불 끄고 찬물에 바닥 식히기" },
      ],
      tip: "진하게 나오므로 물이나 우유를 1:1로 더해 마셔도 좋다.",
    },
  },
  {
    id: "iced_pour",
    name: "급랭 아이스 드립",
    template: {
      method: "iced_pour", title: "급랭 아이스 드립", dose: 18, water: 160, grind: "가늘게", total: 150,
      steps: [
        { at: 0, label: "서버에 얼음 120g, 뜸 들이기", to: 40 },
        { at: 40, label: "1차", to: 100 },
        { at: 75, label: "2차 — 마지막", to: 160 },
        { at: 110, label: "다 빠지면 잘 저어 얼음 녹이기" },
      ],
      tip: "얼음이 물의 일부라 뜨거운 물은 적게, 원두는 진하게 쓴다.",
    },
  },
]

export const METHOD_IDS = METHODS.map((m) => m.id)

// AI 에게 그대로 넘기는 표. 사람이 읽기 쉬운 한 줄씩.
export function methodTable() {
  return METHODS.map((m) => {
    const t = m.template
    return `- ${m.id} (${m.name}${m.forDripBag ? ", 드립백 전용" : ""}): ${t.dose}g / 물 ${t.water}g / ${t.grind} / ${t.total}초 / 단계 ${t.steps.map((s) => `${s.at}s ${s.label}${s.to ? ` →${s.to}g` : ""}`).join("; ")}`
  }).join("\n")
}

// AI 없이 쓰는 기본 레시피: 드립백이면 드립백 2개, 아니면 취향별 2개
export function fallbackPair(form: string, taste: Taste): string[] {
  if (form === "drip_bag") return taste === "sweet" ? ["dripbag_steep", "dripbag_pour"] : ["dripbag_pour", "dripbag_steep"]
  return ({ bright: ["v60", "aeropress"], balanced: ["kalita", "v60"], sweet: ["french_press", "moka"], iced: ["iced_pour", "aeropress"] } as const)[taste].slice()
}

export function templateRecipe(id: string, roast: Roast, why = ""): Recipe {
  const m = METHODS.find((x) => x.id === id) ?? METHODS[2]
  return { ...m.template, steps: m.template.steps.map((s) => ({ ...s })), temp: ROAST_TEMP[roast], why: why || `${m.name} 기본 레시피` }
}
