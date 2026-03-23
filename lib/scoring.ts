import { LeadData } from "./types";

export function scoreLead(data: LeadData): "hot" | "warm" | "cold" {
  const highBudget = data.budget === "$5k–$12k" || data.budget === "$15k+";
  const urgent = data.urgency === "ASAP";
  const medBudget = data.budget === "$1k–$5k";
  const medUrgency = data.urgency === "1–3 months";

  if (highBudget && urgent) return "hot";
  if (highBudget || medBudget || medUrgency) return "warm";
  return "cold";
}
