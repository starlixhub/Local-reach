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
    <div style={{ maxWidth: '640px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#14532d', margin: '0 0 6px 0' }}>
          {isHindi ? 'क्रिएटर पंजीकरण (1 मिनट)' : 'Creator Registration (1 Minute)'}
        </h2>
        <p style={{ color: '#6b7280', margin: 0, fontSize: '0.95rem' }}>
          {isHindi
            ? 'शून्य-कमीशन डायरेक्टरी से जुड़ें। गारंटीशुदा भुगतान के साथ स्थानीय दुकानों द्वारा खोजे जाएं।'
            : 'Join the zero-commission directory. Get discovered by local shops with guaranteed paid deliverables.'}
        </p>
      </div>

      {registered ? (
        <div style={{
          backgroundColor: '#ffffff',
          borderRadius: '12px',
          padding: '32px 24px',
          textAlign: 'center',
          border: '1px solid #bbf7d0',
          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)'
        }}>
          <CheckCircle2 size={54} color="#15803d" style={{ marginBottom: '14px' }} />
          <h3 style={{ fontSize: '1.4rem', fontWeight: 700, color: '#14532d', margin: '0 0 8px 0' }}>
            {isHindi ? 'आप लाइव हैं!' : "You're Live!"}
          </h3>
          <p style={{ color: '#4b5563', fontSize: '1rem', maxWidth: '440px', margin: '0 auto 20px auto' }}>
            {isHindi ? 'स्वागत है' : 'Welcome'}, <strong>{registered.name}</strong> ({registered.handle})! {isHindi ? `आप अब हमारे ${registered.city} डायरेक्टरी में लाइव हैं और दुकानों के सर्च में तुरंत दिखाई देंगे।` : `You are now live in our ${registered.city} directory and will appear immediately in shop matches.`}
          </p>

          <div style={{
            backgroundColor: '#f9fafb',
            padding: '14px',
            borderRadius: '8px',
            display: 'inline-block',
            textAlign: 'left',
            marginBottom: '24px',
            fontSize: '0.9rem',
            color: '#374151'
          }}>
            <div>📍 <strong>{isHindi ? 'शहर:' : 'City:'}</strong> {registered.city}</div>
            <div>🗣️ <strong>{isHindi ? 'भाषा:' : 'Language:'}</strong> {registered.language}</div>
            <div>🏷️ <strong>{isHindi ? 'श्रेणी:' : 'Category:'}</strong> {registered.category}</div>
            <div>💰 <strong>{isHindi ? 'रील दर:' : 'Rate/Reel:'}</strong> ₹{registered.rate_reel}</div>
          </div>

          <div>
            <button
              onClick={onSuccess}
              style={{
                padding: '12px 24px',
                backgroundColor: '#14532d',
                color: '#ffffff',
                border: 'none',
                borderRadius: '8px',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              {isHindi ? 'अपनी प्रोफाइल के साथ मैच का परीक्षण करें' : 'Test matching with your profile'} <ArrowRight size={16} />
            </button>
          </div>
        </div>
      ) : (
        <CreatorForm onSubmit={handleSubmit} loading={loading} />
      )}
    </div>
  );
};
