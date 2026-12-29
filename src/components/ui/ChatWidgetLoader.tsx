"use client";

import dynamic from "next/dynamic";

const ChatWidget = dynamic(() => import("@/components/ui/ChatWidget").then((m) => ({ default: m.ChatWidget })), {
  ssr: false,
});

export function ChatWidgetLoader() {
  return (
    <div className="public-chrome">
      <ChatWidget />
    </div>
  );
}
