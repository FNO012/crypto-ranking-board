# Next.js 15에서 REST API 구축하기

현재 프로젝트(Next.js 15.2.4 + App Router)에서 REST API를 구축하는 방법을 설명합니다.

## 1. Route Handlers 사용

Next.js App Router에서는 `app` 디렉토리 내에 `route.ts` 파일을 생성하여 API 엔드포인트를 만듭니다.

### 기본 구조

```typescript
// app/api/hello/route.ts
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  return NextResponse.json({ message: 'Hello World' });
}

export async function POST(request: Request) {
  const body = await request.json();
  return NextResponse.json({ received: body });
}
```

## 2. 암호화폐 프로젝트에 적용하기

현재 프로젝트에 CoinAPI 연동을 위한 REST API를 구축한다면:

### 2.1 디렉토리 구조

```text
app/
├── api/
│   ├── crypto/
│   │   ├── route.ts          # GET /api/crypto - 모든 암호화폐 조회
│   │   └── [symbol]/
│   │       └── route.ts      # GET /api/crypto/BTC - 특정 암호화폐 조회
│   └── health/
│       └── route.ts          # GET /api/health - 헬스체크
```

### 2.2 전체 암호화폐 목록 API

```typescript
// app/api/crypto/route.ts
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  try {
    // CoinAPI 호출 예시
    const response = await fetch('https://rest.coinapi.io/v1/assets', {
      headers: {
        'X-CoinAPI-Key': process.env.COINAPI_KEY || '',
      },
      next: { revalidate: 60 }, // 60초 캐싱
    });

    if (!response.ok) {
      throw new Error('Failed to fetch crypto data');
    }

    const data = await response.json();

    return NextResponse.json({
      success: true,
      data,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
```

### 2.3 특정 암호화폐 조회 API

```typescript
// app/api/crypto/[symbol]/route.ts
import { NextResponse } from 'next/server';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ symbol: string }> }
) {
  try {
    const { symbol } = await params;

    const response = await fetch(
      `https://rest.coinapi.io/v1/assets/${symbol.toUpperCase()}`,
      {
        headers: {
          'X-CoinAPI-Key': process.env.COINAPI_KEY || '',
        },
      }
    );

    if (!response.ok) {
      return NextResponse.json(
        { success: false, error: 'Crypto not found' },
        { status: 404 }
      );
    }

    const data = await response.json();

    return NextResponse.json({
      success: true,
      data,
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
```

## 3. HTTP 메서드별 처리

```typescript
// app/api/example/route.ts
export async function GET(request: Request) {
  // 조회
  return NextResponse.json({ method: 'GET' });
}

export async function POST(request: Request) {
  // 생성
  const body = await request.json();
  return NextResponse.json({ method: 'POST', body });
}

export async function PUT(request: Request) {
  // 전체 수정
  const body = await request.json();
  return NextResponse.json({ method: 'PUT', body });
}

export async function PATCH(request: Request) {
  // 부분 수정
  const body = await request.json();
  return NextResponse.json({ method: 'PATCH', body });
}

export async function DELETE(request: Request) {
  // 삭제
  return NextResponse.json({ method: 'DELETE' });
}
```

## 4. 쿼리 파라미터 처리

```typescript
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const limit = searchParams.get('limit') || '10';
  const offset = searchParams.get('offset') || '0';

  return NextResponse.json({
    limit: parseInt(limit),
    offset: parseInt(offset),
  });
}
```

## 5. 에러 핸들링 및 타입 안정성

```typescript
// lib/api-types.ts
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  timestamp?: string;
}

export interface CoinData {
  rank: number;
  name: string;
  symbol: string;
  price: number;
  change24h: number;
  marketCap: number;
  volume: number;
  logo: string;
}

// app/api/crypto/route.ts
export async function GET(request: Request): Promise<NextResponse<ApiResponse<CoinData[]>>> {
  // 구현
}
```

## 6. 미들웨어 패턴

```typescript
// lib/api-middleware.ts
export function withErrorHandler(handler: Function) {
  return async (request: Request, context?: any) => {
    try {
      return await handler(request, context);
    } catch (error) {
      console.error('API Error:', error);
      return NextResponse.json(
        {
          success: false,
          error: error instanceof Error ? error.message : 'Internal Server Error',
        },
        { status: 500 }
      );
    }
  };
}

// 사용 예시
export const GET = withErrorHandler(async (request: Request) => {
  // API 로직
});
```

## 7. Rate Limiting

```typescript
// lib/rate-limit.ts
import { NextResponse } from 'next/server';

const rateLimit = new Map<string, { count: number; resetTime: number }>();

export function checkRateLimit(ip: string, limit: number = 10, windowMs: number = 60000) {
  const now = Date.now();
  const userLimit = rateLimit.get(ip);

  if (!userLimit || now > userLimit.resetTime) {
    rateLimit.set(ip, { count: 1, resetTime: now + windowMs });
    return true;
  }

  if (userLimit.count >= limit) {
    return false;
  }

  userLimit.count++;
  return true;
}

