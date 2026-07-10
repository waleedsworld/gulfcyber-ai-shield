import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ComplianceCheck from "./ComplianceCheck";

// The toast hook is a side channel; stub it so assertions stay on the flow.
vi.mock("@/hooks/use-toast", () => ({
  useToast: () => ({ toast: vi.fn() }),
}));

describe("ComplianceCheck flow", () => {
  beforeEach(() => {
    vi.spyOn(console, "error").mockImplementation(() => {});
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renders the landing input step", () => {
    render(<ComplianceCheck />);
    expect(
      screen.getByRole("heading", { name: /Check Your Website's Compliance/i })
    ).toBeInTheDocument();
    expect(
      screen.getByPlaceholderText(/example\.com/i)
    ).toBeInTheDocument();
  });

  it("advances from URL entry to region selection", async () => {
    const user = userEvent.setup();
    render(<ComplianceCheck />);

    await user.type(
      screen.getByPlaceholderText(/example\.com/i),
      "example.com"
    );
    await user.click(screen.getByRole("button", { name: /start check/i }));

    // Step 2 (region selection) is now visible.
    expect(
      await screen.findByText(/Select Your Region/i)
    ).toBeInTheDocument();
    expect(screen.getByText("Saudi Arabia")).toBeInTheDocument();
    expect(
      screen.getByText("United Arab Emirates (UAE)")
    ).toBeInTheDocument();
  });

  it("does not advance when the URL field is empty", async () => {
    const user = userEvent.setup();
    render(<ComplianceCheck />);

    await user.click(screen.getByRole("button", { name: /start check/i }));

    // Still on the input step.
    expect(
      screen.getByRole("heading", { name: /Check Your Website's Compliance/i })
    ).toBeInTheDocument();
    expect(screen.queryByText(/Select Your Region/i)).not.toBeInTheDocument();
  });
});
