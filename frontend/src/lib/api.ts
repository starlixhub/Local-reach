import type { Brief, Creator, MatchResponse, Deal, TrackerResponse } from './data';
import seedCreators from '../../../backend/seed/creators.json';

const API_BASE = import.meta.env.VITE_API_BASE_URL || '';

export const DEFAULT_DEMO_PHONE = '9820012345';

const STORAGE_VERSION_KEY = 'localreach_schema_version';
const CURRENT_SCHEMA_VERSION = 'v2_maharashtra';
const LOCAL_STORAGE_BRIEFS_KEY = 'localreach_briefs';
const LOCAL_STORAGE_CREATORS_KEY = 'localreach_creators';
const LOCAL_STORAGE_DEALS_KEY = 'localreach_deals';

function ensureStorageVersion() {
  try {
    if (localStorage.getItem(STORAGE_VERSION_KEY) !== CURRENT_SCHEMA_VERSION) {
      localStorage.removeItem(LOCAL_STORAGE_BRIEFS_KEY);
      localStorage.removeItem(LOCAL_STORAGE_CREATORS_KEY);
      localStorage.removeItem(LOCAL_STORAGE_DEALS_KEY);
      localStorage.setItem(STORAGE_VERSION_KEY, CURRENT_SCHEMA_VERSION);
    }
  } catch (e) {
    console.error(e);
  }
}

function getStoredCreators(): Creator[] {
  ensureStorageVersion();
  try {
    const stored = localStorage.getItem(LOCAL_STORAGE_CREATORS_KEY);
    if (stored) return JSON.parse(stored);
  } catch (e) {
    console.error(e);
  }
  return seedCreators as Creator[];
}

function saveRegisteredCreator(creator: Creator) {
  const all = getStoredCreators();
  all.unshift(creator);
  try {
    localStorage.setItem(LOCAL_STORAGE_CREATORS_KEY, JSON.stringify(all));
  } catch (e) {
    console.error(e);
  }
}

export function getStoredBrief(briefId: string): Brief | null {
  ensureStorageVersion();
  try {
    const list: Brief[] = JSON.parse(localStorage.getItem(LOCAL_STORAGE_BRIEFS_KEY) || '[]');
    return list.find(b => b.brief_id === briefId) || null;
  } catch {
    return null;
  }
}

function saveBriefLocal(brief: Brief) {
  ensureStorageVersion();
  try {
    const list: Brief[] = JSON.parse(localStorage.getItem(LOCAL_STORAGE_BRIEFS_KEY) || '[]');
    list.unshift(brief);
    localStorage.setItem(LOCAL_STORAGE_BRIEFS_KEY, JSON.stringify(list));
  } catch (e) {
    console.error(e);
  }
}

function getStoredDeals(): Deal[] {
  ensureStorageVersion();
  try {
    const stored = localStorage.getItem(LOCAL_STORAGE_DEALS_KEY);
    if (stored) return JSON.parse(stored);
  } catch (e) {
    console.error(e);
  }
  return [];
}

export function getStoredDealForCreator(briefId: string, creatorId: string): Deal | null {
  const all = getStoredDeals();
  return all.find(d => d.brief_id === briefId && d.creator_id === creatorId) || null;
}

export function deleteDealLocal(dealId: string): void {
  const all = getStoredDeals().filter(d => d.deal_id !== dealId);
  try {
    localStorage.setItem(LOCAL_STORAGE_DEALS_KEY, JSON.stringify(all));
  } catch (e) {
    console.error(e);
  }
}

function saveDealLocal(deal: Deal) {
  const all = getStoredDeals();
  const existingIdx = all.findIndex(d => d.deal_id === deal.deal_id);
  if (existingIdx >= 0) {
    all[existingIdx] = deal;
  } else {
    all.unshift(deal);
  }
  try {
    localStorage.setItem(LOCAL_STORAGE_DEALS_KEY, JSON.stringify(all));
  } catch (e) {
    console.error(e);
  }
}

