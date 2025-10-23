# 인증 시스템 빠른 시작 가이드

## 사전 요구사항
- Node.js 18+ 설치
- pnpm 설치

## 1. 환경 설정

`.env` 파일이 이미 생성되어 있습니다:

```bash
DATABASE_URL="file:./dev.db"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-super-secret-key-change-this-in-production-min-32-chars"
```

**중요**: 프로덕션 배포 시 `NEXTAUTH_SECRET`을 반드시 변경하세요!

```bash
# 강력한 시크릿 키 생성
openssl rand -base64 32
```

## 2. 의존성 설치

```bash
pnpm install
```

## 3. 데이터베이스 마이그레이션

데이터베이스는 이미 초기화되었습니다. 새로 시작하려면:

```bash
# 기존 데이터베이스 삭제 (선택사항)
rm prisma/dev.db

# 마이그레이션 재실행
pnpm prisma migrate dev
```

## 4. 개발 서버 시작

```bash
pnpm dev
```

서버가 `http://localhost:3000`에서 실행됩니다.

## 5. 테스트 시나리오

### 회원가입
1. 브라우저에서 http://localhost:3000/signup 접속
2. 계정 정보 입력:
   - 이름: 테스트 (선택사항)
   - 이메일: test@example.com
   - 비밀번호: Test1234 (8자 이상, 대소문자 + 숫자)
   - 비밀번호 확인: Test1234
3. "회원가입" 버튼 클릭
4. 자동 로그인 후 대시보드로 이동

### 로그인
1. http://localhost:3000/login 접속
2. 이메일과 비밀번호 입력
3. 로그인 성공 시 대시보드로 이동

### 대시보드
1. http://localhost:3000/dashboard 접속
2. 사용자 정보 확인
3. "로그아웃" 버튼으로 로그아웃

### 보호된 라우트
- 로그아웃 상태에서 `/dashboard` 접근 시 자동으로 로그인 페이지로 리디렉션

## 6. 유용한 명령어

```bash
# Prisma Studio 실행 (데이터베이스 GUI)
pnpm prisma studio

# 데이터베이스 초기화
pnpm prisma migrate reset

# 프로덕션 빌드
pnpm build

# 프로덕션 서버 시작
pnpm start
```

## 7. API 엔드포인트

### 회원가입
```bash
POST /api/auth/signup
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "Password123",
  "name": "홍길동"  // optional
}
```

### 로그인 (NextAuth)
브라우저에서 자동 처리되거나 `signIn()` 함수 사용:

```typescript
import { signIn } from "next-auth/react";

await signIn("credentials", {
  email: "user@example.com",
  password: "Password123",
  redirect: false,
});
```

### 로그아웃
```typescript
import { signOut } from "next-auth/react";

await signOut({ callbackUrl: "/login" });
```

## 8. 문제 해결

### 데이터베이스 연결 오류
```bash
# Prisma Client 재생성
pnpm prisma generate

# 마이그레이션 재실행
pnpm prisma migrate dev
```

### 포트 충돌
`.env`에서 `NEXTAUTH_URL` 포트 변경:
```bash
NEXTAUTH_URL="http://localhost:3001"
```

그리고 개발 서버를 다른 포트로 시작:
```bash
pnpm dev -p 3001
```

### 세션 문제
브라우저 쿠키 삭제 후 재시도

## 9. 프로젝트 구조

```text
app/
├── (auth)/          # 인증 관련 페이지
│   ├── login/      # 로그인
│   └── signup/     # 회원가입
├── api/auth/       # 인증 API
│   ├── [...nextauth]/  # NextAuth 핸들러
│   └── signup/    # 회원가입 API
└── dashboard/      # 보호된 페이지

lib/
├── auth.ts         # NextAuth 설정
├── session.ts      # 세션 유틸리티
└── prisma.ts       # Prisma 클라이언트

prisma/
├── schema.prisma   # 데이터베이스 스키마
└── migrations/     # 마이그레이션 파일
```

## 10. 다음 단계

1. 사용자 프로필 페이지 추가
2. 비밀번호 재설정 기능
3. OAuth 로그인 (Google, GitHub)
4. 이메일 인증
5. 2단계 인증 (2FA)

자세한 내용은 `AUTH_IMPLEMENTATION_REPORT.md`를 참조하세요.
