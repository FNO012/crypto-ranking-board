import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import SignUpPage from "@/app/(auth)/signup/page";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";

// Mock next-auth
jest.mock("next-auth/react", () => ({
  signIn: jest.fn(),
}));

// Mock next/navigation
jest.mock("next/navigation", () => ({
  useRouter: jest.fn(),
}));

// Mock useToast
jest.mock("@/hooks/use-toast", () => ({
  useToast: () => ({
    toast: jest.fn(),
  }),
}));

// Mock fetch globally
global.fetch = jest.fn();

const mockSignIn = signIn as jest.MockedFunction<typeof signIn>;
const mockUseRouter = useRouter as jest.MockedFunction<typeof useRouter>;
const mockFetch = global.fetch as jest.MockedFunction<typeof fetch>;

describe("SignUpPage", () => {
  const mockPush = jest.fn();
  const mockRefresh = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    mockUseRouter.mockReturnValue({
      push: mockPush,
      refresh: mockRefresh,
      back: jest.fn(),
      forward: jest.fn(),
      prefetch: jest.fn(),
      replace: jest.fn(),
    } as any);
  });

  describe("Page Rendering", () => {
    it("should render signup page with title", () => {
      render(<SignUpPage />);

      expect(screen.getByText("회원가입")).toBeInTheDocument();
      expect(
        screen.getByText(/새 계정을 만들어 암호화폐 랭킹 보드를 이용하세요/)
      ).toBeInTheDocument();
    });

    it("should render all form fields", () => {
      render(<SignUpPage />);

      expect(screen.getByPlaceholderText("홍길동")).toBeInTheDocument();
      expect(screen.getByPlaceholderText("example@email.com")).toBeInTheDocument();
      expect(screen.getAllByPlaceholderText("••••••••")).toHaveLength(2);
    });

    it("should render name field as optional", () => {
      render(<SignUpPage />);

      expect(screen.getByText("이름 (선택)")).toBeInTheDocument();
    });

    it("should render submit button", () => {
      render(<SignUpPage />);

      const submitButton = screen.getByRole("button", { name: /회원가입/i });
      expect(submitButton).toBeInTheDocument();
      expect(submitButton).toHaveAttribute("type", "submit");
    });

    it("should render login link", () => {
      render(<SignUpPage />);

      const loginLink = screen.getByRole("link", { name: /로그인/i });
      expect(loginLink).toBeInTheDocument();
      expect(loginLink).toHaveAttribute("href", "/login");
    });

    it("should render all field labels", () => {
      render(<SignUpPage />);

      expect(screen.getByText("이름 (선택)")).toBeInTheDocument();
      expect(screen.getByText("이메일")).toBeInTheDocument();
      expect(screen.getByText("비밀번호")).toBeInTheDocument();
      expect(screen.getByText("비밀번호 확인")).toBeInTheDocument();
    });
  });

  describe("Form Validation - Email", () => {
    it("should show error for invalid email format", async () => {
      const user = userEvent.setup();
      render(<SignUpPage />);

      const emailInput = screen.getByPlaceholderText("example@email.com");
      const submitButton = screen.getByRole("button", { name: /회원가입/i });

      await user.type(emailInput, "invalid-email");
      await user.click(submitButton);

      await waitFor(() => {
        expect(
          screen.getByText("유효한 이메일 주소를 입력해주세요.")
        ).toBeInTheDocument();
      });
    });
  });

  describe("Form Validation - Password", () => {
    it("should show error for password less than 8 characters", async () => {
      const user = userEvent.setup();
      render(<SignUpPage />);

      const emailInput = screen.getByPlaceholderText("example@email.com");
      const passwordInputs = screen.getAllByPlaceholderText("••••••••");
      const submitButton = screen.getByRole("button", { name: /회원가입/i });

      await user.type(emailInput, "test@example.com");
      await user.type(passwordInputs[0], "Pass1");
      await user.type(passwordInputs[1], "Pass1");
      await user.click(submitButton);

      await waitFor(() => {
        expect(
          screen.getByText("비밀번호는 최소 8자 이상이어야 합니다.")
        ).toBeInTheDocument();
      });
    });

    it("should show error for password without uppercase letter", async () => {
      const user = userEvent.setup();
      render(<SignUpPage />);

      const emailInput = screen.getByPlaceholderText("example@email.com");
      const passwordInputs = screen.getAllByPlaceholderText("••••••••");
      const submitButton = screen.getByRole("button", { name: /회원가입/i });

      await user.type(emailInput, "test@example.com");
      await user.type(passwordInputs[0], "password123");
      await user.type(passwordInputs[1], "password123");
      await user.click(submitButton);

      await waitFor(() => {
        expect(
          screen.getByText("비밀번호는 영문 대소문자와 숫자를 포함해야 합니다.")
        ).toBeInTheDocument();
      });
    });

    it("should show error for password without lowercase letter", async () => {
      const user = userEvent.setup();
      render(<SignUpPage />);

      const emailInput = screen.getByPlaceholderText("example@email.com");
      const passwordInputs = screen.getAllByPlaceholderText("••••••••");
      const submitButton = screen.getByRole("button", { name: /회원가입/i });

      await user.type(emailInput, "test@example.com");
      await user.type(passwordInputs[0], "PASSWORD123");
      await user.type(passwordInputs[1], "PASSWORD123");
      await user.click(submitButton);

      await waitFor(() => {
        expect(
          screen.getByText("비밀번호는 영문 대소문자와 숫자를 포함해야 합니다.")
        ).toBeInTheDocument();
      });
    });

    it("should show error for password without number", async () => {
      const user = userEvent.setup();
      render(<SignUpPage />);

      const emailInput = screen.getByPlaceholderText("example@email.com");
      const passwordInputs = screen.getAllByPlaceholderText("••••••••");
      const submitButton = screen.getByRole("button", { name: /회원가입/i });

      await user.type(emailInput, "test@example.com");
      await user.type(passwordInputs[0], "PasswordOnly");
      await user.type(passwordInputs[1], "PasswordOnly");
      await user.click(submitButton);

      await waitFor(() => {
        expect(
          screen.getByText("비밀번호는 영문 대소문자와 숫자를 포함해야 합니다.")
        ).toBeInTheDocument();
      });
    });

    it("should show error when passwords do not match", async () => {
      const user = userEvent.setup();
      render(<SignUpPage />);

      const emailInput = screen.getByPlaceholderText("example@email.com");
      const passwordInputs = screen.getAllByPlaceholderText("••••••••");
      const submitButton = screen.getByRole("button", { name: /회원가입/i });

      await user.type(emailInput, "test@example.com");
      await user.type(passwordInputs[0], "Password123");
      await user.type(passwordInputs[1], "Password456");
      await user.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText("비밀번호가 일치하지 않습니다.")).toBeInTheDocument();
      });
    });
  });

  describe("Form Submission - Success", () => {
    it("should submit form with valid data", async () => {
      const user = userEvent.setup();
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          message: "회원가입이 완료되었습니다.",
          user: {
            id: "user-123",
            email: "test@example.com",
            name: "홍길동",
          },
        }),
      } as Response);
      mockSignIn.mockResolvedValue({ error: null, ok: true } as any);

      render(<SignUpPage />);

      const nameInput = screen.getByPlaceholderText("홍길동");
      const emailInput = screen.getByPlaceholderText("example@email.com");
      const passwordInputs = screen.getAllByPlaceholderText("••••••••");
      const submitButton = screen.getByRole("button", { name: /회원가입/i });

      await user.type(nameInput, "홍길동");
      await user.type(emailInput, "test@example.com");
      await user.type(passwordInputs[0], "Password123");
      await user.type(passwordInputs[1], "Password123");
      await user.click(submitButton);

      await waitFor(() => {
        expect(mockFetch).toHaveBeenCalledWith("/api/auth/signup", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: "홍길동",
            email: "test@example.com",
            password: "Password123",
          }),
        });
      });
    });

    it("should auto-login after successful signup", async () => {
      const user = userEvent.setup();
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          message: "회원가입이 완료되었습니다.",
          user: { id: "user-123", email: "test@example.com" },
        }),
      } as Response);
      mockSignIn.mockResolvedValue({ error: null, ok: true } as any);

      render(<SignUpPage />);

      const emailInput = screen.getByPlaceholderText("example@email.com");
      const passwordInputs = screen.getAllByPlaceholderText("••••••••");
      const submitButton = screen.getByRole("button", { name: /회원가입/i });

      await user.type(emailInput, "test@example.com");
      await user.type(passwordInputs[0], "Password123");
      await user.type(passwordInputs[1], "Password123");
      await user.click(submitButton);

      await waitFor(() => {
        expect(mockSignIn).toHaveBeenCalledWith("credentials", {
          email: "test@example.com",
          password: "Password123",
          redirect: false,
        });
      });
    });

    it("should redirect to dashboard after successful signup and login", async () => {
      const user = userEvent.setup();
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          message: "회원가입이 완료되었습니다.",
          user: { id: "user-123", email: "test@example.com" },
        }),
      } as Response);
      mockSignIn.mockResolvedValue({ error: null, ok: true } as any);

      render(<SignUpPage />);

      const emailInput = screen.getByPlaceholderText("example@email.com");
      const passwordInputs = screen.getAllByPlaceholderText("••••••••");
      const submitButton = screen.getByRole("button", { name: /회원가입/i });

      await user.type(emailInput, "test@example.com");
      await user.type(passwordInputs[0], "Password123");
      await user.type(passwordInputs[1], "Password123");
      await user.click(submitButton);

      await waitFor(() => {
        expect(mockPush).toHaveBeenCalledWith("/dashboard");
        expect(mockRefresh).toHaveBeenCalled();
      });
    });

    it("should work without optional name field", async () => {
      const user = userEvent.setup();
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          message: "회원가입이 완료되었습니다.",
          user: { id: "user-123", email: "test@example.com" },
        }),
      } as Response);
      mockSignIn.mockResolvedValue({ error: null, ok: true } as any);

      render(<SignUpPage />);

      const emailInput = screen.getByPlaceholderText("example@email.com");
      const passwordInputs = screen.getAllByPlaceholderText("••••••••");
      const submitButton = screen.getByRole("button", { name: /회원가입/i });

      await user.type(emailInput, "test@example.com");
      await user.type(passwordInputs[0], "Password123");
      await user.type(passwordInputs[1], "Password123");
      await user.click(submitButton);

      await waitFor(() => {
        expect(mockFetch).toHaveBeenCalledWith(
          "/api/auth/signup",
          expect.objectContaining({
            body: JSON.stringify({
              name: "",
              email: "test@example.com",
              password: "Password123",
            }),
          })
        );
      });
    });
  });

  describe("Form Submission - Error Handling", () => {
    it("should handle signup API error", async () => {
      const user = userEvent.setup();
      mockFetch.mockResolvedValueOnce({
        ok: false,
        json: async () => ({
          error: "이미 등록된 이메일입니다.",
        }),
      } as Response);

      render(<SignUpPage />);

      const emailInput = screen.getByPlaceholderText("example@email.com");
      const passwordInputs = screen.getAllByPlaceholderText("••••••••");
      const submitButton = screen.getByRole("button", { name: /회원가입/i });

      await user.type(emailInput, "existing@example.com");
      await user.type(passwordInputs[0], "Password123");
      await user.type(passwordInputs[1], "Password123");
      await user.click(submitButton);

      await waitFor(() => {
        expect(mockSignIn).not.toHaveBeenCalled();
      });
    });

    it("should redirect to login if auto-login fails", async () => {
      const user = userEvent.setup();
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          message: "회원가입이 완료되었습니다.",
          user: { id: "user-123", email: "test@example.com" },
        }),
      } as Response);
      mockSignIn.mockResolvedValue({ error: "Login failed", ok: false } as any);

      render(<SignUpPage />);

      const emailInput = screen.getByPlaceholderText("example@email.com");
      const passwordInputs = screen.getAllByPlaceholderText("••••••••");
      const submitButton = screen.getByRole("button", { name: /회원가입/i });

      await user.type(emailInput, "test@example.com");
      await user.type(passwordInputs[0], "Password123");
      await user.type(passwordInputs[1], "Password123");
      await user.click(submitButton);

      await waitFor(() => {
        expect(mockPush).toHaveBeenCalledWith("/login");
      });
    });

    it("should handle network errors gracefully", async () => {
      const user = userEvent.setup();
      mockFetch.mockRejectedValueOnce(new Error("Network error"));

      render(<SignUpPage />);

      const emailInput = screen.getByPlaceholderText("example@email.com");
      const passwordInputs = screen.getAllByPlaceholderText("••••••••");
      const submitButton = screen.getByRole("button", { name: /회원가입/i });

      await user.type(emailInput, "test@example.com");
      await user.type(passwordInputs[0], "Password123");
      await user.type(passwordInputs[1], "Password123");
      await user.click(submitButton);

      await waitFor(() => {
        expect(mockFetch).toHaveBeenCalled();
      });

      // Should not crash
      expect(mockPush).not.toHaveBeenCalled();
    });
  });

  describe("Loading States", () => {
    it("should show loading state during submission", async () => {
      const user = userEvent.setup();
      let resolveFetch: (value: any) => void;
      const fetchPromise = new Promise((resolve) => {
        resolveFetch = resolve;
      });
      mockFetch.mockReturnValue(fetchPromise as any);

      render(<SignUpPage />);

      const emailInput = screen.getByPlaceholderText("example@email.com");
      const passwordInputs = screen.getAllByPlaceholderText("••••••••");
      const submitButton = screen.getByRole("button", { name: /회원가입/i });

      await user.type(emailInput, "test@example.com");
      await user.type(passwordInputs[0], "Password123");
      await user.type(passwordInputs[1], "Password123");
      await user.click(submitButton);

      await waitFor(() => {
        expect(screen.getByRole("button", { name: /처리 중.../i })).toBeInTheDocument();
        expect(screen.getByRole("button", { name: /처리 중.../i })).toBeDisabled();
      });

      resolveFetch!({
        ok: true,
        json: async () => ({ message: "Success", user: {} }),
      });

      await waitFor(() => {
        expect(screen.queryByRole("button", { name: /처리 중.../i })).not.toBeInTheDocument();
      });
    });

    it("should disable inputs during submission", async () => {
      const user = userEvent.setup();
      let resolveFetch: (value: any) => void;
      const fetchPromise = new Promise((resolve) => {
        resolveFetch = resolve;
      });
      mockFetch.mockReturnValue(fetchPromise as any);

      render(<SignUpPage />);

      const nameInput = screen.getByPlaceholderText("홍길동");
      const emailInput = screen.getByPlaceholderText("example@email.com");
      const passwordInputs = screen.getAllByPlaceholderText("••••••••");
      const submitButton = screen.getByRole("button", { name: /회원가입/i });

      await user.type(emailInput, "test@example.com");
      await user.type(passwordInputs[0], "Password123");
      await user.type(passwordInputs[1], "Password123");
      await user.click(submitButton);

      await waitFor(() => {
        expect(nameInput).toBeDisabled();
        expect(emailInput).toBeDisabled();
        expect(passwordInputs[0]).toBeDisabled();
        expect(passwordInputs[1]).toBeDisabled();
      });

      resolveFetch!({
        ok: true,
        json: async () => ({ message: "Success", user: {} }),
      });
    });
  });

  describe("Accessibility", () => {
    it("should have proper form structure", () => {
      render(<SignUpPage />);

      const emailInput = screen.getByPlaceholderText("example@email.com");
      expect(emailInput.closest("form")).toBeInTheDocument();
    });

    it("should have proper input types", () => {
      render(<SignUpPage />);

      const emailInput = screen.getByPlaceholderText("example@email.com");
      const passwordInputs = screen.getAllByPlaceholderText("••••••••");

      expect(emailInput).toHaveAttribute("type", "email");
      expect(passwordInputs[0]).toHaveAttribute("type", "password");
      expect(passwordInputs[1]).toHaveAttribute("type", "password");
    });

    it("should be keyboard navigable", async () => {
      const user = userEvent.setup();
      render(<SignUpPage />);

      await user.tab();
      expect(screen.getByPlaceholderText("홍길동")).toHaveFocus();

      await user.tab();
      expect(screen.getByPlaceholderText("example@email.com")).toHaveFocus();

      await user.tab();
      const passwordInputs = screen.getAllByPlaceholderText("••••••••");
      expect(passwordInputs[0]).toHaveFocus();

      await user.tab();
      expect(passwordInputs[1]).toHaveFocus();

      await user.tab();
      expect(screen.getByRole("button", { name: /회원가입/i })).toHaveFocus();
    });
  });

  describe("Navigation", () => {
    it("should allow navigation to login page", () => {
      render(<SignUpPage />);

      const loginLink = screen.getByRole("link", { name: /로그인/i });
      expect(loginLink).toHaveAttribute("href", "/login");
    });
  });
});