export async function createBrief(briefData: Omit<Brief, 'brief_id' | 'created_at' | 'status'>): Promise<{ brief_id: string; brief: Brief }> {
  if (API_BASE) {
    try {
      const res = await fetch(`${API_BASE}/briefs`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(briefData)
      });
      if (res.ok) {
        return await res.json();
      }
    } catch (err) {
      console.warn('API Gateway unavailable, using deterministic in-app engine:', err);
    }
  }

  const brief_id = `br_${Math.random().toString(36).substring(2, 10)}`;
  const fullBrief: Brief = {
    ...briefData,
    brief_id,
    created_at: new Date().toISOString(),
    status: 'active'
  };
  saveBriefLocal(fullBrief);
  return { brief_id, brief: fullBrief };
}

export async function getMatch(briefId: string): Promise<MatchResponse> {
  if (API_BASE) {
    try {
      const res = await fetch(`${API_BASE}/match?brief_id=${encodeURIComponent(briefId)}`);
      if (res.ok) {
        return await res.json();
      }
    } catch (err) {
      console.warn('API Gateway unavailable, calculating match locally:', err);
    }
  }

  const brief = getStoredBrief(briefId);
  if (!brief) {
    throw new Error('Brief not found');
  }

  const all = getStoredCreators();

  const exact = all.filter(c => c.city === brief.city && c.language === brief.language && c.category === brief.category)
    .map(c => ({ ...c, match_type: 'Exact match', match_reason: `Exact match: ${c.city} · ${c.language} · ${c.category}` }));

  const stageA = all.filter(c => c.city === brief.city && c.language === brief.language && c.category !== brief.category)
    .map(c => ({ ...c, match_type: 'Nearby match', match_reason: `City match: ${c.city} (${c.language}) · local audience` }));

  const stageB = all.filter(c => c.language === brief.language && c.category === brief.category && c.city !== brief.city)
    .map(c => ({ ...c, match_type: 'Nearby match', match_reason: `Regional match: ${c.city} (${c.language}) · ${c.category}` }));

  const stageC = all.filter(c => c.language === brief.language && c.city !== brief.city && c.category !== brief.category)
    .map(c => ({ ...c, match_type: 'Nearby match', match_reason: `Language match: ${c.language} creator community` }));

  const others = all.filter(c => c.language !== brief.language && c.city !== brief.city)
    .map(c => ({ ...c, match_type: 'Broader match', match_reason: `Cross-region creator` }));

  const sortFn = (a: Creator, b: Creator) => {
    if (b.engagement_rate !== a.engagement_rate) {
      return b.engagement_rate - a.engagement_rate;
    }
    return a.followers - b.followers;
  };

  exact.sort(sortFn);
  stageA.sort(sortFn);
  stageB.sort(sortFn);
  stageC.sort(sortFn);
  others.sort(sortFn);

  const candidates: Creator[] = [...exact, ...stageA, ...stageB, ...stageC, ...others].map(c => {
    let rate = brief.deliverable_type === 'Reel' ? c.rate_reel : c.rate_story;
    if (!rate) {
      rate = c.followers <= 10000 ? 1000 : 2000;
    }
    return { ...c, calculated_rate: rate };
  });

  if (candidates.length === 0) {
    return {
      brief_id: brief.brief_id,
      shop_name: brief.shop_name,
      city: brief.city,
      language: brief.language,
      category: brief.category,
      deliverable: brief.deliverable_type,
      budget: brief.budget,
      total_cost: 0,
      count: 0,
      summary: `0 creators found`,
      creators: [],
      empty_state_message: `No creators yet in ${brief.city}/${brief.language}. Be the first shop to invite creators. Share this link.`
    };
  }

  let selected = candidates.slice(0, 5);
  let backups = candidates.slice(5);

  while (selected.length >= 3 && selected.reduce((sum, c) => sum + (c.calculated_rate || 0), 0) > brief.budget) {
    let maxIdx = 0;
    let maxRate = selected[0].calculated_rate || 0;
    for (let i = 1; i < selected.length; i++) {
      if ((selected[i].calculated_rate || 0) > maxRate) {
        maxRate = selected[i].calculated_rate || 0;
        maxIdx = i;
      }
    }
    const currentSum = selected.reduce((sum, c) => sum + (c.calculated_rate || 0), 0);
    let replaced = false;

    for (let b = 0; b < backups.length; b++) {
      const backupRate = backups[b].calculated_rate || 0;
      if (backupRate < maxRate && (currentSum - maxRate + backupRate) <= brief.budget) {
        selected[maxIdx] = backups[b];
        backups.splice(b, 1);
        replaced = true;
        break;
      }
    }

    if (!replaced) {
      if (selected.length > 3) {
        selected.splice(maxIdx, 1);
      } else {
        break;
      }
    }
  }

  const total = selected.reduce((sum, c) => sum + (c.calculated_rate || 0), 0);
  return {
    brief_id: brief.brief_id,
    shop_name: brief.shop_name,
    city: brief.city,
    language: brief.language,
    category: brief.category,
    deliverable: brief.deliverable_type,
    budget: brief.budget,
    total_cost: total,
    count: selected.length,
    summary: `${selected.length} creators fit your Rs ${brief.budget.toLocaleString()} budget`,
    creators: selected
  };
}

