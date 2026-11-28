import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { createDeal, DEFAULT_DEMO_PHONE, getMatch, getStoredBrief } from '../lib/api';
import type { MatchResponse, Brief } from '../lib/data';
import { CreatorCard } from '../components/CreatorCard';
import { ArrowLeft, AlertCircle, Share2, ClipboardList, CheckCircle2, Copy } from 'lucide-react';

interface ResultsPageProps {
  briefId: string;
  isHindi?: boolean;
  onBack: () => void;
  onGoToTracker: (phone: string) => void;
}

export const ResultsPage: React.FC<ResultsPageProps> = ({ briefId, isHindi = false, onBack, onGoToTracker }) => {
  const [loading, setLoading] = useState(true);
  const [matchData, setMatchData] = useState<MatchResponse | null>(null);
  const [briefDetails, setBriefDetails] = useState<Brief | null>(null);
  const [error, setError] = useState('');
  const [bulkBusy, setBulkBusy] = useState(false);
  const [bulkCopied, setBulkCopied] = useState(false);
  const [syncVersion, setSyncVersion] = useState(0);
  const cardsGridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    async function loadResults() {
      try {
        setLoading(true);
        const data = await getMatch(briefId);
        setMatchData(data);
        const storedBrief = getStoredBrief(briefId);
        if (storedBrief) {
          setBriefDetails(storedBrief);
        }
      } catch (err: any) {
        setError(err.message || 'Failed to fetch matches');
      } finally {
        setLoading(false);
      }
    }
    loadResults();
  }, [briefId]);

  useEffect(() => {
    if (!loading && matchData && matchData.creators.length > 0 && cardsGridRef.current) {
      const ctx = gsap.context(() => {
        gsap.from('.match-creator-card', {
          y: 22,
          opacity: 0,
          duration: 0.5,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform'
        });
      }, cardsGridRef);
      return () => ctx.revert();
    }
  }, [loading, matchData]);

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }} aria-busy="true" aria-label="Loading matched creators">
        <div className="skeleton-block" style={{ height: '76px', width: '100%' }} />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
          {[1, 2, 3, 4, 5].map((n) => (
            <div key={n} className="lr-card" style={{ padding: '18px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <div className="skeleton-block" style={{ height: '22px', width: '55%' }} />
                <div className="skeleton-block" style={{ height: '22px', width: '25%' }} />
              </div>
              <div className="skeleton-block" style={{ height: '16px', width: '40%' }} />
              <div className="skeleton-block" style={{ height: '58px', width: '100%' }} />
              <div className="skeleton-block" style={{ height: '36px', width: '100%' }} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error || !matchData) {
    return (
      <div style={{ textAlign: 'center', padding: '40px 20px' }}>
        <AlertCircle size={40} color="#b91c1c" style={{ marginBottom: '12px' }} />
        <div style={{ fontSize: '1.1rem', fontWeight: 600, color: '#111827', marginBottom: '8px' }}>
          {isHindi ? 'मैच परिणाम लोड करने में असमर्थ' : 'Unable to load match results'}
        </div>
        <div style={{ color: '#6b7280', marginBottom: '20px' }}>{error}</div>
        <button
          onClick={onBack}
          style={{ padding: '8px 16px', backgroundColor: '#14532d', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer' }}
        >
          {isHindi ? 'नया ब्रीफ' : 'Back to Brief'}
        </button>
      </div>
    );
  }

  const shopPhone = briefDetails?.phone || DEFAULT_DEMO_PHONE;
  const totalReach = matchData.creators.reduce((sum, c) => sum + (c.followers || 0), 0);

  const handleBulkCopyDMs = async () => {
    setBulkBusy(true);
    try {
      const dmBlocks: string[] = [];
      for (const creator of matchData.creators) {
        const rate = creator.calculated_rate || (matchData.deliverable === 'Reel' ? creator.rate_reel : creator.rate_story);
        const res = await createDeal({
          brief_id: matchData.brief_id,
          creator_id: creator.creator_id,
          rate,
          shop_name: matchData.shop_name,
          city: matchData.city,
          language: matchData.language,
          category: matchData.category,
          deliverable_type: matchData.deliverable,
          phone: shopPhone,
          offer: briefDetails?.offer,
          date_needed: briefDetails?.date_needed,
          creator_name: creator.name,
          creator_handle: creator.handle
        });
        dmBlocks.push(`=== ${creator.name} (${creator.handle}) ===\n${res.dm_text}`);
      }
      await navigator.clipboard.writeText(dmBlocks.join('\n\n'));
      setSyncVersion((v) => v + 1);
      setBulkCopied(true);
      setTimeout(() => setBulkCopied(false), 2500);
    } catch (e) {
      console.error(e);
    } finally {
      setBulkBusy(false);
    }
  };

  const handleBulkContactAll = async () => {
    setBulkBusy(true);
    try {
      for (const creator of matchData.creators) {
        const rate = creator.calculated_rate || (matchData.deliverable === 'Reel' ? creator.rate_reel : creator.rate_story);
        await createDeal({
          brief_id: matchData.brief_id,
          creator_id: creator.creator_id,
          rate,
          shop_name: matchData.shop_name,
          city: matchData.city,
          language: matchData.language,
          category: matchData.category,
          deliverable_type: matchData.deliverable,
          phone: shopPhone,
          offer: briefDetails?.offer,
          date_needed: briefDetails?.date_needed,
          creator_name: creator.name,
          creator_handle: creator.handle
        });
      }
      setSyncVersion((v) => v + 1);
    } catch (e) {
      console.error(e);
    } finally {
      setBulkBusy(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
        <button
          onClick={onBack}
          style={{
            background: 'none',
            border: 'none',
            color: '#14532d',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            cursor: 'pointer',
            fontWeight: 600,
            fontSize: '0.9rem',
            padding: 0
          }}
        >
          <ArrowLeft size={16} /> {isHindi ? 'नया ब्रीफ' : 'New Brief'}
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button
            onClick={() => onGoToTracker(shopPhone)}
            style={{
              padding: '8px 14px',
              backgroundColor: '#14532d',
              color: '#ffffff',
              border: 'none',
              borderRadius: '8px',
              fontSize: '0.85rem',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              boxShadow: '0 2px 4px rgba(20, 83, 45, 0.2)'
            }}
          >
            <ClipboardList size={15} /> {isHindi ? 'अभियान ट्रैक करें →' : 'Track This Campaign →'}
          </button>

          <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            Brief ID: <code style={{ backgroundColor: 'var(--bg-muted)', padding: '2px 6px', borderRadius: '4px', fontFamily: 'var(--font-mono)' }}>{matchData.brief_id}</code>
          </span>
        </div>
      </div>

      {/* Campaign Budget Summary Banner */}
      <div style={{
        backgroundColor: 'var(--green-soft)',
        border: '1px solid var(--green-border)',
        borderRadius: '14px',
        padding: '18px 22px',
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: '12px'
      }}>
        <div>
          <h2 className="lr-heading" style={{ margin: 0, fontSize: '1.35rem', color: 'var(--green-primary)' }}>
            {matchData.shop_name}
          </h2>
          <div style={{ fontSize: '0.86rem', color: '#166534', marginTop: '3px' }}>
            {matchData.city} · {matchData.language} · {matchData.category} ({matchData.deliverable})
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '18px', flexWrap: 'wrap' }}>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '0.74rem', color: '#166534', fontWeight: 600 }}>{isHindi ? 'अनुमानित पहुंच' : 'Est. Local Reach'}</div>
            <div className="tabular-nums" style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--green-primary)' }}>
              {(totalReach / 1000).toFixed(1)}k
            </div>
          </div>
          <div style={{ borderLeft: '1px solid #86efac', height: '30px' }} />
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '0.74rem', color: '#166534', fontWeight: 600 }}>{isHindi ? 'कुल लागत' : 'Total Cost'}</div>
            <div className="tabular-nums" style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--green-primary)' }}>
              ₹{matchData.total_cost.toLocaleString()}
            </div>
          </div>
          <div style={{ borderLeft: '1px solid #86efac', height: '30px' }} />
          <div>
            <div style={{ fontSize: '0.74rem', color: '#166534', fontWeight: 600 }}>{isHindi ? 'आपका बजट' : 'Your Budget'}</div>
            <div className="tabular-nums" style={{ fontSize: '1.25rem', fontWeight: 800, color: '#047857' }}>
              ₹{matchData.budget.toLocaleString()}
            </div>
          </div>
        </div>
      </div>

      {/* Match results list or empty state */}
      {matchData.creators.length === 0 ? (
        <div style={{
          backgroundColor: '#fffbeb',
          border: '1px solid #fde68a',
          borderRadius: '12px',
          padding: '24px',
          textAlign: 'center'
        }}>
          <p style={{ color: '#92400e', fontWeight: 600, fontSize: '1rem', marginBottom: '12px' }}>
            {matchData.empty_state_message}
          </p>
          <button
            onClick={() => navigator.clipboard.writeText(window.location.origin)}
            style={{
              padding: '8px 16px',
              backgroundColor: '#b45309',
              color: '#fff',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: 600,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <Share2 size={15} /> {isHindi ? 'क्रिएटर्स को आमंत्रित करें' : 'Copy Invite Link'}
          </button>
        </div>
      ) : (
        <>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
            <div>
              <span style={{ fontSize: '0.95rem', fontWeight: 700, color: '#374151', marginRight: '10px' }}>
                {isHindi ? `मैच किए गए क्रिएटर्स (${matchData.count})` : `Matched Creators (${matchData.count})`}
              </span>
              <span style={{ fontSize: '0.8rem', color: '#059669', fontWeight: 600 }}>
                {isHindi ? `✓ सभी ${matchData.count} आपके ₹${matchData.budget.toLocaleString()} के बजट में हैं` : `✓ All ${matchData.count} fit within ₹${matchData.budget.toLocaleString()} budget`}
              </span>
            </div>

            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button
                onClick={handleBulkCopyDMs}
                disabled={bulkBusy}
                className="btn-outline"
                style={{ padding: '6px 12px', fontSize: '0.8rem', display: 'inline-flex', alignItems: 'center', gap: '5px' }}
              >
                {bulkCopied ? <CheckCircle2 size={14} color="#14532D" /> : <Copy size={14} />}
                {bulkCopied ? (isHindi ? 'सभी DM कॉपी हुए' : 'All DMs Copied') : (isHindi ? 'सभी DM कॉपी करें' : 'Copy All DMs')}
              </button>
              <button
                onClick={handleBulkContactAll}
                disabled={bulkBusy}
                className="btn-primary"
                style={{ padding: '6px 12px', fontSize: '0.8rem', display: 'inline-flex', alignItems: 'center', gap: '5px' }}
              >
                <CheckCircle2 size={14} />
                {isHindi ? 'सभी को ट्रैकर में जोड़ें' : 'Contact All'}
              </button>
            </div>
          </div>

          <div ref={cardsGridRef} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
            {matchData.creators.map(creator => (
              <div key={creator.creator_id} className="match-creator-card">
                <CreatorCard
                  creator={creator}
                  deliverable={matchData.deliverable}
                  briefId={matchData.brief_id}
                  shopName={matchData.shop_name}
                  city={matchData.city}
                  language={matchData.language}
                  category={matchData.category}
                  phone={shopPhone}
                  offer={briefDetails?.offer}
                  dateNeeded={briefDetails?.date_needed}
                  isHindi={isHindi}
                  syncVersion={syncVersion}
                />
              </div>
            ))}

            <div
              className="lr-card match-creator-card"
              style={{
                padding: '22px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '14px',
                backgroundColor: 'var(--bg-muted)',
                border: '1px solid var(--border-subtle)'
              }}
            >
              <div>
                <div style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--green-primary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '6px' }}>
                  {isHindi ? 'बजट सारांश' : 'Campaign Summary'}
                </div>
                <h3 className="lr-heading" style={{ margin: '0 0 8px 0', fontSize: '1.15rem', color: 'var(--text-primary)' }}>
                  {isHindi
                    ? `₹${Math.max(0, matchData.budget - matchData.total_cost).toLocaleString()} बजट बचत के साथ 5 क्रिएटर्स तैयार।`
                    : `5 creators matched with ₹${Math.max(0, matchData.budget - matchData.total_cost).toLocaleString()} under budget.`}
                </h3>
                <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                  {isHindi
                    ? 'प्रत्येक डील में 50/50 पेमेंट शर्तें और ASCI डील पैक शामिल है। संपर्क किए गए क्रिएटर्स ट्रैकर में सहेजे जाते हैं।'
                    : 'Every deal includes 50/50 payment terms and an ASCI deal pack PDF. Contacted creators appear in your tracker.'}
                </p>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <button
                  onClick={() => onGoToTracker(shopPhone)}
                  className="btn-primary"
                  style={{ width: '100%', padding: '10px 14px', fontSize: '0.86rem', justifyContent: 'center' }}
                >
                  <ClipboardList size={15} /> {isHindi ? 'अभियान ट्रैकर खोलें →' : 'Open Campaign Tracker →'}
                </button>
                <button
                  onClick={onBack}
                  className="btn-outline"
                  style={{ width: '100%', padding: '9px 14px', fontSize: '0.84rem', justifyContent: 'center' }}
                >
                  {isHindi ? 'बजट या शहर बदलें' : 'Adjust Brief / Budget'}
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
