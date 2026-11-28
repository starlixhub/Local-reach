import React, { useState } from 'react';
import { CreatorForm } from '../components/CreatorForm';
import { registerCreator } from '../lib/api';
import type { Creator } from '../lib/data';
import { CheckCircle2, ArrowRight } from 'lucide-react';

interface CreatorRegisterPageProps {
  onSuccess: () => void;
  isHindi?: boolean;
}

export const CreatorRegisterPage: React.FC<CreatorRegisterPageProps> = ({ onSuccess, isHindi = false }) => {
  const [loading, setLoading] = useState(false);
  const [registered, setRegistered] = useState<Creator | null>(null);

  const handleSubmit = async (data: Partial<Creator>) => {
    setLoading(true);
    try {
      const res = await registerCreator(data);
      setRegistered(res.creator);
    } catch (err) {
      console.error('Failed to register creator:', err);
      alert(isHindi ? 'पंजीकरण करने में विफल। कृपया अपने इनपुट की जाँच करें।' : 'Failed to register. Please check your inputs.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '640px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '18px' }}>
      <div>
        <h2 className="lr-heading" style={{ fontSize: '1.65rem', margin: '0 0 6px 0' }}>
          {isHindi ? 'क्रिएटर पंजीकरण' : 'Creator Registration'}
        </h2>
        <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '0.94rem', lineHeight: 1.5 }}>
          {isHindi
            ? 'शून्य-कमीशन डायरेक्टरी से जुड़ें। तय दरों पर स्थानीय दुकानों के लिए रील बनाएं।'
            : 'Join the zero-commission directory and get discovered by local shops at your own fixed rate.'}
        </p>
      </div>

      {registered ? (
        <div className="lr-card" style={{
          padding: '32px 24px',
          textAlign: 'center',
          border: '1px solid var(--green-border)'
        }}>
          <CheckCircle2 size={54} color="#15803d" style={{ marginBottom: '14px' }} />
          <h3 style={{ fontSize: '1.4rem', fontWeight: 700, color: '#14532d', margin: '0 0 8px 0' }}>
            {isHindi ? 'आप लाइव हैं!' : "You're Live!"}
          </h3>
          <p style={{ color: '#4b5563', fontSize: '1rem', maxWidth: '440px', margin: '0 auto 20px auto' }}>
            {isHindi ? 'स्वागत है' : 'Welcome'}, <strong>{registered.name}</strong> ({registered.handle})! {isHindi ? `आप अब हमारे ${registered.city} डायरेक्टरी में लाइव हैं और दुकानों के सर्च में तुरंत दिखाई देंगे।` : `You are now live in our ${registered.city} directory and will appear immediately in shop matches.`}
          </p>

          <div style={{
            backgroundColor: 'var(--bg-canvas)',
            padding: '16px 20px',
            borderRadius: '10px',
            border: '1px solid var(--border-subtle)',
            display: 'inline-block',
            textAlign: 'left',
            marginBottom: '24px',
            fontSize: '0.9rem',
            color: 'var(--text-secondary)',
            lineHeight: 1.7
          }}>
            <div><strong>{isHindi ? 'शहर:' : 'City:'}</strong> {registered.city}</div>
            <div><strong>{isHindi ? 'भाषा:' : 'Language:'}</strong> {registered.language}</div>
            <div><strong>{isHindi ? 'श्रेणी:' : 'Category:'}</strong> {registered.category}</div>
            <div><strong>{isHindi ? 'रील दर:' : 'Rate/Reel:'}</strong> ₹{registered.rate_reel}</div>
          </div>

          <div>
            <button
              onClick={onSuccess}
              className="btn-primary"
            >
              {isHindi ? 'अपनी प्रोफाइल के साथ मैच का परीक्षण करें' : 'Test matching with your profile'} <ArrowRight size={16} />
            </button>
          </div>
        </div>
      ) : (
        <CreatorForm onSubmit={handleSubmit} loading={loading} isHindi={isHindi} />
      )}
    </div>
  );
};
