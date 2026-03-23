"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import ChatWindow, { Message } from "@/components/ChatWindow";
import OptionBubbles from "@/components/OptionBubbles";
import TextInput from "@/components/TextInput";
import ProgressBar from "@/components/ProgressBar";
import { steps } from "@/lib/conversationFlow";
import { scoreLead } from "@/lib/scoring";
import { LeadData } from "@/lib/types";

const INITIAL_LEAD_DATA: LeadData = {
  name: "",
  businessType: "",
  painPoint: "",
  budget: "",
  urgency: "",
  email: "",
  phone: "",
  score: "",
  submittedAt: "",
};

export default function Home() {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [messages, setMessages] = useState<Message[]>([]);
  const [leadData, setLeadData] = useState<LeadData>(INITIAL_LEAD_DATA);
  const [showInput, setShowInput] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const hasSubmitted = useRef(false);
  const hasInitialized = useRef(false);

  // Show initial bot message with typing
  useEffect(() => {
    if (hasInitialized.current) return;
    hasInitialized.current = true;

    const step = steps[0];
    setMessages([{ role: "bot", content: "", isTyping: true }]);

    const typingDuration = 1200 + Math.random() * 600;
    const timer = setTimeout(() => {
      setMessages([{ role: "bot", content: step.botMessage() }]);
      setShowInput(true);
    }, typingDuration);

    return () => clearTimeout(timer);
  }, []);

  // Prepare final lead data on completion (but don't send yet)
  const finalDataRef = useRef<LeadData | null>(null);
  useEffect(() => {
    if (isComplete && !finalDataRef.current) {
      const finalData: LeadData = {
        ...leadData,
        score: scoreLead(leadData),
        submittedAt: new Date().toISOString(),
      };
      finalDataRef.current = finalData;
      setLeadData(finalData);
    }
  }, [isComplete, leadData]);

  // Initialize Calendly widget programmatically when complete
  const calendlyRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!isComplete || !calendlyRef.current) return;

    const calendlyUrl = process.env.NEXT_PUBLIC_CALENDLY_URL;
    if (!calendlyUrl) return;

    const initWidget = () => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const Calendly = (window as any).Calendly;
      if (Calendly && calendlyRef.current) {
        Calendly.initInlineWidget({
          url: `${calendlyUrl}?hide_gdpr_banner=1&background_color=0a0a0a&text_color=ededed&primary_color=ff3300`,
          parentElement: calendlyRef.current,
        });
      }
    };

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    if ((window as any).Calendly) {
      initWidget();
    } else {
      const interval = setInterval(() => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        if ((window as any).Calendly) {
          clearInterval(interval);
          initWidget();
        }
      }, 200);
      return () => clearInterval(interval);
    }
  }, [isComplete]);

  // Single webhook submission — fires once with booking status
  useEffect(() => {
    if (!isComplete) return;

    const submitPayload = (meetingBooked: boolean, extra?: Record<string, string>) => {
      if (hasSubmitted.current) return;
      hasSubmitted.current = true;

      const payload = {
        ...finalDataRef.current,
        meetingBooked,
        ...extra,
      };

      // Use sendBeacon for page-unload scenarios (more reliable)
      if (meetingBooked === false && navigator.sendBeacon) {
        navigator.sendBeacon("/api/chat", JSON.stringify(payload));
      } else {
        fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }).catch(console.error);
      }
    };

    // Listen for Calendly booking
    const handleMessage = (e: MessageEvent) => {
      if (e.data?.event === "calendly.event_scheduled") {
        submitPayload(true, {
          meetingEvent: e.data.payload?.event?.uri || "",
          meetingInvitee: e.data.payload?.invitee?.uri || "",
          bookedAt: new Date().toISOString(),
        });
      }
    };

    // If user leaves without booking
    const handleUnload = () => {
      submitPayload(false);
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        submitPayload(false);
      }
    };

    window.addEventListener("message", handleMessage);
    window.addEventListener("beforeunload", handleUnload);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      window.removeEventListener("message", handleMessage);
      window.removeEventListener("beforeunload", handleUnload);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [isComplete]);

  const advanceStep = useCallback(
    (value: string) => {
      const currentStep = steps[currentStepIndex];

      // Update lead data
      const updatedData = {
        ...leadData,
        [currentStep.field]: value,
      };
      setLeadData(updatedData);

      // Add user message
      const userMsg: Message = { role: "user", content: value };
      setMessages((prev) => [...prev, userMsg]);
      setShowInput(false);

      const nextIndex = currentStepIndex + 1;

      if (nextIndex < steps.length) {
        const nextStep = steps[nextIndex];

        // Show typing indicator
        setTimeout(() => {
          setMessages((prev) => [
            ...prev,
            { role: "bot", content: "", isTyping: true },
          ]);
        }, 300);

        // Replace typing with actual message
        const typingDuration = 1200 + Math.random() * 600;
        setTimeout(() => {
          const name =
            nextStep.id === 2 ? value : updatedData.name;
          const botContent = nextStep.botMessage(name);

          setMessages((prev) => {
            const updated = [...prev];
            updated[updated.length - 1] = {
              role: "bot",
              content: botContent,
            };
            return updated;
          });

          setCurrentStepIndex(nextIndex);

          if (nextStep.inputType !== "none") {
            setShowInput(true);
          } else {
            // Step 8 — completion
            setIsComplete(true);
          }
        }, typingDuration + 300);
      }
    },
    [currentStepIndex, leadData]
  );

  const currentStep = steps[currentStepIndex];
  const totalSteps = steps.length - 1; // Don't count completion step in progress

  return (
    <div className="h-dvh w-full bg-black flex flex-col items-center overflow-hidden">
      {/* Ambient glow background */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-[-20%] left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-[#ff3300]/[0.04] rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[400px] h-[400px] bg-[#ff6600]/[0.03] rounded-full blur-[100px]" />
      </div>

      {/* Main container */}
      <div className="relative z-10 w-full max-w-lg sm:max-w-xl md:max-w-2xl h-dvh flex flex-col">
        {/* Header */}
        <div className="shrink-0 pt-6 pb-4 sm:pt-8 sm:pb-5 px-4 sm:px-6 text-center">
          {/* Logo */}
          <div className="flex items-center justify-center gap-2 mb-2">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-[#ff3300] to-[#ff9900] flex items-center justify-center shadow-[0_0_20px_rgba(255,51,0,0.3)]">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="w-5 h-5 sm:w-6 sm:h-6 text-white"
              >
                <path
                  d="M13 3L4 14h7l-1 7 9-11h-7l1-7z"
                  fill="currentColor"
                />
              </svg>
            </div>
            <span className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-[#ff3300] to-[#ff9900] bg-clip-text text-transparent">
              AMPLYFY
            </span>
          </div>
          <p className="text-white/40 text-xs sm:text-sm font-medium tracking-wide">
            Let&apos;s find out how much time AI can save your business.
          </p>
        </div>

        {/* Chat Window */}
        <ChatWindow messages={messages} />

        {/* Bottom area */}
        <div className="shrink-0 pb-4 sm:pb-6 space-y-3 sm:space-y-4">
          {/* Progress bar */}
          <ProgressBar
            currentStep={Math.min(currentStepIndex + 1, totalSteps)}
            totalSteps={totalSteps}
          />

          {/* Input area */}
          <div className="px-4 sm:px-6">
            {isComplete ? (
              /* Completion — Calendly inline widget */
              <div className="w-full">
                <div
                  ref={calendlyRef}
                  className="rounded-2xl overflow-hidden border border-white/10"
                  style={{ minWidth: "280px", height: "400px" }}
                />
              </div>
            ) : showInput ? (
              currentStep.inputType === "options" && currentStep.options ? (
                <OptionBubbles
                  options={currentStep.options}
                  onAnswer={advanceStep}
                />
              ) : currentStep.inputType === "text" ? (
                <TextInput
                  key={currentStep.id}
                  onAnswer={advanceStep}
                  validate={currentStep.validate}
                  placeholder={
                    currentStep.field === "name"
                      ? "Enter your name…"
                      : currentStep.field === "email"
                      ? "Enter your email…"
                      : currentStep.field === "phone"
                      ? "Enter your phone number…"
                      : "Type your answer…"
                  }
                />
              ) : null
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
