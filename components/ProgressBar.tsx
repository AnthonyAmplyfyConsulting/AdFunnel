"use client";

interface ProgressBarProps {
  currentStep: number;
  totalSteps: number;
}

export default function ProgressBar({ currentStep, totalSteps }: ProgressBarProps) {
  const progress = Math.min((currentStep / totalSteps) * 100, 100);

  return (
    <div className="w-full px-4 sm:px-6">
      <div className="w-full h-1 rounded-full bg-white/[0.06] overflow-hidden">
        <div
          className="h-full rounded-full bg-gradient-to-r from-[#ff3300] to-[#ff9900] transition-all duration-500 ease-out shadow-[0_0_8px_rgba(255,51,0,0.4)]"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}
