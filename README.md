# peripheral7.github.io

글과 데이터 분석, 직접 만든 프로그램을 올리는 개인 사이트입니다.

https://peripheral7.github.io/

## 올린 것

| 이름 | 내용 |
|---|---|
| [AI에게 맡길 것, 내가 쌓을 것](https://peripheral7.github.io/ai3/) | 대학생의 AI 활용을 다룬 글 |
| 대형공원은 아파트 가격에 자본화되는가 | 공원과 아파트 가격의 관계를 분석한 보고서 |
| [SEPA 에이전트](https://peripheral7.github.io/sepa/) | 주식 차트 화면 |
| [공원 진출입로 촬영 앱](https://peripheral7.github.io/field-cam) | 현장에서 사진과 좌표를 남기는 앱 |

## 폴더

| 폴더 | 내용 |
|---|---|
| `app/` · `components/` | 화면. Next.js 로 만들고 정적 파일로 내보냅니다 |
| `content/posts/` | 첫 화면에 나오는 글 목록 |
| `public/` | 글, 보고서, 슬라이드 원본 |
| `workers/` | 의견 받기, 학습 기록 저장, 촬영 앱을 맡는 Cloudflare Worker |
| `scripts/` | 그림과 슬라이드를 만드는 스크립트 |

## 실행

```
pnpm install
pnpm dev
```

`main` 에 푸시하면 GitHub Actions 가 빌드해 GitHub Pages 에 올립니다.
