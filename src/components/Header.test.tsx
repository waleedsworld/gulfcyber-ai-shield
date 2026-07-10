import { describe, it, expect } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Header from "./Header";

function renderHeader() {
  return render(
    <MemoryRouter>
      <Header />
    </MemoryRouter>
  );
}

describe("Header", () => {
  it("renders the brand and primary nav labels", () => {
    renderHeader();
    expect(screen.getAllByText("Cyber AI").length).toBeGreaterThan(0);
    expect(screen.getByText("Features")).toBeInTheDocument();
    expect(screen.getByText("Compliance Check")).toBeInTheDocument();
    expect(screen.getByText("API Test")).toBeInTheDocument();
  });

  it("links the Compliance Check route to /compliance-check", () => {
    renderHeader();
    const link = screen.getByRole("link", { name: "Compliance Check" });
    expect(link).toHaveAttribute("href", "/compliance-check");
  });

  it("exposes at least one 'Try Cyber AI' call to action", () => {
    renderHeader();
    const ctas = screen.getAllByRole("link", { name: "Try Cyber AI" });
    expect(ctas.length).toBeGreaterThan(0);
    expect(ctas[0]).toHaveAttribute("href", "/compliance-check");
  });

  it("provides an accessible mobile menu trigger", () => {
    renderHeader();
    expect(
      screen.getByRole("button", { name: /open menu/i })
    ).toBeInTheDocument();
  });

  it("keeps anchor links pointing at on-page sections", () => {
    renderHeader();
    const nav = screen.getAllByRole("navigation")[0];
    const features = within(nav).getByText("Features");
    expect(features).toHaveAttribute("href", "#features");
  });
});
