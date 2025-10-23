import { getSession, getCurrentUser } from "@/lib/session";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// Mock dependencies
jest.mock("@/lib/auth", () => ({
  auth: jest.fn(),
}));

jest.mock("@/lib/prisma", () => ({
  prisma: {
    user: {
      findUnique: jest.fn(),
    },
  },
}));

const mockAuth = auth as jest.MockedFunction<typeof auth>;
const mockPrisma = prisma as jest.Mocked<typeof prisma>;

describe("Session Utilities", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Suppress console.error for expected error cases
    jest.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe("getSession", () => {
    it("should return session when user is authenticated", async () => {
      const mockSession = {
        user: {
          id: "user-123",
          email: "test@example.com",
          name: "Test User",
        },
        expires: "2024-12-31",
      };

      mockAuth.mockResolvedValue(mockSession as any);

      const session = await getSession();

      expect(session).toEqual(mockSession);
      expect(mockAuth).toHaveBeenCalledTimes(1);
    });

    it("should return null when user is not authenticated", async () => {
      mockAuth.mockResolvedValue(null);

      const session = await getSession();

      expect(session).toBeNull();
      expect(mockAuth).toHaveBeenCalledTimes(1);
    });

    it("should call auth function", async () => {
      mockAuth.mockResolvedValue(null);

      await getSession();

      expect(mockAuth).toHaveBeenCalled();
    });

    it("should handle auth function errors", async () => {
      mockAuth.mockRejectedValue(new Error("Auth error"));

      await expect(getSession()).rejects.toThrow("Auth error");
    });
  });

  describe("getCurrentUser", () => {
    describe("Successful user retrieval", () => {
      it("should return user data when authenticated", async () => {
        const mockSession = {
          user: {
            email: "test@example.com",
          },
          expires: "2024-12-31",
        };

        const mockUser = {
          id: "user-123",
          email: "test@example.com",
          name: "Test User",
          createdAt: new Date("2024-01-01"),
          updatedAt: new Date("2024-01-01"),
        };

        mockAuth.mockResolvedValue(mockSession as any);
        mockPrisma.user.findUnique.mockResolvedValue(mockUser);

        const user = await getCurrentUser();

        expect(user).toEqual({
          id: "user-123",
          email: "test@example.com",
          name: "Test User",
          createdAt: mockUser.createdAt,
          updatedAt: mockUser.updatedAt,
        });
      });

      it("should query user by email from session", async () => {
        const mockSession = {
          user: {
            email: "specific@example.com",
          },
          expires: "2024-12-31",
        };

        const mockUser = {
          id: "user-456",
          email: "specific@example.com",
          name: "Specific User",
          createdAt: new Date(),
          updatedAt: new Date(),
        };

        mockAuth.mockResolvedValue(mockSession as any);
        mockPrisma.user.findUnique.mockResolvedValue(mockUser);

        await getCurrentUser();

        expect(mockPrisma.user.findUnique).toHaveBeenCalledWith({
          where: {
            email: "specific@example.com",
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

      it("should not return password field", async () => {
        const mockSession = {
          user: {
            email: "test@example.com",
          },
          expires: "2024-12-31",
        };

        const mockUser = {
          id: "user-123",
          email: "test@example.com",
          name: "Test User",
          createdAt: new Date(),
          updatedAt: new Date(),
        };

        mockAuth.mockResolvedValue(mockSession as any);
        mockPrisma.user.findUnique.mockResolvedValue(mockUser);

        const user = await getCurrentUser();

        expect(user).toBeDefined();
        expect(user).not.toHaveProperty("password");
      });

      it("should handle user with null name", async () => {
        const mockSession = {
          user: {
            email: "test@example.com",
          },
          expires: "2024-12-31",
        };

        const mockUser = {
          id: "user-123",
          email: "test@example.com",
          name: null,
          createdAt: new Date(),
          updatedAt: new Date(),
        };

        mockAuth.mockResolvedValue(mockSession as any);
        mockPrisma.user.findUnique.mockResolvedValue(mockUser);

        const user = await getCurrentUser();

        expect(user).toBeDefined();
        expect(user?.name).toBeNull();
      });
    });

    describe("Null/undefined scenarios", () => {
      it("should return null when session is null", async () => {
        mockAuth.mockResolvedValue(null);

        const user = await getCurrentUser();

        expect(user).toBeNull();
        expect(mockPrisma.user.findUnique).not.toHaveBeenCalled();
      });

      it("should return null when session.user is undefined", async () => {
        mockAuth.mockResolvedValue({
          expires: "2024-12-31",
        } as any);

        const user = await getCurrentUser();

        expect(user).toBeNull();
        expect(mockPrisma.user.findUnique).not.toHaveBeenCalled();
      });

      it("should return null when session.user.email is undefined", async () => {
        mockAuth.mockResolvedValue({
          user: {},
          expires: "2024-12-31",
        } as any);

        const user = await getCurrentUser();

        expect(user).toBeNull();
        expect(mockPrisma.user.findUnique).not.toHaveBeenCalled();
      });

      it("should return null when session.user.email is null", async () => {
        mockAuth.mockResolvedValue({
          user: {
            email: null,
          },
          expires: "2024-12-31",
        } as any);

        const user = await getCurrentUser();

        expect(user).toBeNull();
        expect(mockPrisma.user.findUnique).not.toHaveBeenCalled();
      });

      it("should return null when user not found in database", async () => {
        mockAuth.mockResolvedValue({
          user: {
            email: "nonexistent@example.com",
          },
          expires: "2024-12-31",
        } as any);

        mockPrisma.user.findUnique.mockResolvedValue(null);

        const user = await getCurrentUser();

        expect(user).toBeNull();
      });
    });

    describe("Error handling", () => {
      it("should return null and log error when auth throws", async () => {
        const consoleErrorSpy = jest.spyOn(console, "error");
        mockAuth.mockRejectedValue(new Error("Auth service down"));

        const user = await getCurrentUser();

        expect(user).toBeNull();
        expect(consoleErrorSpy).toHaveBeenCalledWith(
          "Get current user error:",
          expect.any(Error)
        );
      });

      it("should return null and log error when database query fails", async () => {
        const consoleErrorSpy = jest.spyOn(console, "error");
        mockAuth.mockResolvedValue({
          user: {
            email: "test@example.com",
          },
          expires: "2024-12-31",
        } as any);

        mockPrisma.user.findUnique.mockRejectedValue(new Error("Database error"));

        const user = await getCurrentUser();

        expect(user).toBeNull();
        expect(consoleErrorSpy).toHaveBeenCalledWith(
          "Get current user error:",
          expect.any(Error)
        );
      });

      it("should handle network errors gracefully", async () => {
        mockAuth.mockRejectedValue(new Error("Network timeout"));

        const user = await getCurrentUser();

        expect(user).toBeNull();
      });

      it("should handle malformed session data", async () => {
        mockAuth.mockResolvedValue({
          user: "invalid-user-format",
          expires: "2024-12-31",
        } as any);

        const user = await getCurrentUser();

        expect(user).toBeNull();
      });
    });

    describe("Data integrity", () => {
      it("should preserve Date objects", async () => {
        const createdDate = new Date("2024-01-01T10:00:00.000Z");
        const updatedDate = new Date("2024-01-15T15:30:00.000Z");

        mockAuth.mockResolvedValue({
          user: {
            email: "test@example.com",
          },
          expires: "2024-12-31",
        } as any);

        mockPrisma.user.findUnique.mockResolvedValue({
          id: "user-123",
          email: "test@example.com",
          name: "Test User",
          createdAt: createdDate,
          updatedAt: updatedDate,
        });

        const user = await getCurrentUser();

        expect(user?.createdAt).toEqual(createdDate);
        expect(user?.updatedAt).toEqual(updatedDate);
        expect(user?.createdAt).toBeInstanceOf(Date);
        expect(user?.updatedAt).toBeInstanceOf(Date);
      });

      it("should return exact user data from database", async () => {
        const mockSession = {
          user: {
            email: "test@example.com",
          },
          expires: "2024-12-31",
        };

        const mockUser = {
          id: "abc-123-def-456",
          email: "exact@example.com",
          name: "Exact Name",
          createdAt: new Date("2023-06-15"),
          updatedAt: new Date("2023-12-20"),
        };

        mockAuth.mockResolvedValue(mockSession as any);
        mockPrisma.user.findUnique.mockResolvedValue(mockUser);

        const user = await getCurrentUser();

        expect(user?.id).toBe("abc-123-def-456");
        expect(user?.email).toBe("exact@example.com");
        expect(user?.name).toBe("Exact Name");
      });
    });

    describe("Type safety", () => {
      it("should return SafeUser type without password", async () => {
        mockAuth.mockResolvedValue({
          user: {
            email: "test@example.com",
          },
          expires: "2024-12-31",
        } as any);

        mockPrisma.user.findUnique.mockResolvedValue({
          id: "user-123",
          email: "test@example.com",
          name: "Test User",
          createdAt: new Date(),
          updatedAt: new Date(),
        });

        const user = await getCurrentUser();

        if (user) {
          // TypeScript should recognize these fields
          expect(user.id).toBeDefined();
          expect(user.email).toBeDefined();
          expect(user.createdAt).toBeDefined();
          expect(user.updatedAt).toBeDefined();

          // Password should not exist
          expect("password" in user).toBe(false);
        }
      });

      it("should handle null return type", async () => {
        mockAuth.mockResolvedValue(null);

        const user = await getCurrentUser();

        expect(user).toBeNull();
      });
    });

    describe("Edge cases", () => {
      it("should handle empty string email", async () => {
        mockAuth.mockResolvedValue({
          user: {
            email: "",
          },
          expires: "2024-12-31",
        } as any);

        const user = await getCurrentUser();

        expect(user).toBeNull();
      });

      it("should handle very long email addresses", async () => {
        const longEmail = "a".repeat(100) + "@example.com";

        mockAuth.mockResolvedValue({
          user: {
            email: longEmail,
          },
          expires: "2024-12-31",
        } as any);

        mockPrisma.user.findUnique.mockResolvedValue({
          id: "user-123",
          email: longEmail,
          name: "Test",
          createdAt: new Date(),
          updatedAt: new Date(),
        });

        const user = await getCurrentUser();

        expect(user?.email).toBe(longEmail);
      });

      it("should handle special characters in email", async () => {
        const specialEmail = "test+tag@example.co.uk";

        mockAuth.mockResolvedValue({
          user: {
            email: specialEmail,
          },
          expires: "2024-12-31",
        } as any);

        mockPrisma.user.findUnique.mockResolvedValue({
          id: "user-123",
          email: specialEmail,
          name: "Test",
          createdAt: new Date(),
          updatedAt: new Date(),
        });

        const user = await getCurrentUser();

        expect(user?.email).toBe(specialEmail);
      });
    });

    describe("Performance and caching", () => {
      it("should call auth only once per invocation", async () => {
        mockAuth.mockResolvedValue({
          user: {
            email: "test@example.com",
          },
          expires: "2024-12-31",
        } as any);

        mockPrisma.user.findUnique.mockResolvedValue({
          id: "user-123",
          email: "test@example.com",
          name: "Test",
          createdAt: new Date(),
          updatedAt: new Date(),
        });

        await getCurrentUser();

        expect(mockAuth).toHaveBeenCalledTimes(1);
      });

      it("should call prisma findUnique only once when user exists", async () => {
        mockAuth.mockResolvedValue({
          user: {
            email: "test@example.com",
          },
          expires: "2024-12-31",
        } as any);

        mockPrisma.user.findUnique.mockResolvedValue({
          id: "user-123",
          email: "test@example.com",
          name: "Test",
          createdAt: new Date(),
          updatedAt: new Date(),
        });

        await getCurrentUser();

        expect(mockPrisma.user.findUnique).toHaveBeenCalledTimes(1);
      });
    });
  });
});
