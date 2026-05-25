import type { CSSProperties } from "react";

/**
 * Brand logo — intrinsic assets in /public/brand/
 * - elearning-logo.png : 1024×573 (horizontal wordmark + mark)
 * - elearning-icon.png : 512×512 (square mark only)
 *
 * All display sizes are in CSS pixels for consistent layout across surfaces.
 */
export const BRAND_LOGO_FILES = {
  full: "/brand/elearning-logo.png",
  icon: "/brand/elearning-icon.png",
} as const;

/** Source file pixel dimensions (do not change unless assets are replaced). */
export const BRAND_INTRINSIC = {
  full: { width: 1024, height: 573 },
  icon: { width: 512, height: 512 },
} as const;

export type BrandWordmarkPlacement = "nav" | "auth" | "footer";

/** Wordmark: height drives layout; width follows aspect ratio, capped by maxWidthPx. */
export const BRAND_WORDMARK_LAYOUT: Record<
  BrandWordmarkPlacement,
  { heightPx: number; maxWidthPx: number }
> = {
  /** Marketing top bar */
  nav: { heightPx: 40, maxWidthPx: 200 },
  /** Login / register card */
  auth: { heightPx: 48, maxWidthPx: 280 },
  /** Marketing footer */
  footer: { heightPx: 36, maxWidthPx: 220 },
};

/** Square icon (learner + admin sidebars). */
export const BRAND_ICON_LAYOUT = {
  /** Fits h-14 (56px) dashboard rail with padding */
  sidebar: { sizePx: 34 },
} as const;

/** `sizes` hints for next/image — match maxWidthPx / icon size. */
export const BRAND_IMAGE_SIZES = {
  wordmarkNav: `${BRAND_WORDMARK_LAYOUT.nav.maxWidthPx}px`,
  wordmarkAuth: `${BRAND_WORDMARK_LAYOUT.auth.maxWidthPx}px`,
  wordmarkFooter: `${BRAND_WORDMARK_LAYOUT.footer.maxWidthPx}px`,
  iconSidebar: `${BRAND_ICON_LAYOUT.sidebar.sizePx}px`,
} as const;

export function brandWordmarkStyle(placement: BrandWordmarkPlacement): CSSProperties {
  const { heightPx, maxWidthPx } = BRAND_WORDMARK_LAYOUT[placement];
  return {
    height: heightPx,
    width: "auto",
    maxHeight: heightPx,
    maxWidth: maxWidthPx,
    objectFit: "contain",
    objectPosition: placement === "auth" ? "center" : "left center",
  };
}

export function brandIconStyle(): CSSProperties {
  const { sizePx } = BRAND_ICON_LAYOUT.sidebar;
  return {
    width: sizePx,
    height: sizePx,
    objectFit: "contain",
    objectPosition: "center",
  };
}
