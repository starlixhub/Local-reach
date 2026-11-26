import React, { useState } from 'react';
import { BriefForm } from '../components/BriefForm';
import { createBrief } from '../lib/api';
import type { Brief } from '../lib/data';

interface BriefPageProps {
  onSuccess: (briefId: string) => void;
}

export const BriefPage: React.FC<BriefPageProps> = ({ onSuccess }) => {
  const [loading, setLoading] = useState(false);

  const handleFormSubmit = async (data: Omit<Brief, 'brief_id' | 'created_at' | 'status'>) => {
    setLoading(true);
    try {
      const res = await createBrief(data);
      onSuccess(res.brief_id);
    } catch (err) {
      alert('Failed to save brief. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '640px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#14532d', margin: '0 0 6px 0' }}>
          Create Campaign Brief (1 Minute)
        </h2>
        <p style={{ color: '#6b7280', margin: 0, fontSize: '0.95rem' }}>
          Tell us what you sell, your city, and your budget. Our engine matches 5 creators without human middleman markup.
        </p>
      </div>

      <BriefForm onSubmit={handleFormSubmit} loading={loading} />
    </div>
  );
};
