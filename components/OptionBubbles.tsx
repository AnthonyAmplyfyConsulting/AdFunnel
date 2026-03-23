"use client";

import { useState } from "react";

interface OptionBubblesProps {
  options: string[];
  onAnswer: (value: string) => void;
}

export default function OptionBubbles({ options, onAnswer }: OptionBubblesProps) {
  const [selected, setSelected] = useState<string | null>(null);

  const handleSelect = (option: string) => {
    if (selected) return;
    setSelected(option);
    setTimeout(() => {
      onAnswer(option);
    }, 600);
  };

  return (
    <div className="flex flex-wrap gap-2 sm:gap-3 px-1">
      {options.map((option) => {
        const isSelected = selected === option;
        const isDisabled = selected !== null;

        return (
          <button
            key={option}
            onClick={() => handleSelect(option)}
            disabled={isDisabled && !isSelected}
            className={`
              rounded-full border px-4 py-2 sm:px-5 sm:py-2.5 text-sm sm:text-base font-medium
              transition-all duration-300 cursor-pointer
              ${
                isSelected
                  ? "bg-gradient-to-r from-[#ff3300] to-[#ff6600] border-transparent text-white shadow-[0_0_16px_rgba(255,51,0,0.35)] pointer-events-none"
                  : isDisabled
                  ? "border-white/10 text-white/20 cursor-not-allowed"
                  : "border-[#ff3300]/50 text-[#ff5500] hover:bg-gradient-to-r hover:from-[#ff3300] hover:to-[#ff6600] hover:border-transparent hover:text-white hover:shadow-[0_0_16px_rgba(255,51,0,0.25)]"
              }
            `}
          >
            {option}
          </button>
        );
      })}
    </div>
  );
}
