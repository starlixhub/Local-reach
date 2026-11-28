import React, { useEffect, useState, useCallback } from 'react';
import { DEFAULT_DEMO_PHONE, getTrackerData } from '../lib/api';
import type { TrackerResponse } from '../lib/data';
import { TrackerTable } from '../components/TrackerTable';
import { Phone, Search, ArrowLeft } from 'lucide-react';

interface TrackerProps {
  initialPhone?: string;
  isHindi?: boolean;
  onNavigateHome?: () => void;
}

export const Tracker: React.FC<TrackerProps> = ({ initialPhone = DEFAULT_DEMO_PHONE, isHindi = false, onNavigateHome }) => {
  const [phone, setPhone] = useState(initialPhone);
  const [loading, setLoading] = useState(false);
  const [trackerData, setTrackerData] = useState<TrackerResponse | null>(null);
  const [error, setError] = useState('');

  const fetchTracker = useCallback(async (targetPhone: string) => {
    if (!targetPhone.trim()) return;
    setLoading(true);
    setError('');
    try {
      const data = await getTrackerData(targetPhone.trim());
      setTrackerData(data);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to fetch campaign tracking data';
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTracker(initialPhone);
  }, [fetchTracker, initialPhone]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchTracker(phone);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
        <div>
          <h2 className="lr-heading" style={{ fontSize: '1.65rem', margin: '0 0 4px 0' }}>
            {isHindi ? 'अभियान ट्रैकर' : 'Campaign Tracker'}
          </h2>
          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
            {isHindi
              ? 'अपना 10-अंकीय दुकानदार फोन नंबर दर्ज करें और रील की स्थिति व भुगतान प्रगति देखें।'
              : 'Enter your 10-digit shop phone number to track deliverables, live links, and 50/50 payouts.'}
          </p>
        </div>

        {onNavigateHome && (
          <button
            onClick={onNavigateHome}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--green-primary)',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              cursor: 'pointer',
              fontWeight: 600,
              fontSize: '0.9rem'
            }}
          >
            <ArrowLeft size={16} /> {isHindi ? 'नया अभियान' : 'New Campaign'}
          </button>
        )}
      </div>

      {/* Phone lookup bar */}
      <form onSubmit={handleSearch} className="lr-phone-group" style={{ maxWidth: '480px', padding: '4px 4px 4px 0' }}>
        <span className="lr-phone-prefix" style={{ gap: '6px', margin: '-4px 0 -4px 0' }}>
          <Phone size={14} /> +91
        </span>
        <input
          type="tel"
          maxLength={10}
          value={phone}
          onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
          placeholder={isHindi ? '10-अंकीय फोन नंबर दर्ज करें' : '10-digit shop phone'}
          required
          className="tabular-nums"
          style={{ flex: 1, border: 'none', outline: 'none', fontSize: '0.95rem', padding: '8px 12px', backgroundColor: 'transparent', color: 'var(--text-primary)' }}
        />
        <button
          type="submit"
          disabled={loading}
          className="btn-primary"
          style={{ padding: '8px 16px', fontSize: '0.88rem', borderRadius: '8px' }}
        >
          <Search size={14} /> {isHindi ? 'खोजें' : 'Look up'}
        </button>
      </form>

      {error && (
        <div style={{ padding: '12px', backgroundColor: '#fee2e2', color: '#b91c1c', borderRadius: '8px', fontSize: '0.9rem' }}>
          {error}
        </div>
      )}

      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }} aria-busy="true">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '12px' }}>
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="skeleton-block" style={{ height: '72px' }} />
            ))}
          </div>
          <div className="skeleton-block" style={{ height: '180px' }} />
        </div>
      ) : (
        trackerData && (
          <TrackerTable
            deals={trackerData.deals}
            summary={trackerData.summary}
            isHindi={isHindi}
            onRefresh={() => fetchTracker(phone)}
            onNewCampaign={onNavigateHome}
          />
        )
      )}
    </div>
  );
};
