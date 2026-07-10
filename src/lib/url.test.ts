import { describe, it, expect } from "vitest";
import { normalizeComplianceUrl, canAddUrl } from "./url";

describe("normalizeComplianceUrl", () => {
  it("prefixes a bare domain with https://", () => {
    expect(normalizeComplianceUrl("example.com")).toBe("https://example.com");
  });

  it("keeps an https:// URL as https:// without doubling the scheme", () => {
    expect(normalizeComplianceUrl("https://example.com")).toBe(
      "https://example.com"
    );
  });

  it("upgrades http:// to https://", () => {
    expect(normalizeComplianceUrl("http://example.com")).toBe(
      "https://example.com"
    );
  });

  it("trims surrounding whitespace before normalizing", () => {
    expect(normalizeComplianceUrl("  example.com  ")).toBe(
      "https://example.com"
    );
  });

  it("preserves paths and query strings", () => {
    expect(normalizeComplianceUrl("example.com/path?q=1")).toBe(
      "https://example.com/path?q=1"
    );
  });

  it("returns an empty string for blank input", () => {
    expect(normalizeComplianceUrl("")).toBe("");
    expect(normalizeComplianceUrl("   ")).toBe("");
  });

  it("tolerates null/undefined without throwing", () => {
    expect(normalizeComplianceUrl(undefined as unknown as string)).toBe("");
  });
});

describe("canAddUrl", () => {
  it("allows a new, non-empty URL", () => {
    expect(canAddUrl("https://a.com", [])).toBe(true);
  });

  it("rejects a blank or whitespace-only URL", () => {
    expect(canAddUrl("", ["https://a.com"])).toBe(false);
    expect(canAddUrl("   ", [])).toBe(false);
  });

  it("rejects a duplicate already in the list", () => {
    expect(canAddUrl("https://a.com", ["https://a.com"])).toBe(false);
  });
});
