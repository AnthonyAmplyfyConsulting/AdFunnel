"use client";

import { useRef, useEffect } from "react";
import BotMessage from "./BotMessage";
import UserMessage from "./UserMessage";

export type Message = {
  role: "bot" | "user";
  content: string;
  isTyping?: boolean;
};

interface ChatWindowProps {
  messages: Message[];
}

export default function ChatWindow({ messages }: ChatWindowProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-6 sm:py-6 space-y-4 sm:space-y-5 scrollbar-thin">
      {messages.map((msg, i) =>
        msg.role === "bot" ? (
          <BotMessage key={i} content={msg.content} isTyping={msg.isTyping} />
        ) : (
          <UserMessage key={i} content={msg.content} />
        )
      )}
      <div ref={bottomRef} />
    </div>
  );
}
