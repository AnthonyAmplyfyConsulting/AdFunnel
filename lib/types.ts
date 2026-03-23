export type LeadData = {
  name: string;
  businessType: string;
  painPoint: string;
  budget: string;
  urgency: string;
  email: string;
  phone: string;
  score: "hot" | "warm" | "cold" | "";
  submittedAt: string;
};
