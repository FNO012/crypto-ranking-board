import { NextRequest } from "next/server";
import { POST } from "@/app/api/auth/signup/route";
import { hash } from "bcryptjs";
import { prisma } from "@/lib/prisma";

// Mock dependencies
jest.mock("bcryptjs");
jest.mock("@/lib/prisma", () => ({
  prisma: {
    user: {
      findUnique: jest.fn(),
      create: jest.fn(),
    },
  },
}));

const mockHash = hash as jest.MockedFunction<typeof hash>;
const mockPrisma = prisma as jest.Mocked<typeof prisma>;

describe("POST /api/auth/signup", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe("Successful signup scenarios", () => {
    it("should create a new user with valid data", async () => {
      const mockUser = {
        id: "user-123",
        email: "test@example.com",
        name: "Test User",
        createdAt: new Date("2024-01-01"),
        updatedAt: new Date("2024-01-01"),
      };

      mockPrisma.user.findUnique.mockResolvedValue(null);
      mockHash.mockResolvedValue("hashed-password" as never);
      mockPrisma.user.create.mockResolvedValue({
        ...mockUser,
        password: "hashed-password",
      } as any);

      const request = new NextRequest("http://localhost:3000/api/auth/signup", {
        method: "POST",
        body: JSON.stringify({
          email: "test@example.com",
          password: "Password123",
          name: "Test User",
        }),
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(201);
      expect(data.message).toBe("회원가입이 완료되었습니다.");
      expect(data.user).toEqual(mockUser);
      expect(mockHash).toHaveBeenCalledWith("Password123", 12);
      expect(mockPrisma.user.create).toHaveBeenCalledWith({
        data: {
          email: "test@example.com",
          password: "hashed-password",
          name: "Test User",
        },
        select: {
          id: true,
          email: true,
          name: true,
          createdAt: true,
          updatedAt: true,
        },
      });
    });

    it("should create a user without name (optional field)", async () => {
      const mockUser = {
        id: "user-123",
        email: "test@example.com",
        name: null,
        createdAt: new Date("2024-01-01"),
        updatedAt: new Date("2024-01-01"),
      };

      mockPrisma.user.findUnique.mockResolvedValue(null);
      mockHash.mockResolvedValue("hashed-password" as never);
      mockPrisma.user.create.mockResolvedValue({
        ...mockUser,
        password: "hashed-password",
      } as any);

      const request = new NextRequest("http://localhost:3000/api/auth/signup", {
        method: "POST",
        body: JSON.stringify({
          email: "test@example.com",
          password: "Password123",
        }),
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(201);
      expect(data.user.name).toBeNull();
    });
  });

  describe("Email validation scenarios", () => {
    it("should reject invalid email format", async () => {
      const request = new NextRequest("http://localhost:3000/api/auth/signup", {
        method: "POST",
        body: JSON.stringify({
          email: "invalid-email",
          password: "Password123",
        }),
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.error).toBe("유효한 이메일 주소를 입력해주세요.");
    });

    it("should reject duplicate email", async () => {
      mockPrisma.user.findUnique.mockResolvedValue({
        id: "existing-user",
        email: "existing@example.com",
        password: "hashed",
        name: "Existing User",
        createdAt: new Date(),
        updatedAt: new Date(),
      } as any);

      const request = new NextRequest("http://localhost:3000/api/auth/signup", {
        method: "POST",
        body: JSON.stringify({
          email: "existing@example.com",
          password: "Password123",
        }),
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.error).toBe("이미 등록된 이메일입니다.");
    });
  });

  describe("Password validation scenarios", () => {
    it("should reject password shorter than 8 characters", async () => {
      const request = new NextRequest("http://localhost:3000/api/auth/signup", {
        method: "POST",
        body: JSON.stringify({
          email: "test@example.com",
          password: "Pass1",
        }),
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.error).toBe("비밀번호는 최소 8자 이상이어야 합니다.");
    });

    it("should reject password without uppercase letter", async () => {
      const request = new NextRequest("http://localhost:3000/api/auth/signup", {
        method: "POST",
        body: JSON.stringify({
          email: "test@example.com",
          password: "password123",
        }),
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.error).toBe("비밀번호는 영문 대소문자와 숫자를 포함해야 합니다.");
    });

    it("should reject password without lowercase letter", async () => {
      const request = new NextRequest("http://localhost:3000/api/auth/signup", {
        method: "POST",
        body: JSON.stringify({
          email: "test@example.com",
          password: "PASSWORD123",
        }),
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.error).toBe("비밀번호는 영문 대소문자와 숫자를 포함해야 합니다.");
    });

    it("should reject password without number", async () => {
      const request = new NextRequest("http://localhost:3000/api/auth/signup", {
        method: "POST",
        body: JSON.stringify({
          email: "test@example.com",
          password: "PasswordOnly",
        }),
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.error).toBe("비밀번호는 영문 대소문자와 숫자를 포함해야 합니다.");
    });

    it("should hash password correctly", async () => {
      mockPrisma.user.findUnique.mockResolvedValue(null);
      mockHash.mockResolvedValue("super-secure-hash" as never);
      mockPrisma.user.create.mockResolvedValue({
        id: "user-123",
        email: "test@example.com",
        password: "super-secure-hash",
        name: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      } as any);

      const request = new NextRequest("http://localhost:3000/api/auth/signup", {
        method: "POST",
        body: JSON.stringify({
          email: "test@example.com",
          password: "MyPassword123",
        }),
      });

      await POST(request);

      expect(mockHash).toHaveBeenCalledWith("MyPassword123", 12);
      expect(mockPrisma.user.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            password: "super-secure-hash",
          }),
        })
      );
    });
  });

  describe("Missing field validation", () => {
    it("should reject request with missing email", async () => {
      const request = new NextRequest("http://localhost:3000/api/auth/signup", {
        method: "POST",
        body: JSON.stringify({
          password: "Password123",
        }),
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.error).toBeDefined();
    });

    it("should reject request with missing password", async () => {
      const request = new NextRequest("http://localhost:3000/api/auth/signup", {
        method: "POST",
        body: JSON.stringify({
          email: "test@example.com",
        }),
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.error).toBeDefined();
    });
  });

  describe("Error handling", () => {
    it("should handle database errors gracefully", async () => {
      mockPrisma.user.findUnique.mockRejectedValue(new Error("Database error"));

      const request = new NextRequest("http://localhost:3000/api/auth/signup", {
        method: "POST",
        body: JSON.stringify({
          email: "test@example.com",
          password: "Password123",
        }),
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(500);
      expect(data.error).toBe("회원가입 중 오류가 발생했습니다.");
    });

    it("should handle invalid JSON gracefully", async () => {
      const request = new NextRequest("http://localhost:3000/api/auth/signup", {
        method: "POST",
        body: "invalid-json{",
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(500);
      expect(data.error).toBe("회원가입 중 오류가 발생했습니다.");
    });
  });

  describe("Response format", () => {
    it("should not return password in response", async () => {
      mockPrisma.user.findUnique.mockResolvedValue(null);
      mockHash.mockResolvedValue("hashed-password" as never);
      mockPrisma.user.create.mockResolvedValue({
        id: "user-123",
        email: "test@example.com",
        password: "hashed-password",
        name: "Test User",
        createdAt: new Date(),
        updatedAt: new Date(),
      } as any);

      const request = new NextRequest("http://localhost:3000/api/auth/signup", {
        method: "POST",
        body: JSON.stringify({
          email: "test@example.com",
          password: "Password123",
          name: "Test User",
        }),
      });

      const response = await POST(request);
      const data = await response.json();

      expect(data.user).toBeDefined();
      expect(data.user.password).toBeUndefined();
      expect(data.user.id).toBeDefined();
      expect(data.user.email).toBeDefined();
      expect(data.user.createdAt).toBeDefined();
      expect(data.user.updatedAt).toBeDefined();
    });
  });
});
