"use client";

import dynamic from "next/dynamic";
import { useSyncExternalStore } from "react";

const ChatWidget = dynamic(() => import("@/components/ui/ChatWidget").then((m) => ({ default: m.ChatWidget })), {
  ssr: false,
});

const subscribe = () => () => {};
const isAdminShell = () => Boolean(document.querySelector("[data-admin-shell]"));
const serverSnapshot = () => true;

export function ChatWidgetLoader() {
  const hidden = useSyncExternalStore(subscribe, isAdminShell, serverSnapshot);
  if (hidden) return null;
  return (
    <div className="public-chrome">
      <ChatWidget />
    </div>
  );
}
