"use client";

import { useState, KeyboardEvent } from "react";

interface TextInputProps {
  onAnswer: (value: string) => void;
  validate?: (value: string) => boolean;
  placeholder?: string;
}

export default function TextInput({ onAnswer, validate, placeholder }: TextInputProps) {
  const [value, setValue] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = () => {
    const trimmed = value.trim();
    if (!trimmed) return;

    if (validate && !validate(trimmed)) {
      setError("Please enter a valid value.");
      return;
    }

    setError("");
    onAnswer(trimmed);
    setValue("");
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="w-full px-1">
      <div className="flex items-center gap-2 bg-white/[0.07] backdrop-blur-md border border-white/10 rounded-full px-4 py-2 sm:px-5 sm:py-3 focus-within:border-[#ff3300]/50 transition-colors duration-300">
        <input
          type="text"
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            if (error) setError("");
          }}
          onKeyDown={handleKeyDown}
          placeholder={placeholder || "Type your answer…"}
          className="flex-1 bg-transparent text-white text-sm sm:text-base placeholder:text-white/30 outline-none"
          autoFocus
        />
        <button
          onClick={handleSubmit}
          disabled={!value.trim()}
          className="shrink-0 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-gradient-to-r from-[#ff3300] to-[#ff6600] flex items-center justify-center text-white transition-all duration-300 hover:shadow-[0_0_20px_rgba(255,85,0,0.5)] disabled:opacity-30 disabled:hover:shadow-none cursor-pointer disabled:cursor-not-allowed"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="currentColor"
            className="w-4 h-4 sm:w-5 sm:h-5"
          >
            <path d="M3.478 2.404a.75.75 0 0 0-.926.941l2.432 7.905H13.5a.75.75 0 0 1 0 1.5H4.984l-2.432 7.905a.75.75 0 0 0 .926.94 60.519 60.519 0 0 0 18.445-8.986.75.75 0 0 0 0-1.218A60.517 60.517 0 0 0 3.478 2.404Z" />
          </svg>
        </button>
      </div>
      {error && (
        <p className="text-[#ff5555] text-xs sm:text-sm mt-2 ml-4 animate-[fadeIn_0.2s_ease-out]">
          {error}
        </p>
      )}
    </div>
  );
}
