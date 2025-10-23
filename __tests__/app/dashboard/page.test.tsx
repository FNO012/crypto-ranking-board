import React from "react";
import { render, screen } from "@testing-library/react";
import DashboardPage from "@/app/dashboard/page";
import { getCurrentUser } from "@/lib/session";
import { redirect } from "next/navigation";

// Mock dependencies
jest.mock("@/lib/session", () => ({
  getCurrentUser: jest.fn(),
}));

jest.mock("next/navigation", () => ({
  redirect: jest.fn(),
}));

// Mock LogoutButton component
jest.mock("@/components/logout-button", () => ({
  LogoutButton: () => <button>로그아웃</button>,
}));

const mockGetCurrentUser = getCurrentUser as jest.MockedFunction<typeof getCurrentUser>;
const mockRedirect = redirect as jest.MockedFunction<typeof redirect>;

describe("DashboardPage", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("Authenticated User - Page Rendering", () => {
    const mockUser = {
      id: "user-123",
      email: "test@example.com",
      name: "홍길동",
      createdAt: new Date("2024-01-01T00:00:00.000Z"),
      updatedAt: new Date("2024-01-15T00:00:00.000Z"),
    };

    it("should render dashboard page for authenticated user", async () => {
      mockGetCurrentUser.mockResolvedValue(mockUser);

      const component = await DashboardPage();
      render(component);

      expect(screen.getByText("대시보드")).toBeInTheDocument();
      expect(mockRedirect).not.toHaveBeenCalled();
    });

    it("should display user information card", async () => {
      mockGetCurrentUser.mockResolvedValue(mockUser);

      const component = await DashboardPage();
      render(component);

      expect(screen.getByText("사용자 정보")).toBeInTheDocument();
      expect(screen.getByText("현재 로그인된 사용자 정보입니다.")).toBeInTheDocument();
    });

    it("should display user name", async () => {
      mockGetCurrentUser.mockResolvedValue(mockUser);

      const component = await DashboardPage();
      render(component);

      expect(screen.getByText("이름:")).toBeInTheDocument();
      expect(screen.getByText("홍길동")).toBeInTheDocument();
    });

    it("should display user email", async () => {
      mockGetCurrentUser.mockResolvedValue(mockUser);

      const component = await DashboardPage();
      render(component);

      expect(screen.getByText("이메일:")).toBeInTheDocument();
      expect(screen.getByText("test@example.com")).toBeInTheDocument();
    });

    it("should display user ID", async () => {
      mockGetCurrentUser.mockResolvedValue(mockUser);

      const component = await DashboardPage();
      render(component);

      expect(screen.getByText("ID:")).toBeInTheDocument();
      expect(screen.getByText("user-123")).toBeInTheDocument();
    });

    it("should display formatted creation date", async () => {
      mockGetCurrentUser.mockResolvedValue(mockUser);

      const component = await DashboardPage();
      render(component);

      expect(screen.getByText("가입일:")).toBeInTheDocument();
      // Korean date format: 2024. 1. 1.
      expect(screen.getByText(/2024\. 1\. 1\./)).toBeInTheDocument();
    });

    it("should handle user without name", async () => {
      mockGetCurrentUser.mockResolvedValue({
        ...mockUser,
        name: null,
      });

      const component = await DashboardPage();
      render(component);

      expect(screen.getByText("이름:")).toBeInTheDocument();
      expect(screen.getByText("설정되지 않음")).toBeInTheDocument();
    });

    it("should render logout button", async () => {
      mockGetCurrentUser.mockResolvedValue(mockUser);

      const component = await DashboardPage();
      render(component);

      expect(screen.getByRole("button", { name: /로그아웃/i })).toBeInTheDocument();
    });
  });

  describe("Authentication Status Card", () => {
    const mockUser = {
      id: "user-123",
      email: "test@example.com",
      name: "홍길동",
      createdAt: new Date("2024-01-01"),
      updatedAt: new Date("2024-01-01"),
    };

    it("should display authentication status card", async () => {
      mockGetCurrentUser.mockResolvedValue(mockUser);

      const component = await DashboardPage();
      render(component);

      expect(screen.getByText("인증 상태")).toBeInTheDocument();
      expect(screen.getByText("현재 인증 상태를 확인할 수 있습니다.")).toBeInTheDocument();
    });

    it("should show logged-in status", async () => {
      mockGetCurrentUser.mockResolvedValue(mockUser);

      const component = await DashboardPage();
      render(component);

      expect(screen.getByText("로그인 상태")).toBeInTheDocument();
    });

    it("should display authentication explanation", async () => {
      mockGetCurrentUser.mockResolvedValue(mockUser);

      const component = await DashboardPage();
      render(component);

      expect(
        screen.getByText(/인증이 성공적으로 완료되었습니다/)
      ).toBeInTheDocument();
      expect(
        screen.getByText(/미들웨어에 의해 보호되고 있으며/)
      ).toBeInTheDocument();
    });

    it("should show green indicator for logged-in status", async () => {
      mockGetCurrentUser.mockResolvedValue(mockUser);

      const component = await DashboardPage();
      render(component);

      const statusIndicator = screen
        .getByText("로그인 상태")
        .previousElementSibling;
      expect(statusIndicator).toHaveClass("bg-green-500");
    });
  });

  describe("Quick Links Section", () => {
    const mockUser = {
      id: "user-123",
      email: "test@example.com",
      name: "홍길동",
      createdAt: new Date("2024-01-01"),
      updatedAt: new Date("2024-01-01"),
    };

    it("should display quick links card", async () => {
      mockGetCurrentUser.mockResolvedValue(mockUser);

      const component = await DashboardPage();
      render(component);

      expect(screen.getByText("빠른 링크")).toBeInTheDocument();
      expect(screen.getByText("주요 페이지로 이동할 수 있습니다.")).toBeInTheDocument();
    });

    it("should render home link", async () => {
      mockGetCurrentUser.mockResolvedValue(mockUser);

      const component = await DashboardPage();
      render(component);

      const homeLink = screen.getByRole("link", { name: /홈으로/i });
      expect(homeLink).toBeInTheDocument();
      expect(homeLink).toHaveAttribute("href", "/");
    });

    it("should render profile settings link", async () => {
      mockGetCurrentUser.mockResolvedValue(mockUser);

      const component = await DashboardPage();
      render(component);

      const profileLink = screen.getByRole("link", { name: /프로필 설정/i });
      expect(profileLink).toBeInTheDocument();
      expect(profileLink).toHaveAttribute("href", "/profile");
    });
  });

  describe("Unauthenticated User - Redirect", () => {
    it("should redirect to login when user is not authenticated", async () => {
      mockGetCurrentUser.mockResolvedValue(null);
      mockRedirect.mockImplementation(() => {
        throw new Error("NEXT_REDIRECT");
      });

      await expect(async () => {
        await DashboardPage();
      }).rejects.toThrow("NEXT_REDIRECT");

      expect(mockRedirect).toHaveBeenCalledWith("/login");
    });

    it("should call getCurrentUser to check authentication", async () => {
      mockGetCurrentUser.mockResolvedValue(null);
      mockRedirect.mockImplementation(() => {
        throw new Error("NEXT_REDIRECT");
      });

      try {
        await DashboardPage();
      } catch (error) {
        // Expected to throw
      }

      expect(mockGetCurrentUser).toHaveBeenCalledTimes(1);
    });
  });

  describe("Layout and Structure", () => {
    const mockUser = {
      id: "user-123",
      email: "test@example.com",
      name: "홍길동",
      createdAt: new Date("2024-01-01"),
      updatedAt: new Date("2024-01-01"),
    };

    it("should render page with container", async () => {
      mockGetCurrentUser.mockResolvedValue(mockUser);

      const component = await DashboardPage();
      render(component);

      const container = screen.getByText("대시보드").closest("div");
      expect(container).toHaveClass("container");
    });

    it("should have header with title and logout button", async () => {
      mockGetCurrentUser.mockResolvedValue(mockUser);

      const component = await DashboardPage();
      render(component);

      const header = screen.getByText("대시보드").closest("div");
      expect(header).toBeInTheDocument();

      const logoutButton = screen.getByRole("button", { name: /로그아웃/i });
      expect(logoutButton).toBeInTheDocument();
    });

    it("should render three card sections", async () => {
      mockGetCurrentUser.mockResolvedValue(mockUser);

      const component = await DashboardPage();
      render(component);

      expect(screen.getByText("사용자 정보")).toBeInTheDocument();
      expect(screen.getByText("인증 상태")).toBeInTheDocument();
      expect(screen.getByText("빠른 링크")).toBeInTheDocument();
    });
  });

  describe("Data Formatting", () => {
    it("should format Korean date correctly", async () => {
      const mockUser = {
        id: "user-123",
        email: "test@example.com",
        name: "Test User",
        createdAt: new Date("2023-12-25T10:30:00.000Z"),
        updatedAt: new Date("2024-01-01T00:00:00.000Z"),
      };

      mockGetCurrentUser.mockResolvedValue(mockUser);

      const component = await DashboardPage();
      render(component);

      // Should format as Korean locale
      expect(screen.getByText(/2023\. 12\. 25\./)).toBeInTheDocument();
    });

    it("should handle different date formats", async () => {
      const mockUser = {
        id: "user-123",
        email: "test@example.com",
        name: "Test User",
        createdAt: new Date("2024-06-15T15:45:30.000Z"),
        updatedAt: new Date("2024-01-01T00:00:00.000Z"),
      };

      mockGetCurrentUser.mockResolvedValue(mockUser);

      const component = await DashboardPage();
      render(component);

      expect(screen.getByText(/2024\. 6\. 15\./)).toBeInTheDocument();
    });
  });

  describe("Edge Cases", () => {
    it("should handle empty string name", async () => {
      mockGetCurrentUser.mockResolvedValue({
        id: "user-123",
        email: "test@example.com",
        name: "",
        createdAt: new Date("2024-01-01"),
        updatedAt: new Date("2024-01-01"),
      });

      const component = await DashboardPage();
      render(component);

      expect(screen.getByText("설정되지 않음")).toBeInTheDocument();
    });

    it("should handle very long email addresses", async () => {
      const longEmail = "verylongemailaddress@verylongdomainname.example.com";
      mockGetCurrentUser.mockResolvedValue({
        id: "user-123",
        email: longEmail,
        name: "Test User",
        createdAt: new Date("2024-01-01"),
        updatedAt: new Date("2024-01-01"),
      });

      const component = await DashboardPage();
      render(component);

      expect(screen.getByText(longEmail)).toBeInTheDocument();
    });

    it("should handle very long user IDs", async () => {
      const longId = "user-123456789-abcdefgh-ijklmnop-qrstuvwx";
      mockGetCurrentUser.mockResolvedValue({
        id: longId,
        email: "test@example.com",
        name: "Test User",
        createdAt: new Date("2024-01-01"),
        updatedAt: new Date("2024-01-01"),
      });

      const component = await DashboardPage();
      render(component);

      expect(screen.getByText(longId)).toBeInTheDocument();
    });
  });

  describe("Component Integration", () => {
    const mockUser = {
      id: "user-123",
      email: "test@example.com",
      name: "홍길동",
      createdAt: new Date("2024-01-01"),
      updatedAt: new Date("2024-01-01"),
    };

    it("should integrate LogoutButton component", async () => {
      mockGetCurrentUser.mockResolvedValue(mockUser);

      const component = await DashboardPage();
      render(component);

      const logoutButton = screen.getByRole("button", { name: /로그아웃/i });
      expect(logoutButton).toBeInTheDocument();
    });

    it("should use Card components from shadcn/ui", async () => {
      mockGetCurrentUser.mockResolvedValue(mockUser);

      const component = await DashboardPage();
      render(component);

      // All three cards should be rendered
      const cards = screen.getAllByRole("heading", { level: 3 });
      expect(cards.length).toBeGreaterThanOrEqual(3);
    });
  });
});
