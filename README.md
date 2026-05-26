# 스마트온실 농업 서비스 과제 공유 플랫폼

학생이 만든 농업 서비스 과제를 카드 형태로 업로드하고 공유하는 Next.js + Supabase 웹앱입니다.

## 기능

- 외부 접속자는 로그인 없이 전체 과제 카드 열람
- 카드 클릭 시 외부 서비스 링크 새 창 이동
- 학교 이메일로 로그인한 학생만 과제 업로드
- 본인이 올린 카드만 수정, 삭제
- Supabase RLS로 권한 서버 측 강제

## 실행 준비

```bash
npm install
```

`.env.local.example`을 참고해서 `.env.local`을 만듭니다.

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
NEXT_PUBLIC_ALLOWED_EMAIL_DOMAIN=school.ac.kr
```

Supabase SQL Editor에서 `supabase/schema.sql`을 실행하세요. 파일 안의 `school.ac.kr`도 실제 학교 이메일 도메인으로 바꿔야 합니다.

## 개발 서버

```bash
npm run dev
```

기본 주소는 `http://localhost:3000`입니다.
