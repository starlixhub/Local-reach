import React, { useState } from 'react';
import { BriefForm } from '../components/BriefForm';
import { createBrief } from '../lib/api';
import type { Brief } from '../lib/data';

interface BriefPageProps {
  onSuccess: (briefId: string) => void;
  isHindi?: boolean;
}

export const BriefPage: React.FC<BriefPageProps> = ({ onSuccess, isHindi = false }) => {
  const [loading, setLoading] = useState(false);

  const handleFormSubmit = async (data: Omit<Brief, 'brief_id' | 'created_at' | 'status'>) => {
    setLoading(true);
    try {
      const res = await createBrief(data);
      onSuccess(res.brief_id);
    } catch (err) {
      console.error('Failed to create brief:', err);
      alert(isHindi ? 'ब्रीफ सहेजने में विफल। कृपया पुनः प्रयास करें।' : 'Failed to save brief. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '640px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#14532d', margin: '0 0 6px 0' }}>
          {isHindi ? 'अभियान ब्रीफ बनाएं (1 मिनट)' : 'Create Campaign Brief (1 Minute)'}
        </h2>
        <p style={{ color: '#6b7280', margin: 0, fontSize: '0.95rem' }}>
          {isHindi
            ? 'बताएं कि आप क्या बेचते हैं, आपका शहर और बजट। हमारा इंजन बिना किसी बिचौलिया कमीशन के 5 क्रिएटर्स तुरंत ढूंढता है।'
            : 'Tell us what you sell, your city, and your budget. Our engine matches 5 creators without human middleman markup.'}
        </p>
      </div>

      <BriefForm onSubmit={handleFormSubmit} loading={loading} isHindi={isHindi} />
    </div>
  );
};
