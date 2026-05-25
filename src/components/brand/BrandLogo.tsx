"use client";

import Image from "next/image";
import Link from "next/link";

import { cn } from "@/lib/cn";
import {
  BRAND_IMAGE_SIZES,
  BRAND_INTRINSIC,
  BRAND_LOGO_FILES,
  type BrandWordmarkPlacement,
  brandIconStyle,
  brandWordmarkStyle,
} from "@/lib/brand-logo";

/** Subtle tuning on dark backgrounds; PNGs should already be transparent. */
const imgTone = "bg-transparent dark:brightness-[1.02] dark:contrast-[1.04]";

type BrandLogoLinkProps = {
  variant?: "full" | "icon";
  /**
   * Where the logo sits — drives exact px sizing from `src/lib/brand-logo.ts`.
   * Defaults: full → `nav`, icon → `sidebar` (not used for icon).
   */
  wordmarkPlacement?: BrandWordmarkPlacement;
  className?: string;
  /** Optional extra classes on the img (escape hatch; prefer updating brand-logo.ts). */
  imgClassName?: string;
  priority?: boolean;
};

export function BrandLogoLink({
  variant = "full",
  wordmarkPlacement = "nav",
  className,
  imgClassName,
  priority = false,
}: BrandLogoLinkProps) {
  const placement = variant === "icon" ? null : wordmarkPlacement;

  return (
    <Link
      href="/"
      className={cn(
        "inline-flex shrink-0 items-center bg-transparent [-webkit-tap-highlight-color:transparent]",
        className,
      )}
      aria-label="Elearning home"
    >
      {variant === "icon" ? (
        <Image
          src={BRAND_LOGO_FILES.icon}
          alt=""
          width={BRAND_INTRINSIC.icon.width}
          height={BRAND_INTRINSIC.icon.height}
          sizes={BRAND_IMAGE_SIZES.iconSidebar}
          className={cn(imgTone, imgClassName)}
          style={brandIconStyle()}
          priority={priority}
        />
      ) : (
        <Image
          src={BRAND_LOGO_FILES.full}
          alt="Elearning"
          width={BRAND_INTRINSIC.full.width}
          height={BRAND_INTRINSIC.full.height}
          sizes={
            placement === "auth"
              ? BRAND_IMAGE_SIZES.wordmarkAuth
              : placement === "footer"
                ? BRAND_IMAGE_SIZES.wordmarkFooter
                : BRAND_IMAGE_SIZES.wordmarkNav
          }
          className={cn(imgTone, imgClassName)}
          style={brandWordmarkStyle(placement ?? "nav")}
          priority={priority}
        />
      )}
    </Link>
  );
}

type BrandLogoMarkProps = {
  placement?: BrandWordmarkPlacement;
  className?: string;
  imgClassName?: string;
};

export function BrandLogoMark({
  placement = "footer",
  className,
  imgClassName,
}: BrandLogoMarkProps) {
  return (
    <div className={cn("inline-flex bg-transparent", className)}>
      <Image
        src={BRAND_LOGO_FILES.full}
        alt="Elearning"
        width={BRAND_INTRINSIC.full.width}
        height={BRAND_INTRINSIC.full.height}
        sizes={BRAND_IMAGE_SIZES.wordmarkFooter}
        className={cn(imgTone, imgClassName)}
        style={brandWordmarkStyle(placement)}
      />
    </div>
  );
}
