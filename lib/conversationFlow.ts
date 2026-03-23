import { LeadData } from "./types";

export type InputType = "text" | "options" | "none";

export type Step = {
  id: number;
  botMessage: (name?: string) => string;
  inputType: InputType;
  options?: string[];
  field: keyof LeadData;
  validate?: (value: string) => boolean;
};

export const steps: Step[] = [
  {
    id: 1,
    botMessage: () =>
      "Hey! I'm Amplyfy's AI assistant. Before we dive in, what's your name?",
    inputType: "text",
    field: "name",
  },
  {
    id: 2,
    botMessage: (name) => `Nice to meet you, ${name}! What type of business are you running?`,
    inputType: "options",
    options: ["Agency", "E-commerce", "Service business", "Other"],
    field: "businessType",
  },
  {
    id: 3,
    botMessage: () =>
      "Got it. What would you love to see automated in your business?",
    inputType: "text",
    field: "painPoint",
  },
  {
    id: 4,
    botMessage: () => "What's your budget range for solving this?",
    inputType: "options",
    options: ["Under $1k", "$1k–$5k", "$5k–$12k", "$15k+"],
    field: "budget",
  },
  {
    id: 5,
    botMessage: () => "How soon are you looking to move on this?",
    inputType: "options",
    options: ["ASAP", "1–3 months", "Just exploring"],
    field: "urgency",
  },
  {
    id: 6,
    botMessage: () =>
      "Perfect. Based on what you've shared, we can almost certainly help. What's the best email to send your custom automation audit to?",
    inputType: "text",
    field: "email",
    validate: (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
  },
  {
    id: 7,
    botMessage: () =>
      "Last one — what's your phone number? We'll only use it to confirm your strategy call. (By providing your number, you consent to receive SMS messages.)",
    inputType: "text",
    field: "phone",
    validate: (value: string) => value.replace(/\D/g, "").length >= 10,
  },
  {
    id: 8,
    botMessage: (name) =>
      `You're all set, ${name}. Your info is with our team — expect a message within 24 hours. Want to skip the wait?`,
    inputType: "none",
    field: "name", // not used at this step
  },
];
