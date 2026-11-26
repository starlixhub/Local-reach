import React, { useEffect, useState } from 'react';
import { getMatch, getStoredBrief } from '../lib/api';
import type { MatchResponse, Brief } from '../lib/data';
import { CreatorCard } from '../components/CreatorCard';
import { ArrowLeft, AlertCircle, Share2, ClipboardList } from 'lucide-react';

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

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '60px 20px' }}>
        <div style={{ fontSize: '1.2rem', fontWeight: 600, color: '#14532d', marginBottom: '10px' }}>
          {isHindi ? 'बजट के अनुसार 5 स्थानीय क्रिएटर्स खोज रहे हैं...' : 'Finding 5 local creators within your budget...'}
        </div>
        <div style={{ color: '#6b7280', fontSize: '0.9rem' }}>
          {isHindi ? 'पारदर्शी रेट टेबल और सटीक मैचिंग प्रगति पर है' : 'Running deterministic match & transparent rate table'}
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

  const shopPhone = briefDetails?.phone || '9826012345';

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

          <span style={{ fontSize: '0.82rem', color: '#6b7280' }}>
            Brief ID: <code style={{ backgroundColor: '#f3f4f6', padding: '2px 6px', borderRadius: '4px' }}>{matchData.brief_id}</code>
          </span>
        </div>
      </div>

      {/* Campaign Budget Summary Banner */}
      <div style={{
        backgroundColor: '#f0fdf4',
        border: '1px solid #bbf7d0',
        borderRadius: '12px',
        padding: '16px 20px',
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: '12px'
      }}>
        <div>
          <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 700, color: '#14532d' }}>
            {matchData.shop_name}
          </h2>
          <div style={{ fontSize: '0.85rem', color: '#166534', marginTop: '2px' }}>
            {matchData.city} · {matchData.language} · {matchData.category} ({matchData.deliverable})
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '0.75rem', color: '#166534', fontWeight: 600 }}>{isHindi ? 'कुल लागत' : 'Total Cost'}</div>
            <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#14532d' }}>
              ₹{matchData.total_cost.toLocaleString()}
            </div>
          </div>
          <div style={{ borderLeft: '1px solid #86efac', height: '30px' }} />
          <div>
            <div style={{ fontSize: '0.75rem', color: '#166534', fontWeight: 600 }}>{isHindi ? 'आपका बजट' : 'Your Budget'}</div>
            <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#047857' }}>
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
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.95rem', fontWeight: 700, color: '#374151' }}>
              {isHindi ? `मैच किए गए क्रिएटर्स (${matchData.count})` : `Matched Creators (${matchData.count})`}
            </span>
            <span style={{ fontSize: '0.8rem', color: '#059669', fontWeight: 600 }}>
              {isHindi ? `✓ सभी ${matchData.count} आपके ₹${matchData.budget.toLocaleString()} के बजट में हैं` : `✓ All ${matchData.count} fit within ₹${matchData.budget.toLocaleString()} budget`}
            </span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
            {matchData.creators.map(creator => (
              <CreatorCard
                key={creator.creator_id}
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
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
};
