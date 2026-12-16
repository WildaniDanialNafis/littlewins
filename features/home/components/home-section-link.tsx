"use client";

import type { AnchorHTMLAttributes, MouseEvent } from "react";

interface HomeSectionLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  targetId: string;
}

export function HomeSectionLink({ targetId, onClick, ...props }: HomeSectionLinkProps) {
  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    if (event.defaultPrevented) return;

    const target = document.getElementById(targetId);
    if (!target) return;

    event.preventDefault();
    target.scrollIntoView({ behavior: "smooth", block: "start" });

    const nextUrl = `${window.location.pathname}${window.location.search}#${targetId}`;
    window.history.replaceState(window.history.state, "", nextUrl);
  };

  return <a {...props} href={`#${targetId}`} onClick={handleClick} />;
}
