// 메인 화면 오른쪽 "기능모음"(components/site-features.tsx)에 글자로 나열하는 기능 페이지들.
// SEPA 에이전트는 여기 대신 Magpie Labs 아래 캡처 카드(components/site-hero.tsx)로 보인다.
// 기능을 하나 더 만들면 여기에 한 줄만 추가한다(순서 = 화면에 보이는 순서).
// href 는 게시판 카드와 같은 방식의 일반 링크라서, 정적 HTML(/sepa/, /slides/)도 Next 경로(/field-cam 등)도 그대로 쓴다.

export type Feature = { label: string; href: string }

export const FEATURES: Feature[] = [
  { label: "학습자료", href: "/study/" },
  { label: "슬라이드", href: "/slides/" },
  { label: "Econ II Interactive", href: "/econ2/en/" },
  { label: "Quiz Answer", href: "/econ2/exam3/answers.html" },
  // Exam 3 해설 한국어판. 위 Quiz Answer 는 같은 해설의 영문판(2026-12-14)
  { label: "Econ 2 Exam 3 Problem Set Answers", href: "/econ2/exam3/answers-ko.html" },
  // 공원 촬영 앱(/field-cam)은 메인 화면 목록에서 내렸다(2026-12-02). 페이지와 주소는 그대로라 링크로는 들어갈 수 있다. 학습자료(/study/)는 2026-12-14에 다시 올렸다.
]