export async function registerCreator(data: Partial<Creator>): Promise<{ creator_id: string; confirmation: string; creator: Creator }> {
  if (API_BASE) {
    try {
      const res = await fetch(`${API_BASE}/creators`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (res.ok) {
        return await res.json();
      }
    } catch (err) {
      console.warn('API Gateway unavailable, registering creator locally:', err);
    }
  }

  const followers = Number(data.followers) || 2000;
  const rate_reel = Number(data.rate_reel) || (followers <= 10000 ? 1000 : 2000);
  const newCreator: Creator = {
    creator_id: `cr_${Math.random().toString(36).substring(2, 10)}`,
    name: data.name || '',
    handle: (data.handle || '').startsWith('@') ? data.handle! : `@${data.handle}`,
    phone: data.phone || '',
    city: data.city || 'Pune',
    language: data.language || 'Marathi',
    category: data.category || 'Food',
    platform: data.platform || 'Instagram',
    followers: followers,
    engagement_rate: Number(data.engagement_rate) || 3.5,
    rate_reel: rate_reel,
    rate_story: Math.round(rate_reel * 0.4),
    bio: data.bio || `Content creator in ${data.city}`,
    created_at: new Date().toISOString(),
    source: 'registered'
  };

  saveRegisteredCreator(newCreator);

  return {
    creator_id: newCreator.creator_id,
    confirmation: "You're live! You will now appear in local shop matches.",
    creator: newCreator
  };
}

export async function createDeal(payload: {
  brief_id: string;
  creator_id: string;
  rate?: number;
  shop_name?: string;
  city?: string;
  language?: string;
  category?: string;
  deliverable_type?: string;
  phone?: string;
  offer?: string;
  date_needed?: string;
  creator_name?: string;
  creator_handle?: string;
}): Promise<{ deal_id: string; dm_text: string; deal_pack_pdf_url: string; deal_pack_data: any; deal: Deal }> {
  if (API_BASE) {
    try {
      const res = await fetch(`${API_BASE}/deals`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        const data = await res.json();
        saveDealLocal(data.deal);
        return data;
      }
    } catch (err) {
      console.warn('API Gateway unavailable, creating deal locally:', err);
    }
  }

  // Deduplicate: return existing deal for this brief + creator if already created
  const existingDeal = getStoredDealForCreator(payload.brief_id, payload.creator_id);
  if (existingDeal && existingDeal.deal_pack_data && existingDeal.dm_text) {
    return {
      deal_id: existingDeal.deal_id,
      dm_text: existingDeal.dm_text,
      deal_pack_pdf_url: `/api/dealpack/${existingDeal.deal_id}`,
      deal_pack_data: existingDeal.deal_pack_data,
      deal: existingDeal
    };
  }

  const deal_id = `dl_${Math.random().toString(36).substring(2, 10)}`;
  const rate = payload.rate || 1000;
  const deliverable = payload.deliverable_type || 'Reel';
  const shopName = payload.shop_name || 'Pune Katta & Misal House';
  const creatorName = payload.creator_name || 'Creator';
  const city = payload.city || 'Pune';
  const lang = payload.language || 'Marathi';

  const marathiTemplate = `नमस्कार ${creatorName}! 🙏\n\nमी ${shopName} (${city}) कडून बोलत आहे. तुमचे व्हिडिओ आणि रील्स आम्हाला खूप आवडले.\nआम्हाला आमच्या दुकानासाठी आपल्यासोबत 1 ${deliverable} चे कोलॅबोरेशन करायचे आहे.\n\n💰 मानधन: ₹${rate.toLocaleString()} (50% ॲडव्हान्स, 50% पोस्ट केल्यानंतर)\n🎁 विशेष ऑफर: ${payload.offer || 'विशेष भेटवस्तू'}\n📅 तारीख: ${payload.date_needed || '७ दिवसांच्या आत'}\n\nसर्व नियम ASCI नुसार पारदर्शक असतील. आपण यासाठी इच्छुक आहात का? नक्की कळवा!`;
  const hindiTemplate = `नमस्ते ${creatorName}! 🙏\n\nमैं ${shopName} (${city}) से बात कर रहा हूँ। हमें आपका काम और कंटेंट बहुत पसंद आया।\nहम अपने ब्रांड के प्रचार के लिए आपके साथ 1 ${deliverable} का कोलैबोरेशन करना चाहते हैं।\n\n💰 हमारा बजट: ₹${rate.toLocaleString()} (50% काम शुरू होने पर, 50% पोस्ट होने पर)\n🎁 अतिरिक्त लाभ: ${payload.offer || 'Free goodies'}\n📅 अपेक्षित दिनांक: ${payload.date_needed || 'Within 7 days'}\n\nशर्तें और ASCI गाइडलाइन्स का पूरा विवरण हमारे रेडी डील पैक में है। क्या आप उपलब्ध हैं? जवाब दें!`;
  const englishTemplate = `Hello ${creatorName}! 👋\n\nWe are reaching out from ${shopName} (${city}). We would love to collaborate with you for 1 ${deliverable}.\n\n💰 Compensation: ₹${rate.toLocaleString()} (50% advance / 50% upon posting)\n🎁 Perks: ${payload.offer || 'Complimentary goods'}\n📅 Date: ${payload.date_needed || 'Within 7 days'}\n\nFull terms attached. Let us know if you are interested!`;

  let regionalTemplate = marathiTemplate;
  if (lang === 'Hindi') {
    regionalTemplate = hindiTemplate;
  } else if (lang === 'English') {
    regionalTemplate = englishTemplate;
  }

  const dm_text = lang === 'English' ? englishTemplate : `${regionalTemplate}\n\n--- [English Translation] ---\n${englishTemplate}`;

  const deal_pack_data = {
    deal_id,
    brief_id: payload.brief_id,
    created_at: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
    shop: {
      name: shopName,
      city: city,
      phone: payload.phone || DEFAULT_DEMO_PHONE,
      offer: payload.offer || 'Gift box'
    },
    creator: {
      name: creatorName,
      handle: payload.creator_handle || '@creator',
      city: city,
      followers: 4000
    },
    deliverable,
    date_needed: payload.date_needed || 'Within 7 days',
    total_amount: rate,
    payment_terms: '50% advance upon concept approval, 50% balance within 24 hours of live link verification.',
    usage_rights: 'Shop retains digital non-exclusive organic reposting rights for 180 days with original creator tag.',
    asci_disclosure: 'Mandatory #Ad or #Collab tag in the caption and visual disclosure within first 3 seconds per ASCI influencer guidelines.',
    red_flag_checks: [
      'No derogatory or defamatory content',
      'No copyright-infringing audio outside approved library',
      'Honest representation of product/experience without unverifiable claims'
    ]
  };

  const newDeal: Deal = {
    deal_id,
    brief_id: payload.brief_id,
    creator_id: payload.creator_id,
    shop_name: shopName,
    creator_name: creatorName,
    creator_handle: payload.creator_handle || '@creator',
    rate,
    deliverable,
    date: payload.date_needed || 'Within 7 days',
    status: 'contacted',
    proof_link: '',
    paid: false,
    advance_paid: false,
    final_paid: false,
    dm_text,
    deal_pack_data,
    phone: payload.phone || DEFAULT_DEMO_PHONE,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  };

  saveDealLocal(newDeal);
  return {
    deal_id,
    dm_text,
    deal_pack_pdf_url: `/api/dealpack/${deal_id}`,
    deal_pack_data,
    deal: newDeal
  };
}

export async function updateDealStatus(dealId: string, updates: Partial<Deal>): Promise<Deal> {
  if (API_BASE) {
    try {
      const res = await fetch(`${API_BASE}/deals/${encodeURIComponent(dealId)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates)
      });
      if (res.ok) {
        const data = await res.json();
        saveDealLocal(data.deal);
        return data.deal;
      }
    } catch (err) {
      console.warn('API Gateway unavailable, updating deal locally:', err);
    }
  }

  const all = getStoredDeals();
  const deal = all.find(d => d.deal_id === dealId);
  if (!deal) {
    throw new Error('Deal not found');
  }

  if (updates.status) deal.status = updates.status;
  if (updates.proof_link !== undefined) deal.proof_link = updates.proof_link;
  if (updates.advance_paid !== undefined) deal.advance_paid = updates.advance_paid;
  if (updates.final_paid !== undefined) deal.final_paid = updates.final_paid;
  if (updates.paid !== undefined) {
    deal.paid = updates.paid;
    if (deal.paid) {
      deal.advance_paid = true;
      deal.final_paid = true;
      if (deal.status !== 'paid') deal.status = 'paid';
    }
  }
  deal.updated_at = new Date().toISOString();

  saveDealLocal(deal);
  return deal;
}

export async function getTrackerData(phone: string): Promise<TrackerResponse> {
  if (API_BASE) {
    try {
      const res = await fetch(`${API_BASE}/tracker?phone=${encodeURIComponent(phone)}`);
      if (res.ok) {
        return await res.json();
      }
    } catch (err) {
      console.warn('API Gateway unavailable, fetching tracker from local store:', err);
    }
  }

  const allDeals = getStoredDeals();
  const cleanPhone = (p: string) => p.replace(/\D/g, '').slice(-10);
  const target = cleanPhone(phone);

  const matchedDeals = allDeals.filter(d => {
    if (!d.phone) return true;
    return cleanPhone(d.phone) === target || target === '' || cleanPhone(d.phone).includes(target);
  });

  const totalSpent = matchedDeals.reduce((sum, d) => sum + Number(d.rate || 0), 0);
  
  // Calculate paid based on advance (50%) + final (50%)
  const totalPaid = matchedDeals.reduce((sum, d) => {
    let dealPaid = 0;
    if (d.paid || d.status === 'paid' || (d.advance_paid && d.final_paid)) {
      dealPaid = Number(d.rate || 0);
    } else if (d.advance_paid || d.final_paid) {
      dealPaid = Math.round(Number(d.rate || 0) * 0.5);
    }
    return sum + dealPaid;
  }, 0);

  const totalPending = totalSpent - totalPaid;
  const postedCount = matchedDeals.filter(d => d.status === 'posted' || d.status === 'paid').length;

  return {
    phone,
    shop_name: matchedDeals[0]?.shop_name || 'My Local Shop',
    summary: {
      total_budget: Math.max(5000, totalSpent),
      spent: totalSpent,
      paid: totalPaid,
      pending: totalPending,
      posted_count: postedCount,
      deals_count: matchedDeals.length
    },
    deals: matchedDeals
  };
}
