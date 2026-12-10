# SELECT * FROM room

Supabase Builder Day Seoul 2026-12-10에서 90분 안에 만든 앱입니다.

이 방에 있는 휴대폰은 데이터베이스의 한 행이 되고, Row Level Security 정책 한 줄을 바꾸면 어떤 휴대폰은 켜지고 어떤 휴대폰은 꺼집니다.

- 첫 화면: 로그인 없이 스스로 도는 모의 방 장면
- `#/join`: 익명 로그인으로 들어와 색을 고르면 이 방의 한 줄이 됩니다
- `#/stage`: 정책 버튼 5개와 점 격자, 접속 대수와 켜짐 대수

사용한 Supabase 기능: Auth(익명 로그인), Database(RLS 정책 교체), Realtime

## 정책을 바꾸는 방법
무대 화면의 버튼은 `apply_policy` 함수를 호출해 `people` 테이블의 `see_room` 정책 using 절을 바꿉니다. 허용된 다섯 가지 식만 쓰고, 무대 비밀번호가 맞아야 실행됩니다.
