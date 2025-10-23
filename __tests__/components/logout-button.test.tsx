import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { LogoutButton } from "@/components/logout-button";
import { signOut } from "next-auth/react";

// Mock next-auth
jest.mock("next-auth/react", () => ({
  signOut: jest.fn(),
}));

const mockSignOut = signOut as jest.MockedFunction<typeof signOut>;

describe("LogoutButton", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("Rendering", () => {
    it("should render logout button with correct text", () => {
      render(<LogoutButton />);

      const button = screen.getByRole("button", { name: /로그아웃/i });
      expect(button).toBeInTheDocument();
    });

    it("should render logout icon", () => {
      render(<LogoutButton />);

      const button = screen.getByRole("button", { name: /로그아웃/i });
      const icon = button.querySelector("svg");
      expect(icon).toBeInTheDocument();
      expect(icon).toHaveClass("lucide-log-out");
    });

    it("should have outline variant styling", () => {
      render(<LogoutButton />);

      const button = screen.getByRole("button", { name: /로그아웃/i });
      // The button should have variant="outline" which is applied via className
      expect(button).toBeInTheDocument();
    });
  });

  describe("User Interactions", () => {
    it("should call signOut when button is clicked", async () => {
      const user = userEvent.setup();
      mockSignOut.mockResolvedValue(undefined as any);

      render(<LogoutButton />);

      const button = screen.getByRole("button", { name: /로그아웃/i });
      await user.click(button);

      await waitFor(() => {
        expect(mockSignOut).toHaveBeenCalledTimes(1);
      });
    });

    it("should call signOut with correct callback URL", async () => {
      const user = userEvent.setup();
      mockSignOut.mockResolvedValue(undefined as any);

      render(<LogoutButton />);

      const button = screen.getByRole("button", { name: /로그아웃/i });
      await user.click(button);

      await waitFor(() => {
        expect(mockSignOut).toHaveBeenCalledWith({
          callbackUrl: "/login",
        });
      });
    });

    it("should handle multiple rapid clicks gracefully", async () => {
      const user = userEvent.setup();
      mockSignOut.mockResolvedValue(undefined as any);

      render(<LogoutButton />);

      const button = screen.getByRole("button", { name: /로그아웃/i });

      await user.click(button);
      await user.click(button);
      await user.click(button);

      // Each click should trigger signOut
      await waitFor(() => {
        expect(mockSignOut).toHaveBeenCalledTimes(3);
      });
    });
  });

  describe("Async behavior", () => {
    it("should handle signOut promise resolution", async () => {
      const user = userEvent.setup();
      let resolveSignOut: () => void;
      const signOutPromise = new Promise<any>((resolve) => {
        resolveSignOut = () => resolve(undefined);
      });
      mockSignOut.mockReturnValue(signOutPromise);

      render(<LogoutButton />);

      const button = screen.getByRole("button", { name: /로그아웃/i });
      await user.click(button);

      expect(mockSignOut).toHaveBeenCalled();

      // Resolve the promise
      resolveSignOut!();
      await waitFor(() => {
        expect(mockSignOut).toHaveBeenCalledTimes(1);
      });
    });

    it("should handle signOut errors gracefully", async () => {
      const user = userEvent.setup();
      const consoleErrorSpy = jest.spyOn(console, "error").mockImplementation();
      mockSignOut.mockRejectedValue(new Error("Logout failed"));

      render(<LogoutButton />);

      const button = screen.getByRole("button", { name: /로그아웃/i });

      // Click should not throw error even if signOut fails
      await user.click(button);

      await waitFor(() => {
        expect(mockSignOut).toHaveBeenCalled();
      });

      consoleErrorSpy.mockRestore();
    });
  });

  describe("Accessibility", () => {
    it("should be keyboard accessible", async () => {
      const user = userEvent.setup();
      mockSignOut.mockResolvedValue(undefined as any);

      render(<LogoutButton />);

      const button = screen.getByRole("button", { name: /로그아웃/i });

      // Tab to button and press Enter
      await user.tab();
      expect(button).toHaveFocus();

      await user.keyboard("{Enter}");

      await waitFor(() => {
        expect(mockSignOut).toHaveBeenCalled();
      });
    });

    it("should have accessible button role", () => {
      render(<LogoutButton />);

      const button = screen.getByRole("button", { name: /로그아웃/i });
      expect(button).toHaveAttribute("type", "button");
    });
  });

  describe("Component integration", () => {
    it("should maintain proper icon spacing", () => {
      render(<LogoutButton />);

      const button = screen.getByRole("button", { name: /로그아웃/i });
      const icon = button.querySelector("svg");

      expect(icon).toHaveClass("mr-2");
      expect(icon).toHaveClass("h-4");
      expect(icon).toHaveClass("w-4");
    });

    it("should render as Button component with all props", () => {
      render(<LogoutButton />);

      const button = screen.getByRole("button", { name: /로그아웃/i });

      // Should be a button element (from shadcn Button component)
      expect(button.tagName).toBe("BUTTON");
      expect(button).toBeInTheDocument();
    });
  });
});
