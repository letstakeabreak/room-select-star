# SELECT * FROM room

Supabase Builder Day Seoul 2026-12-10에서 90분 안에 만든 앱입니다.

이 방에 있는 휴대폰은 데이터베이스의 한 행이 되고, Row Level Security 정책 한 줄을 바꾸면 어떤 휴대폰은 켜지고 어떤 휴대폰은 꺼집니다.

- 첫 화면: 로그인 없이 스스로 도는 모의 방 장면
- `#/join`: 익명 로그인으로 들어와 색을 고르면 이 방의 한 줄이 됩니다
- `#/stage`: 정책 버튼 5개와 점 격자, 접속 대수와 켜짐 대수

사용한 Supabase 기능: Auth(익명 로그인), Database(RLS 정책 교체), Realtime

## 배포 빌드 및 스모크 테스트

Vercel에서 배포하기 전에 `VITE_SUPABASE_URL`과 `VITE_SUPABASE_ANON_KEY`를 설정하세요. `npm run build`는 두 변수 중 하나라도 없거나 비어 있으면 실패합니다. `npm run dev`는 두 변수 없이도 모의 모드로 실행할 수 있습니다. 로컬 빌드에 필요한 값은 커밋하지 말고 셸 환경이나 `.env.local`에 설정하세요.

```sh
npm ci
npx playwright install chromium
npm run smoke
# 다른 배포 주소 확인:
npm run smoke -- https://your-preview.vercel.app
```

기본 주소는 `https://room-select-star.vercel.app`입니다. 헤드리스 Chromium에서 첫 화면의 참여 링크와 `#/join` 화면의 색 선택 버튼이 표시되는지 확인합니다. 색을 선택하거나 Supabase에 데이터를 쓰지 않습니다.

GitHub Actions에서도 매일 한국시간 오전 9시 17분에 같은 검사를 예약합니다. `Live smoke test` 워크플로를 직접 실행할 수도 있습니다. 검사에 실패하면 실행 로그 링크를 담은 이슈를 엽니다. 같은 실패 이슈가 아직 열려 있으면 새 이슈를 만들지 않습니다.

## 정책을 바꾸는 방법
무대 화면의 버튼은 `apply_policy` 함수를 호출해 `people` 테이블의 `see_room` 정책 using 절을 바꿉니다. 허용된 다섯 가지 식만 쓰고, 무대 비밀번호가 맞아야 실행됩니다.
