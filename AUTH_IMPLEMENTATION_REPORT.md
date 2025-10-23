# 인증 시스템 구현 리포트

## 1. 생성/수정한 파일 목록

### 새로 생성한 파일

#### 설정 파일
- `.env` - 환경 변수 (데이터베이스 URL, NextAuth URL 및 Secret)
- `.env.local` - 로컬 환경 변수 (동일한 내용)
- `auth.config.ts` - NextAuth Edge Runtime 호환 설정

#### Prisma 관련
- `prisma/schema.prisma` - User 모델 스키마 정의
- `prisma/migrations/20251023100450_init/migration.sql` - 초기 마이그레이션
- `lib/prisma.ts` - Prisma Client 싱글톤

#### 인증 설정
- `lib/auth.ts` - NextAuth v5 설정 및 Credentials Provider
- `lib/session.ts` - 세션 유틸리티 함수 (getSession, getCurrentUser)

#### 타입 정의
- `types/auth.ts` - 인증 관련 타입 정의
- `types/next-auth.d.ts` - NextAuth 타입 확장

#### API 엔드포인트
- `app/api/auth/[...nextauth]/route.ts` - NextAuth API 핸들러
- `app/api/auth/signup/route.ts` - 회원가입 API

#### 페이지
- `app/(auth)/login/page.tsx` - 로그인 페이지
- `app/(auth)/signup/page.tsx` - 회원가입 페이지
- `app/dashboard/page.tsx` - 보호된 대시보드 페이지

#### 컴포넌트
- `components/providers/session-provider.tsx` - SessionProvider 래퍼
- `components/logout-button.tsx` - 로그아웃 버튼 컴포넌트

#### 미들웨어
- `middleware.ts` - 라우트 보호 미들웨어

### 수정한 파일
- `app/layout.tsx` - SessionProvider 및 Toaster 추가

## 2. 설치한 패키지 목록

### Production Dependencies
- `next-auth@5.0.0-beta.25` - NextAuth v5 (App Router 지원)
- `@prisma/client@6.18.0` - Prisma ORM 클라이언트
- `bcryptjs@3.0.2` - 비밀번호 해싱
- `zod` - 스키마 검증
- `react-hook-form` - 폼 관리
- `@hookform/resolvers` - React Hook Form + Zod 통합

### Development Dependencies
- `prisma@6.18.0` - Prisma CLI
- `@types/bcryptjs@3.0.0` - bcryptjs 타입 정의

## 3. 생성한 API 엔드포인트

### `/api/auth/[...nextauth]`
- **GET/POST** - NextAuth 인증 핸들러
- 로그인, 로그아웃, 세션 관리 처리

### `/api/auth/signup`
- **POST** - 회원가입 엔드포인트
- 입력 데이터:
  ```json
  {
    "email": "user@example.com",
    "password": "Password123",
    "name": "홍길동" // optional
  }
  ```
- 검증:
  - 이메일 형식 검증
  - 비밀번호 최소 8자, 대소문자 및 숫자 포함
  - 이메일 중복 체크
- 비밀번호는 bcrypt로 해싱 (salt rounds: 12)

## 4. 테스트 방법

### 4.1 개발 서버 시작

```bash
pnpm dev
```

### 4.2 회원가입 시나리오

1. 브라우저에서 `http://localhost:3000/signup` 접속
2. 다음 정보 입력:
   - 이름: 테스트 사용자 (선택사항)
   - 이메일: test@example.com
   - 비밀번호: Password123 (최소 8자, 대소문자 + 숫자)
   - 비밀번호 확인: Password123
3. "회원가입" 버튼 클릭
4. 성공 시 자동으로 로그인되어 `/dashboard`로 리디렉션

### 4.3 로그인 시나리오

1. 브라우저에서 `http://localhost:3000/login` 접속
2. 회원가입한 계정 정보 입력:
   - 이메일: test@example.com
   - 비밀번호: Password123
3. "로그인" 버튼 클릭
4. 성공 시 `/dashboard`로 리디렉션

### 4.4 대시보드 접근 테스트

1. 로그인 상태에서 `http://localhost:3000/dashboard` 접속
2. 사용자 정보 확인:
   - 이름
   - 이메일
   - ID
   - 가입일
3. "로그아웃" 버튼 클릭하여 로그아웃 테스트

### 4.5 보호된 라우트 테스트

1. 로그아웃 상태에서 `http://localhost:3000/dashboard` 직접 접속 시도
2. 자동으로 `/login`으로 리디렉션되는지 확인
3. 로그인 후 다시 대시보드 접근 가능한지 확인

### 4.6 API 직접 테스트 (curl 또는 Postman)

#### 회원가입

```bash
curl -X POST http://localhost:3000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test2@example.com",
    "password": "Password123",
    "name": "테스트2"
  }'
```

#### 로그인 (NextAuth 엔드포인트 사용)

