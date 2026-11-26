export interface Creator {
  creator_id: string;
  name: string;
  handle: string;
  phone?: string;
  city: string;
  language: string;
  category: string;
  platform: string;
  followers: number;
  engagement_rate: number;
  rate_reel: number;
  rate_story: number;
  bio: string;
  created_at?: string;
  source?: 'seed' | 'registered';
  calculated_rate?: number;
  match_type?: string;
  match_reason?: string;
}

export interface Brief {
  brief_id: string;
  shop_name: string;
  city: string;
  language: string;
  category: string;
  budget: number;
  deliverable_type: 'Reel' | 'Story' | 'WhatsApp video';
  date_needed?: string;
  offer?: string;
  phone?: string;
  created_at: string;
  status: 'active' | 'closed';
}

export interface MatchResponse {
  brief_id: string;
  shop_name: string;
  city: string;
  language: string;
  category: string;
  deliverable: string;
  budget: number;
  total_cost: number;
  count: number;
  summary: string;
  creators: Creator[];
  empty_state_message?: string;
}

export const CITIES = ["Indore", "Coimbatore", "Guwahati", "Nagpur", "Jaipur", "Lucknow"] as const;
export const LANGUAGES = ["Hindi", "Tamil", "Marathi", "Bengali", "Kannada", "Telugu", "English"] as const;
export const CATEGORIES = [
  "Food",
  "Fashion",
  "Local Services",
  "Education",
  "Grocery / Daily Needs",
  "Salon / Beauty"
] as const;
export const DELIVERABLES = ["Reel", "Story", "WhatsApp video"] as const;
