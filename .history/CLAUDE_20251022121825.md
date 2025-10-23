# CLAUDE.md

이 파일은 Claude Code (claude.ai/code)가 이 저장소에서 작업할 때 참고하는 가이드입니다.

## 프로젝트 개요

Next.js 15.2.4와 React 19로 구축된 암호화폐 랭킹 대시보드입니다. 주요 암호화폐들의 가격, 시가총액, 거래량, 24시간 변동률을 실시간으로 표시합니다.

## 프로젝트 구조

```text
  ├── app/                          # Next.js App Router 디렉토리
  │   ├── layout.tsx               # 루트 레이아웃 (메타데이터, 폰트, 테마 설정)
  │   ├── page.tsx                 # 메인 페이지 (CryptoRankingBoard 렌더링)
  │   └── globals.css              # 글로벌 CSS 및 Tailwind 설정
  │
  ├── components/                   # React 컴포넌트
  │   ├── ui/                      # shadcn/ui 컴포넌트 (52개)
  │   │   ├── button.tsx           # 버튼 컴포넌트
  │   │   ├── table.tsx            # 테이블 컴포넌트
  │   │   ├── badge.tsx            # 배지 컴포넌트
  │   │   ├── card.tsx             # 카드 컴포넌트
  │   │   └── ...                  # 기타 UI 컴포넌트들
  │   └── theme-provider.tsx       # 다크/라이트 테마 프로바이더
  │
  ├── crypto-ranking-board.tsx     # 메인 암호화폐 랭킹 테이블 컴포넌트 (210줄)
  │
  ├── hooks/                        # 커스텀 React 훅
  │   ├── use-mobile.tsx           # 모바일 화면 감지 훅
  │   └── use-toast.ts             # Toast 알림 훅
  │
  ├── lib/                          # 유틸리티 함수
  │   └── utils.ts                 # cn() 등 공통 유틸리티
  │
  ├── public/                       # 정적 파일
  │   ├── coin/                    # 암호화폐 로고 이미지
  │   │   ├── bitcoin.png
  │   │   ├── ethereum.png
  │   │   ├── bnb.png
  │   │   ├── solana.png
  │   │   ├── xrp.png
  │   │   ├── cardano.png
  │   │   ├── tether.png
  │   │   └── usdc.webp
  │   └── placeholder-*.{svg,png,jpg}  # 플레이스홀더 이미지
  │
  ├── styles/                       # 추가 스타일 파일
  │   └── globals.css              # 추가 글로벌 스타일
  │
  ├── 설정 파일 (루트)
  ├── package.json                 # 프로젝트 의존성 (pnpm@10.19.0)
  ├── tsconfig.json                # TypeScript 설정
  ├── next.config.mjs              # Next.js 설정
  ├── tailwind.config.ts           # Tailwind CSS 설정
  ├── postcss.config.mjs           # PostCSS 설정
  ├── components.json              # shadcn/ui 설정
  ├── jest.config.mjs              # Jest 테스트 설정
  ├── jest.setup.js                # Jest 셋업 파일
  └── CLAUDE.md                    # 이 파일
```

### 주요 파일 설명

#### 애플리케이션 코드

- **`crypto-ranking-board.tsx`**: 암호화폐 랭킹 테이블의 메인 컴포넌트. Mock 데이터, 정렬 로직, 반응형 테이블 렌더링 포함
- **`app/page.tsx`**: Next.js 메인 페이지. CryptoRankingBoard 컴포넌트를 임포트하고 렌더링
- **`app/layout.tsx`**: 루트 레이아웃. HTML 구조, 메타데이터, 폰트, ThemeProvider 설정
- **`app/globals.css`**: Tailwind 지시자, CSS 변수 정의, 다크/라이트 테마 색상 설정

#### 설정 파일

- **`package.json`**: 프로젝트 의존성 및 스크립트. **중요**: `packageManager` 필드로 pnpm 버전 고정
- **`tsconfig.json`**: TypeScript 컴파일러 옵션. `@/` 경로 별칭 설정
- **`next.config.mjs`**: Next.js 설정. 현재 빌드 시 ESLint/TypeScript 에러 무시 설정
- **`tailwind.config.ts`**: Tailwind 테마, 플러그인, 색상 확장 설정
- **`components.json`**: shadcn/ui 설정. 컴포넌트 경로 별칭 및 스타일 정의
- **`jest.config.mjs`**: Jest 테스트 설정. ts-jest, jsdom 환경 설정

#### 컴포넌트 및 유틸리티

- **`components/ui/`**: 52개의 shadcn/ui 컴포넌트. Radix UI primitives 기반, Tailwind로 스타일링
- **`components/theme-provider.tsx`**: next-themes 기반 테마 프로바이더. 기본값 다크 모드
- **`lib/utils.ts`**: `cn()` 함수 등 공통 유틸리티. clsx + tailwind-merge
- **`hooks/use-toast.ts`**: Toast 알림 상태 관리 훅
- **`hooks/use-mobile.tsx`**: 모바일 화면 감지 커스텀 훅 (768px 기준)

## 개발 명령어

**패키지 매니저**: 이 프로젝트는 **pnpm**을 사용합니다 (package.json에 버전 고정). npm이나 yarn을 사용하지 마세요.

