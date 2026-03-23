"use client";

interface UserMessageProps {
  content: string;
}

export default function UserMessage({ content }: UserMessageProps) {
  return (
    <div className="flex justify-end">
      <div className="max-w-[85%] sm:max-w-[75%] rounded-2xl rounded-tr-sm bg-gradient-to-r from-[#ff3300] to-[#ff6600] px-4 py-3 text-sm sm:text-base text-white font-medium leading-relaxed shadow-[0_0_16px_rgba(255,51,0,0.25)]">
        {content}
      </div>
    </div>
  );
}
