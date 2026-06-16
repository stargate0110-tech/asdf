# AquaGrow Control Platform

아쿠아포닉스 작물 생장 제어 웹 플랫폼입니다. Next.js App Router, TypeScript strict, Tailwind CSS, Prisma, PostgreSQL, NextAuth, Chart.js, MQTT, Docker를 기준으로 구성했습니다.

## 구성

- `app/`: 화면과 API route
- `src/components/`: 대시보드, 차트, 레이아웃 컴포넌트
- `src/lib/`: 인증, Prisma, MQTT, 권한, 검증, 오류 처리
- `src/repositories/`: DB 접근 계층
- `src/services/`: 비즈니스 로직
- `src/workers/`: MQTT subscriber, 자동 제어 evaluator
- `prisma/schema.prisma`: ERD 기반 데이터 모델
- `docker-compose.yml`: PostgreSQL, Mosquitto MQTT broker

## 로컬 실행

```bash
copy .env.example .env.local
docker compose up -d
npm install
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed
npm run dev
```

별도 터미널에서 MQTT/제어 워커를 실행합니다.

```bash
npm run worker:mqtt
npm run worker:control
```

## 기본 관리자

seed 실행 후 사용할 수 있습니다.

- email: `admin@aquagrow.local`
- password: `ChangeMe123!`

## 현재 상태

초기 MVP 골격이 구현되어 있습니다.

- 대시보드, 농장, 작물, 자동 제어, 알림, 관리자 화면
- Prisma ERD 모델
- NextAuth credentials 인증 설정
- Farm, Sensor, Crop, Control, Notification, Admin API route
- MQTT sensor subscriber
- MQTT command publisher
- 자동 제어 rule evaluator

## 검증 메모

이 환경에서는 `npm install`이 로그 없이 장시간 멈춰 새 의존성 설치와 `@prisma/client` 생성까지 완료하지 못했습니다. 의존성 설치 후 `npm run prisma:generate`를 실행하면 Prisma enum/model 타입이 생성되고 TypeScript 검증을 이어갈 수 있습니다.
