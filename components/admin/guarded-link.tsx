"use client";

import Link, { type LinkProps } from "next/link";
import { forwardRef, type MouseEvent, type ReactNode } from "react";
import { usePathname } from "next/navigation";

import { useNavigationGuard } from "./use-unsaved-changes";

interface GuardedLinkProps extends Omit<LinkProps, "href"> {
  href: string;
  children: ReactNode;
  className?: string;
  onClick?: (event: MouseEvent<HTMLAnchorElement>) => void;
  role?: string;
  "aria-current"?: "page" | "step" | "location" | "date" | "time" | boolean;
}

function isExternalHref(href: string) {
  return (
    href.startsWith("http://") ||
    href.startsWith("https://") ||
    href.startsWith("mailto:") ||
    href.startsWith("tel:") ||
    href.startsWith("//")
  );
}

function isHashHref(href: string) {
  return href.startsWith("#");
}

function normalizePath(href: string) {
  try {
    const url = new URL(href, window.location.origin);

    return `${url.pathname}${url.search}`;
  } catch {
    return href;
  }
}

export const GuardedLink = forwardRef<HTMLAnchorElement, GuardedLinkProps>(
  function GuardedLink({ href, children, onClick, ...props }, ref) {
    const pathname = usePathname();
    const { requestNavigation } = useNavigationGuard();

    function handleClick(event: MouseEvent<HTMLAnchorElement>) {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        onClick?.(event);
        return;
      }

      if (isExternalHref(href) || isHashHref(href)) {
        onClick?.(event);
        return;
      }

      const targetPath = normalizePath(href);

      const currentPath = `${pathname}${window.location.search}`;

      if (targetPath === currentPath) {
        onClick?.(event);
        return;
      }

      event.preventDefault();

      requestNavigation(href);
    }

    return (
      <Link ref={ref} href={href} onClick={handleClick} {...props}>
        {children}
      </Link>
    );
  },
);

GuardedLink.displayName = "GuardedLink";
