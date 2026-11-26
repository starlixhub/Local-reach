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

export interface DealPackData {
  deal_id: string;
  brief_id: string;
  created_at: string;
  shop: {
    name: string;
    city: string;
    phone: string;
    offer: string;
  };
  creator: {
    name: string;
    handle: string;
    city: string;
    followers: number;
  };
  deliverable: string;
  date_needed: string;
  total_amount: number;
  payment_terms: string;
  usage_rights: string;
  asci_disclosure: string;
  red_flag_checks: string[];
}

export interface Deal {
  deal_id: string;
  brief_id: string;
  creator_id: string;
  shop_name?: string;
  creator_name?: string;
  creator_handle?: string;
  rate: number;
  deliverable: string;
  date: string;
  status: 'contacted' | 'accepted' | 'posted' | 'paid';
  proof_link?: string;
  paid: boolean;
  advance_paid?: boolean;
  final_paid?: boolean;
  dm_text?: string;
  deal_pack_pdf_url?: string;
  deal_pack_data?: DealPackData;
  phone?: string;
  created_at?: string;
  updated_at?: string;
}

export interface TrackerSummary {
  total_budget: number;
  spent: number;
  paid: number;
  pending: number;
  posted_count: number;
  deals_count: number;
}

export interface TrackerResponse {
  phone: string;
  shop_name: string;
  summary: TrackerSummary;
  deals: Deal[];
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
