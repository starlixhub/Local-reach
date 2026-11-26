import React, { useEffect, useState, useCallback } from 'react';
import { getTrackerData } from '../lib/api';
import type { TrackerResponse } from '../lib/data';
import { TrackerTable } from '../components/TrackerTable';
import { Phone, Search, RefreshCw, ArrowLeft } from 'lucide-react';

interface TrackerProps {
  initialPhone?: string;
  isHindi?: boolean;
  onNavigateHome?: () => void;
}

export const Tracker: React.FC<TrackerProps> = ({ initialPhone = '9826012345', isHindi = false, onNavigateHome }) => {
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
          <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#14532d', margin: '0 0 4px 0' }}>
            {isHindi ? 'अभियान ट्रैकर (बिना किसी लॉगिन के)' : 'Campaign Tracker (No Login)'}
          </h2>
          <p style={{ margin: 0, color: '#6b7280', fontSize: '0.9rem' }}>
            {isHindi
              ? 'अपना 10-अंकीय दुकानदार फोन नंबर दर्ज करें और रील की स्थिति व भुगतान प्रगति देखें।'
              : 'Enter your 10-digit shop phone number to see deliverables, post status, and payment progress.'}
          </p>
        </div>

        {onNavigateHome && (
          <button
            onClick={onNavigateHome}
            style={{
              background: 'none',
              border: 'none',
              color: '#14532d',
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
      <form onSubmit={handleSearch} style={{
        display: 'flex',
        gap: '10px',
        maxWidth: '480px',
        backgroundColor: '#ffffff',
        padding: '6px',
        borderRadius: '10px',
        border: '1px solid #d1d5db',
        boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', paddingLeft: '8px', color: '#9ca3af' }}>
          <Phone size={18} />
        </div>
        <input
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder={isHindi ? '10-अंकीय फोन नंबर दर्ज करें' : 'Enter 10-digit shop phone'}
          required
          style={{ flex: 1, border: 'none', outline: 'none', fontSize: '0.95rem' }}
        />
        <button
          type="submit"
          disabled={loading}
          style={{
            padding: '8px 16px',
            backgroundColor: '#14532d',
            color: '#ffffff',
            border: 'none',
            borderRadius: '6px',
            fontWeight: 600,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}
        >
          {loading ? <RefreshCw size={15} className="spin" /> : <Search size={15} />} {isHindi ? 'खोजें' : 'Look up'}
        </button>
      </form>

      {error && (
        <div style={{ padding: '12px', backgroundColor: '#fee2e2', color: '#b91c1c', borderRadius: '8px', fontSize: '0.9rem' }}>
          {error}
        </div>
      )}

      {trackerData && (
        <TrackerTable
          deals={trackerData.deals}
          summary={trackerData.summary}
          isHindi={isHindi}
          onRefresh={() => fetchTracker(phone)}
        />
      )}
    </div>
  );
};
