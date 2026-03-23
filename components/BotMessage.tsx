"use client";

interface BotMessageProps {
  content: string;
  isTyping?: boolean;
}

export default function BotMessage({ content, isTyping }: BotMessageProps) {
  return (
    <div className="flex items-start gap-3 max-w-[85%] sm:max-w-[75%]">
      {/* Avatar */}
      <div className="shrink-0 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-gradient-to-br from-[#ff3300] to-[#ff6600] flex items-center justify-center text-white text-xs font-bold shadow-[0_0_12px_rgba(255,51,0,0.3)]">
        A
      </div>

      {/* Bubble */}
      <div className="rounded-2xl rounded-tl-sm bg-white/[0.07] backdrop-blur-md border border-white/10 px-4 py-3 text-sm sm:text-base text-white/90 leading-relaxed">
        {isTyping ? (
          <div className="flex items-center gap-1.5 h-5">
            <span className="w-2 h-2 rounded-full bg-white/40 animate-[dotPulse_1.4s_ease-in-out_infinite]" />
            <span className="w-2 h-2 rounded-full bg-white/40 animate-[dotPulse_1.4s_ease-in-out_0.2s_infinite]" />
            <span className="w-2 h-2 rounded-full bg-white/40 animate-[dotPulse_1.4s_ease-in-out_0.4s_infinite]" />
          </div>
        ) : (
          content
        )}
      </div>
    </div>
  );
}
