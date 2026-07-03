import { useLocation } from "react-router-dom"

/**
 * Reads the A/B variant from the URL query string (?variant=b).
 * Returns "b" for the alternate landing experience, "a" (default) otherwise.
 * Extend the union below to add more variants.
 */
export type LandingVariant = "a" | "b"

export function useVariant(): LandingVariant {
  const { search } = useLocation()
  const value = new URLSearchParams(search).get("variant")?.toLowerCase()
  return value === "b" ? "b" : "a"
}