```bash
curl -X POST http://localhost:3000/api/auth/callback/credentials \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test2@example.com",
    "password": "Password123"
  }'
```

## 5. 발생한 문제 및 해결 방법

### 문제 1: NextAuth v5 API 변경
**문제**: NextAuth v5 beta는 v4와 API가 다름. `getServerSession`, `withAuth` 등이 제거됨.

**해결**:
- `NextAuth()` 함수에서 `auth`, `handlers`, `signIn`, `signOut` export
- `lib/auth.ts`에서 새로운 방식으로 NextAuth 설정
- `middleware.ts`에서 `auth()` 함수 직접 사용
- `lib/session.ts`에서 `auth()` 함수로 세션 가져오기

### 문제 2: Prisma 환경 변수 인식 실패
**문제**: Prisma 마이그레이션 실행 시 `DATABASE_URL` 환경 변수를 찾지 못함.

**해결**:
- `.env` 파일과 `.env.local` 파일 모두 생성
- Prisma는 `.env` 파일을 우선적으로 읽음

### 문제 3: Edge Runtime 경고
**문제**: Middleware가 Edge Runtime에서 실행되는데 bcryptjs와 Prisma가 Node.js API를 사용함.

**해결**:
- 이는 예상된 동작이며 기능에 영향 없음
- Middleware는 경량화되어 있고 실제 인증 로직은 API Routes에서 처리됨
- Edge Runtime 경고는 무시 가능 (프로덕션에서는 Vercel Edge Functions 사용 시 고려 필요)

### 문제 4: TypeScript 타입 오류
**문제**: NextAuth 세션 타입에 커스텀 필드 추가 필요.

**해결**:
- `types/next-auth.d.ts` 생성하여 Session과 User 타입 확장
- `id` 필드를 Session.user에 추가

## 6. 보안 고려사항

### 구현된 보안 기능
- 비밀번호 bcrypt 해싱 (salt rounds: 12)
- Zod를 통한 입력 검증
- 이메일 중복 체크
- 비밀번호 복잡도 요구사항 (8자 이상, 대소문자 + 숫자)
- JWT 세션 전략 (30일 만료)
- CSRF 보호 (NextAuth 내장)
- 보호된 라우트 미들웨어

### 프로덕션 배포 전 필수 작업
1. `NEXTAUTH_SECRET` 환경 변수를 강력한 랜덤 키로 변경
   ```bash
   openssl rand -base64 32
   ```
2. 프로덕션 데이터베이스 URL 설정
3. `NEXTAUTH_URL`을 실제 도메인으로 변경
4. HTTPS 사용 강제
5. Rate limiting 구현 (로그인/회원가입 API)
6. 이메일 인증 추가 고려

## 7. 데이터베이스 스키마

### User 모델
```prisma
model User {
  id        String   @id @default(cuid())
  email     String   @unique
  password  String
  name      String?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

- SQLite 데이터베이스 사용 (개발용)
- 프로덕션에서는 PostgreSQL, MySQL 등으로 변경 권장

## 8. 프로젝트 구조

```text
├── app/
│   ├── (auth)/
│   │   ├── login/page.tsx
│   │   └── signup/page.tsx
│   ├── api/
│   │   └── auth/
│   │       ├── [...]nextauth]/route.ts
│   │       └── signup/route.ts
│   ├── dashboard/page.tsx
│   └── layout.tsx (수정)
├── components/
│   ├── providers/session-provider.tsx
│   └── logout-button.tsx
├── lib/
│   ├── auth.ts
│   ├── prisma.ts
│   └── session.ts
├── prisma/
│   ├── schema.prisma
│   └── migrations/
├── types/
│   ├── auth.ts
│   └── next-auth.d.ts
├── middleware.ts
├── auth.config.ts
├── .env
└── .env.local
```

## 9. 추가 개선 제안

1. **이메일 인증**: 회원가입 시 이메일 확인 링크 발송
2. **비밀번호 재설정**: 비밀번호 찾기 기능
3. **OAuth 로그인**: Google, GitHub 등 소셜 로그인 추가
4. **Two-Factor Authentication**: 2단계 인증
5. **세션 관리**: 활성 세션 목록 및 강제 로그아웃
6. **사용자 프로필**: 프로필 편집 페이지
7. **Rate Limiting**: API 요청 제한
8. **감사 로그**: 로그인 이력 추적
9. **비밀번호 정책**: 비밀번호 변경 주기, 이전 비밀번호 재사용 방지
10. **CAPTCHA**: 봇 방지

## 10. 참고 문서

- [NextAuth.js v5 Documentation](https://authjs.dev/getting-started/introduction)
- [Prisma Documentation](https://www.prisma.io/docs)
- [Next.js App Router](https://nextjs.org/docs/app)
- [React Hook Form](https://react-hook-form.com/)
- [Zod Validation](https://zod.dev/)
