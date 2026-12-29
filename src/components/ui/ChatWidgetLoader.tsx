"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";

const ChatWidget = dynamic(() => import("@/components/ui/ChatWidget").then((m) => ({ default: m.ChatWidget })), {
  ssr: false,
});

export function ChatWidgetLoader() {
  if (usePathname() === "/treino") return null;

  return (
    <div className="public-chrome">
      <ChatWidget />
    </div>
  );
}
