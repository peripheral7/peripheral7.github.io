# ai3-feedback

`public/ai3/` 글 끝의 의견을 받고, 글쓴이만 보는 목록을 보여 주는 Worker + D1.

- 목록: https://ai3-feedback.maverickway.workers.dev
- 비밀번호: Worker 시크릿 `INBOX_KEY`(10자 이상). 정하기 전에는 목록이 열리지 않는다.
- 저장: 고른 단추, 글, 시각, 답변 받을 메일 주소(선택, 동의한 경우만). 메일 주소는 30일 뒤 `Cleaner` 알람이 지운다(계정의 cron 개수 한도 때문에 cron 을 쓰지 않음). 하루 새 의견은 500개까지. 같은 네트워크에서 1분 안에 단추만 여러 번 누르면 마지막 것만 남기고, 글이나 메일이 있는 의견은 지우지 않는다(학교 와이파이처럼 주소 하나를 여럿이 쓰면 서로 겹칠 수 있음).
- 시험: `node workers/ai3-feedback/test.mjs`
- 배포: 이 폴더에서 `npx wrangler deploy`
