"use client";

import { useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";

function subscribeHash(onStoreChange: () => void) {
  window.addEventListener("hashchange", onStoreChange);
  window.addEventListener("popstate", onStoreChange);
  return () => {
    window.removeEventListener("hashchange", onStoreChange);
    window.removeEventListener("popstate", onStoreChange);
  };
}

function getHashSnapshot() {
  return window.location.hash;
}

function getHashServerSnapshot() {
  return "";
}

export function useActiveNavLink() {
  const pathname = usePathname();
  const activeHash = useSyncExternalStore(subscribeHash, getHashSnapshot, getHashServerSnapshot);

  function isActive(href: string): boolean {
    const [itemPath, itemHash] = href.split("#");
    if (itemHash) return pathname === itemPath && activeHash === `#${itemHash}`;
    if (href === "/") return pathname === "/" && (!activeHash || activeHash === "#");
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return { isActive };
}