// 사용 예시
export async function GET(request: Request) {
  const ip = request.headers.get('x-forwarded-for') || 'unknown';

  if (!checkRateLimit(ip)) {
    return NextResponse.json(
      { error: 'Too many requests' },
      { status: 429 }
    );
  }

  // API 로직
}
```

## 8. 환경 변수 설정

```bash
# .env.local
COINAPI_KEY=your_api_key_here
```

## 9. 클라이언트에서 API 호출

```typescript
// crypto-ranking-board.tsx
const [coinData, setCoinData] = useState<CoinData[]>([]);
const [loading, setLoading] = useState(true);

useEffect(() => {
  async function fetchData() {
    try {
      const response = await fetch('/api/crypto');
      const result = await response.json();

      if (result.success) {
        setCoinData(result.data);
      }
    } catch (error) {
      console.error('Failed to fetch crypto data:', error);
    } finally {
      setLoading(false);
    }
  }

  fetchData();
  const interval = setInterval(fetchData, 60000); // 60초마다 갱신

  return () => clearInterval(interval);
}, []);
```

## 10. 테스트

```typescript
// __tests__/api/crypto.test.ts
import { GET } from '@/app/api/crypto/route';

describe('/api/crypto', () => {
  it('should return crypto data', async () => {
    const request = new Request('http://localhost:3000/api/crypto');
    const response = await GET(request);
    const data = await response.json();

    expect(data.success).toBe(true);
    expect(Array.isArray(data.data)).toBe(true);
  });
});
```

## 11. CORS 설정 (필요한 경우)

```typescript
// app/api/crypto/route.ts
export async function GET(request: Request) {
  const response = NextResponse.json({ data: 'example' });

  response.headers.set('Access-Control-Allow-Origin', '*');
  response.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  return response;
}

export async function OPTIONS(request: Request) {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    },
  });
}
```

## 12. 페이지네이션

```typescript
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const page = parseInt(searchParams.get('page') || '1');
  const limit = parseInt(searchParams.get('limit') || '10');
  const offset = (page - 1) * limit;

  // 데이터 조회 로직
  const data = await fetchData(limit, offset);
  const total = await getTotalCount();

  return NextResponse.json({
    success: true,
    data,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      hasNext: page * limit < total,
      hasPrev: page > 1,
    },
  });
}
```

## 13. 인증 및 권한 부여

```typescript
// lib/auth.ts
export function verifyToken(token: string): { userId: string } | null {
  // JWT 검증 로직
  try {
    // 실제로는 jwt.verify() 사용
    return { userId: 'user123' };
  } catch {
    return null;
  }
}

// app/api/protected/route.ts
export async function GET(request: Request) {
  const authHeader = request.headers.get('authorization');

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return NextResponse.json(
      { error: 'Unauthorized' },
      { status: 401 }
    );
  }

  const token = authHeader.substring(7);
  const user = verifyToken(token);

  if (!user) {
    return NextResponse.json(
      { error: 'Invalid token' },
      { status: 401 }
    );
  }

  // 보호된 리소스 반환
  return NextResponse.json({
    success: true,
    userId: user.userId,
    data: 'protected data',
  });
}
```

## 14. 캐싱 전략

```typescript
// app/api/crypto/route.ts
export const revalidate = 60; // 60초마다 재검증
export const dynamic = 'force-static'; // 또는 'force-dynamic', 'auto'

export async function GET(request: Request) {
  // Next.js fetch 캐싱 사용
  const response = await fetch('https://api.example.com/data', {
    next: {
      revalidate: 60, // 60초 캐싱
      tags: ['crypto-data'], // 캐시 태그
    },
  });

  const data = await response.json();
  return NextResponse.json(data);
}

// 캐시 무효화 (다른 라우트에서)
import { revalidateTag } from 'next/cache';

export async function POST(request: Request) {
  // 데이터 업데이트 후
  revalidateTag('crypto-data');

  return NextResponse.json({ success: true });
}
```

## 15. Webhook 처리

```typescript
// app/api/webhook/route.ts
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    // Webhook 서명 검증
    const signature = request.headers.get('x-webhook-signature');

    if (!verifyWebhookSignature(signature)) {
      return NextResponse.json(
        { error: 'Invalid signature' },
        { status: 401 }
      );
    }

    const payload = await request.json();

    // Webhook 이벤트 처리
    await processWebhookEvent(payload);

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { error: 'Webhook processing failed' },
      { status: 500 }
    );
  }
}

function verifyWebhookSignature(signature: string | null): boolean {
  // 서명 검증 로직
  return signature === process.env.WEBHOOK_SECRET;
}

async function processWebhookEvent(payload: any) {
  // 이벤트 처리 로직
  console.log('Webhook event received:', payload);
}
```

## 요약

Next.js 15 App Router에서 REST API를 구축할 때:

1. **Route Handlers**를 사용하여 `app/api/` 디렉토리에 API 생성
2. **NextResponse**를 사용하여 JSON 응답 반환
3. **타입 안정성**을 위해 TypeScript 인터페이스 정의
4. **에러 핸들링**, **Rate Limiting**, **인증** 등 보안 고려
5. **캐싱 전략**을 활용하여 성능 최적화
6. **테스트 코드** 작성으로 안정성 확보

현재 암호화폐 프로젝트에 이러한 API를 추가하면 Mock 데이터 대신 실시간 데이터를 제공할 수 있습니다.
