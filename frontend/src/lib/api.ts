import type { Brief, Creator, MatchResponse } from './data';
import seedCreators from '../../../backend/seed/creators.json';

const API_BASE = import.meta.env.VITE_API_BASE_URL || '';

// Fallback in-memory storage for offline / local-only frontend demo
const LOCAL_STORAGE_BRIEFS_KEY = 'localreach_briefs';
const LOCAL_STORAGE_CREATORS_KEY = 'localreach_creators';

function getStoredCreators(): Creator[] {
  try {
    const stored = localStorage.getItem(LOCAL_STORAGE_CREATORS_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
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

function getStoredBrief(briefId: string): Brief | null {
  try {
    const list: Brief[] = JSON.parse(localStorage.getItem(LOCAL_STORAGE_BRIEFS_KEY) || '[]');
    return list.find(b => b.brief_id === briefId) || null;
  } catch {
    return null;
  }
}

function saveBriefLocal(brief: Brief) {
  try {
    const list: Brief[] = JSON.parse(localStorage.getItem(LOCAL_STORAGE_BRIEFS_KEY) || '[]');
    list.unshift(brief);
    localStorage.setItem(LOCAL_STORAGE_BRIEFS_KEY, JSON.stringify(list));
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

  // Deterministic local engine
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

  // Tiered relaxation per §6 F2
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
      empty_state_message: `No creators yet in ${brief.city}/${brief.language}. Be the first shop to invite creators — share this link.`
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
    city: data.city || 'Indore',
    language: data.language || 'Hindi',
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
