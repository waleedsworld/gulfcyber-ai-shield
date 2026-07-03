# Landing Page A/B Variants

The landing page (`/`) supports an A/B experiment toggled by a URL query param,
so marketing can link-test two hero treatments without a rebuild or deploy.

## How to use

| Variant | URL | Hero |
| ------- | --- | ---- |
| **A** (default/control) | `/` or `/?variant=a` | `HeroSection` — centered headline "The Future of AI Cybersecurity", badge row, single "Try Cyber AI" CTA over the photo background. |
| **B** (challenger) | `/?variant=b` | `HeroSectionB` — asymmetric split (copy left / dashboard visual right), headline "Stop Gulf cyber threats before they breach", a compliance checklist, a 99.9% stat badge, and a dual CTA ("Run a free compliance check" + "Explore the API"). |

Any value other than `b` (or no param) falls back to variant A.

## Implementation

- `src/hooks/useVariant.ts` — reads `?variant=` from the URL and returns
  `"a" | "b"`. Add more variants by extending the `LandingVariant` union.
- `src/components/HeroSectionB.tsx` — the challenger hero. Self-contained; it
  does not modify the control (`HeroSection.tsx`).
- `src/pages/Index.tsx` — selects the hero: `variant === "b" ? <HeroSectionB /> : <HeroSection />`.
  Everything below the hero is shared between both variants.

## Verifying locally

```bash
npm install && npm run build
npm run preview        # http://localhost:8080/
# open http://localhost:8080/          -> variant A
# open http://localhost:8080/?variant=b -> variant B
```