```bash
# 의존성 설치
pnpm install

# 개발 서버 시작 (http://localhost:3000)
pnpm dev

# 프로덕션 빌드
pnpm build

# 프로덕션 서버 시작
pnpm start

# 린팅 실행
pnpm lint

# 테스트
pnpm test                    # 모든 테스트 실행
pnpm test -- --watch         # Watch 모드
pnpm test -- path/to/file    # 특정 테스트 파일 실행
pnpm test -- --coverage      # 커버리지 리포트 생성

# shadcn/ui 컴포넌트 추가
npx shadcn@latest add [component-name]
```

## 아키텍처 및 핵심 컴포넌트

### 핵심 구조

- **프레임워크**: Next.js App Router (app 디렉토리 구조)
- **메인 컴포넌트**: `crypto-ranking-board.tsx` - 암호화폐 랭킹 테이블을 렌더링하는 주요 컴포넌트
- **진입점**: `app/page.tsx` - 암호화폐 랭킹 보드를 임포트하고 렌더링하는 간단한 래퍼

### 데이터 흐름

- 현재 `crypto-ranking-board.tsx`에 하드코딩된 Mock 데이터 사용
- 실시간 데이터를 위한 CoinAPI 연동 예정 (코드 주석에 언급됨)
- `CoinData` 인터페이스로 데이터 구조 정의:

  ```typescript
  interface CoinData {
    rank: number;
    name: string;
    symbol: string;
    price: number;
    change24h: number;
    marketCap: number;
    volume: number;
    logo: string;
  }
  ```

### UI 아키텍처

- **컴포넌트 라이브러리**: shadcn/ui (Radix UI primitives + Tailwind CSS)
- **스타일링**: Tailwind CSS와 커스텀 테마 설정
- **테마**: CSS 변수를 사용한 다크 모드 기본 설정
- **아이콘**: Lucide React 아이콘
- **반응형 디자인**: 작은 화면에서 일부 컬럼을 숨기는 모바일 우선 접근

### 주요 기술적 결정사항

- **TypeScript**: Strict 모드 활성화
- **경로 별칭**: `@/` 접두사 사용 (tsconfig.json에 설정)
- **빌드 설정**: 현재 ESLint와 TypeScript 에러를 빌드 시 무시함 (next.config.mjs 참조)
- **이미지 처리**: 이미지 최적화 비활성화

## 중요 사항

1. **테스트 설정**: Jest + Testing Library가 설정되어 있습니다. 테스트는 `__tests__/` 디렉토리 또는 `*.test.{ts,tsx}` 파일에 작성하세요. 설정 파일: `jest.setup.js` (이미 @testing-library/jest-dom을 임포트함).

2. **빌드 경고 억제**: TypeScript와 ESLint 에러가 빌드 시 무시됩니다 (`next.config.mjs` 참조). 이는 빠른 개발을 위한 것이지만 프로덕션 전에 해결해야 합니다:

   ```javascript
   // next.config.mjs - 엄격한 체크를 활성화하려면:
   eslint: {
     ignoreDuringBuilds: false;
   }
   typescript: {
     ignoreBuildErrors: false;
   }
   ```

3. **Mock 데이터**: 앱은 현재 8개 암호화폐의 정적 Mock 데이터를 표시합니다. CoinAPI와의 실시간 데이터 연동은 계획되어 있지만 구현되지 않았습니다. 구현 시 고려사항:

   - Rate limiting과 에러 핸들링 고려
   - 테이블에 로딩 상태 추가
   - 데이터 갱신 메커니즘 구현 (주석에 언급된 60초 간격)

4. **shadcn/ui 컴포넌트**: `components/ui/`에 52개 이상의 컴포넌트가 사용 가능합니다. 이들은 커스터마이징 가능한 Radix UI primitives입니다. 설정: `components.json`. 새 컴포넌트 추가: `npx shadcn@latest add [component-name]`.

## 일반적인 작업

### 새로운 암호화폐 추가 (Mock 데이터)

1. 코인 로고를 `public/coin/[코인이름].png` 또는 `public/coin/[코인이름].webp`에 추가
2. `crypto-ranking-board.tsx`의 `coinData` 배열 업데이트
3. `CoinData` 인터페이스 구조 따르기 (rank, name, symbol, price, change24h, marketCap, volume, logo)

### 테이블 표시 수정

- 메인 컴포넌트: `crypto-ranking-board.tsx` (210줄)
- 반응형 브레이크포인트: 모바일에서 시가총액 숨김, 태블릿에서 거래량 숨김
- 반응형 컬럼에 `hidden md:table-cell` 패턴 사용
- 숫자 포맷팅: 큰 숫자는 `formatNumber()` (T/B/M/K), 가격은 `formatPrice()`
- 색상 코딩된 배지: 상승은 초록색, 하락은 빨간색

### 스타일 변경

- 글로벌 스타일 및 CSS 변수: `app/globals.css`
- Tailwind 설정: `tailwind.config.ts`
- 테마 프로바이더: `components/theme-provider.tsx` (기본 다크 모드 활성화)
- 컴포넌트별 스타일은 Tailwind 유틸리티 클래스 사용
- 색상 스킴은 CSS 변수 사용 (예: `--primary`, `--background`) 테마 지원

### 경로 별칭 사용

모든 임포트는 `@/` 접두사 사용:

```typescript
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
```
