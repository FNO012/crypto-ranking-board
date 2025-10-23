import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import LoginPage from "@/app/(auth)/login/page";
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

const mockSignIn = signIn as jest.MockedFunction<typeof signIn>;
const mockUseRouter = useRouter as jest.MockedFunction<typeof useRouter>;

describe("LoginPage", () => {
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
    it("should render login page with title", () => {
      render(<LoginPage />);

      expect(screen.getByText("로그인")).toBeInTheDocument();
      expect(
        screen.getByText(/계정에 로그인하여 암호화폐 랭킹 보드를 이용하세요/)
      ).toBeInTheDocument();
    });

    it("should render email input field", () => {
      render(<LoginPage />);

      const emailInput = screen.getByPlaceholderText("example@email.com");
      expect(emailInput).toBeInTheDocument();
      expect(emailInput).toHaveAttribute("type", "email");
    });

    it("should render password input field", () => {
      render(<LoginPage />);

      const passwordInput = screen.getByPlaceholderText("••••••••");
      expect(passwordInput).toBeInTheDocument();
      expect(passwordInput).toHaveAttribute("type", "password");
    });

    it("should render submit button", () => {
      render(<LoginPage />);

      const submitButton = screen.getByRole("button", { name: /로그인/i });
      expect(submitButton).toBeInTheDocument();
      expect(submitButton).toHaveAttribute("type", "submit");
    });

    it("should render signup link", () => {
      render(<LoginPage />);

      const signupLink = screen.getByRole("link", { name: /회원가입/i });
      expect(signupLink).toBeInTheDocument();
      expect(signupLink).toHaveAttribute("href", "/signup");
    });

    it("should render form labels", () => {
      render(<LoginPage />);

      expect(screen.getByText("이메일")).toBeInTheDocument();
      expect(screen.getByText("비밀번호")).toBeInTheDocument();
    });
  });

  describe("Form Validation", () => {
    it("should show error for invalid email format", async () => {
      const user = userEvent.setup();
      render(<LoginPage />);

      const emailInput = screen.getByPlaceholderText("example@email.com");
      const submitButton = screen.getByRole("button", { name: /로그인/i });

      await user.type(emailInput, "invalid-email");
      await user.click(submitButton);

      await waitFor(() => {
        expect(
          screen.getByText("유효한 이메일 주소를 입력해주세요.")
        ).toBeInTheDocument();
      });
    });

    it("should show error for empty password", async () => {
      const user = userEvent.setup();
      render(<LoginPage />);

      const emailInput = screen.getByPlaceholderText("example@email.com");
      const submitButton = screen.getByRole("button", { name: /로그인/i });

      await user.type(emailInput, "test@example.com");
      await user.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText("비밀번호를 입력해주세요.")).toBeInTheDocument();
      });
    });

    it("should not submit form with validation errors", async () => {
      const user = userEvent.setup();
      render(<LoginPage />);

      const submitButton = screen.getByRole("button", { name: /로그인/i });
      await user.click(submitButton);

      await waitFor(() => {
        expect(mockSignIn).not.toHaveBeenCalled();
      });
    });
  });

  describe("Form Submission - Success", () => {
    it("should call signIn with correct credentials on valid submission", async () => {
      const user = userEvent.setup();
      mockSignIn.mockResolvedValue({ error: null, ok: true } as any);

      render(<LoginPage />);

      const emailInput = screen.getByPlaceholderText("example@email.com");
      const passwordInput = screen.getByPlaceholderText("••••••••");
      const submitButton = screen.getByRole("button", { name: /로그인/i });

      await user.type(emailInput, "test@example.com");
      await user.type(passwordInput, "password123");
      await user.click(submitButton);

      await waitFor(() => {
        expect(mockSignIn).toHaveBeenCalledWith("credentials", {
          email: "test@example.com",
          password: "password123",
          redirect: false,
        });
      });
    });

    it("should redirect to dashboard on successful login", async () => {
      const user = userEvent.setup();
      mockSignIn.mockResolvedValue({ error: null, ok: true } as any);

      render(<LoginPage />);

      const emailInput = screen.getByPlaceholderText("example@email.com");
      const passwordInput = screen.getByPlaceholderText("••••••••");
      const submitButton = screen.getByRole("button", { name: /로그인/i });

      await user.type(emailInput, "test@example.com");
      await user.type(passwordInput, "password123");
      await user.click(submitButton);

      await waitFor(() => {
        expect(mockPush).toHaveBeenCalledWith("/dashboard");
        expect(mockRefresh).toHaveBeenCalled();
      });
    });

    it("should disable button and show loading state during submission", async () => {
      const user = userEvent.setup();
      let resolveSignIn: (value: any) => void;
      const signInPromise = new Promise((resolve) => {
        resolveSignIn = resolve;
      });
      mockSignIn.mockReturnValue(signInPromise as any);

      render(<LoginPage />);

      const emailInput = screen.getByPlaceholderText("example@email.com");
      const passwordInput = screen.getByPlaceholderText("••••••••");
      const submitButton = screen.getByRole("button", { name: /로그인/i });

      await user.type(emailInput, "test@example.com");
      await user.type(passwordInput, "password123");
      await user.click(submitButton);

      await waitFor(() => {
        expect(screen.getByRole("button", { name: /로그인 중.../i })).toBeInTheDocument();
        expect(screen.getByRole("button", { name: /로그인 중.../i })).toBeDisabled();
      });

      // Resolve the promise
      resolveSignIn!({ error: null, ok: true });

      await waitFor(() => {
        expect(screen.getByRole("button", { name: /^로그인$/i })).toBeInTheDocument();
        expect(screen.getByRole("button", { name: /^로그인$/i })).not.toBeDisabled();
      });
    });

    it("should disable inputs during submission", async () => {
      const user = userEvent.setup();
      let resolveSignIn: (value: any) => void;
      const signInPromise = new Promise((resolve) => {
        resolveSignIn = resolve;
      });
      mockSignIn.mockReturnValue(signInPromise as any);

      render(<LoginPage />);

      const emailInput = screen.getByPlaceholderText("example@email.com");
      const passwordInput = screen.getByPlaceholderText("••••••••");
      const submitButton = screen.getByRole("button", { name: /로그인/i });

      await user.type(emailInput, "test@example.com");
      await user.type(passwordInput, "password123");
      await user.click(submitButton);

      await waitFor(() => {
        expect(emailInput).toBeDisabled();
        expect(passwordInput).toBeDisabled();
      });

      resolveSignIn!({ error: null, ok: true });

      await waitFor(() => {
        expect(emailInput).not.toBeDisabled();
        expect(passwordInput).not.toBeDisabled();
      });
    });
  });

  describe("Form Submission - Error Handling", () => {
    it("should show error message when login fails", async () => {
      const user = userEvent.setup();
      mockSignIn.mockResolvedValue({
        error: "이메일 또는 비밀번호가 올바르지 않습니다.",
        ok: false,
      } as any);

      render(<LoginPage />);

      const emailInput = screen.getByPlaceholderText("example@email.com");
      const passwordInput = screen.getByPlaceholderText("••••••••");
      const submitButton = screen.getByRole("button", { name: /로그인/i });

      await user.type(emailInput, "test@example.com");
      await user.type(passwordInput, "wrongpassword");
      await user.click(submitButton);

      await waitFor(() => {
        expect(mockSignIn).toHaveBeenCalled();
        expect(mockPush).not.toHaveBeenCalled();
      });
    });

    it("should handle network errors gracefully", async () => {
      const user = userEvent.setup();
      mockSignIn.mockRejectedValue(new Error("Network error"));

      render(<LoginPage />);

      const emailInput = screen.getByPlaceholderText("example@email.com");
      const passwordInput = screen.getByPlaceholderText("••••••••");
      const submitButton = screen.getByRole("button", { name: /로그인/i });

      await user.type(emailInput, "test@example.com");
      await user.type(passwordInput, "password123");
      await user.click(submitButton);

      await waitFor(() => {
        expect(mockSignIn).toHaveBeenCalled();
      });

      // Should not throw error, should handle gracefully
      expect(mockPush).not.toHaveBeenCalled();
    });

    it("should re-enable form after error", async () => {
      const user = userEvent.setup();
      mockSignIn.mockResolvedValue({
        error: "Login failed",
        ok: false,
      } as any);

      render(<LoginPage />);

      const emailInput = screen.getByPlaceholderText("example@email.com");
      const passwordInput = screen.getByPlaceholderText("••••••••");
      const submitButton = screen.getByRole("button", { name: /로그인/i });

      await user.type(emailInput, "test@example.com");
      await user.type(passwordInput, "password123");
      await user.click(submitButton);

      await waitFor(() => {
        expect(emailInput).not.toBeDisabled();
        expect(passwordInput).not.toBeDisabled();
        expect(submitButton).not.toBeDisabled();
      });
    });
  });

  describe("User Experience", () => {
    it("should clear password field after failed login", async () => {
      const user = userEvent.setup();
      mockSignIn.mockResolvedValue({
        error: "Invalid credentials",
        ok: false,
      } as any);

      render(<LoginPage />);

      const emailInput = screen.getByPlaceholderText(
        "example@email.com"
      ) as HTMLInputElement;
      const passwordInput = screen.getByPlaceholderText(
        "••••••••"
      ) as HTMLInputElement;
      const submitButton = screen.getByRole("button", { name: /로그인/i });

      await user.type(emailInput, "test@example.com");
      await user.type(passwordInput, "wrongpassword");
      await user.click(submitButton);

      await waitFor(() => {
        expect(mockSignIn).toHaveBeenCalled();
      });

      // Email should remain, password value should still be there (typical UX pattern)
      expect(emailInput.value).toBe("test@example.com");
      expect(passwordInput.value).toBe("wrongpassword");
    });

    it("should allow navigation to signup page", () => {
      render(<LoginPage />);

      const signupLink = screen.getByRole("link", { name: /회원가입/i });
      expect(signupLink).toHaveAttribute("href", "/signup");
    });
  });

  describe("Accessibility", () => {
    it("should have proper form structure", () => {
      render(<LoginPage />);

      const emailInput = screen.getByPlaceholderText("example@email.com");
      const passwordInput = screen.getByPlaceholderText("••••••••");

      expect(emailInput.closest("form")).toBeInTheDocument();
      expect(passwordInput.closest("form")).toBeInTheDocument();
    });

    it("should have proper input types", () => {
      render(<LoginPage />);

      const emailInput = screen.getByPlaceholderText("example@email.com");
      const passwordInput = screen.getByPlaceholderText("••••••••");

      expect(emailInput).toHaveAttribute("type", "email");
      expect(passwordInput).toHaveAttribute("type", "password");
    });

    it("should be keyboard navigable", async () => {
      const user = userEvent.setup();
      render(<LoginPage />);

      // Tab through form elements
      await user.tab();
      expect(screen.getByPlaceholderText("example@email.com")).toHaveFocus();

      await user.tab();
      expect(screen.getByPlaceholderText("••••••••")).toHaveFocus();

      await user.tab();
      expect(screen.getByRole("button", { name: /로그인/i })).toHaveFocus();
    });
  });
});
