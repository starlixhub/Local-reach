import React, { useState } from 'react';
import { CITIES, LANGUAGES, CATEGORIES, type Creator } from '../lib/data';

interface CreatorFormProps {
  onSubmit: (data: Partial<Creator>) => void;
  loading: boolean;
}

export const CreatorForm: React.FC<CreatorFormProps> = ({ onSubmit, loading }) => {
  const [name, setName] = useState('');
  const [handle, setHandle] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState<(typeof CITIES)[number]>('Indore');
  const [language, setLanguage] = useState<(typeof LANGUAGES)[number]>('Hindi');
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('Food');
  const [platform, setPlatform] = useState('Instagram');
  const [followers, setFollowers] = useState<number>(3500);
  const [engagement, setEngagement] = useState<number>(4.2);
  const [rateReel, setRateReel] = useState<number>(1000);
  const [bio, setBio] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (!handle.trim()) {
      setError('Please provide your Instagram or YouTube handle.');
      return;
    }
    if (followers < 1000 || followers > 100000) {
      setError('Followers count must be between 1,000 and 100,000 (Nano/Micro creator).');
      return;
    }

    onSubmit({
      name: name.trim(),
      handle: handle.trim(),
      phone: phone.trim(),
      city,
      language,
      category,
      platform,
      followers: Number(followers),
      engagement_rate: Number(engagement),
      rate_reel: Number(rateReel),
      rate_story: Math.round(Number(rateReel) * 0.4),
      bio: bio.trim() || `Creator based in ${city}`
    });
  };

  return (
    <form onSubmit={handleSubmit} style={{
      backgroundColor: '#ffffff',
      borderRadius: '12px',
      padding: '24px',
      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)',
      border: '1px solid #e5e7eb',
      display: 'flex',
      flexDirection: 'column',
      gap: '16px'
    }}>
      {error && (
        <div style={{ padding: '10px 14px', backgroundColor: '#fee2e2', color: '#b91c1c', borderRadius: '8px', fontSize: '0.9rem' }}>
          {error}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
        <div>
          <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: '#374151', marginBottom: '6px' }}>
            Your Name *
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Ramesh Patel"
            required
            style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #d1d5db', fontSize: '0.95rem', boxSizing: 'border-box' }}
          />
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: '#374151', marginBottom: '6px' }}>
            Handle / Channel *
          </label>
          <input
            type="text"
            value={handle}
            onChange={(e) => setHandle(e.target.value)}
            placeholder="@yourhandle"
            required
            style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #d1d5db', fontSize: '0.95rem', boxSizing: 'border-box' }}
          />
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
        <div>
          <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: '#374151', marginBottom: '6px' }}>
            City *
          </label>
          <select
            value={city}
            onChange={(e) => setCity(e.target.value as any)}
            style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #d1d5db', fontSize: '0.95rem', boxSizing: 'border-box', backgroundColor: '#fff' }}
          >
            {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: '#374151', marginBottom: '6px' }}>
            Primary Language *
          </label>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value as any)}
            style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #d1d5db', fontSize: '0.95rem', boxSizing: 'border-box', backgroundColor: '#fff' }}
          >
            {LANGUAGES.map(l => <option key={l} value={l}>{l}</option>)}
          </select>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
        <div>
          <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: '#374151', marginBottom: '6px' }}>
            Category *
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as any)}
            style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #d1d5db', fontSize: '0.95rem', boxSizing: 'border-box', backgroundColor: '#fff' }}
          >
            {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
          </select>
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: '#374151', marginBottom: '6px' }}>
            Platform
          </label>
          <select
            value={platform}
            onChange={(e) => setPlatform(e.target.value)}
            style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #d1d5db', fontSize: '0.95rem', boxSizing: 'border-box', backgroundColor: '#fff' }}
          >
            <option value="Instagram">Instagram</option>
            <option value="YouTube">YouTube</option>
          </select>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px' }}>
        <div>
          <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#374151', marginBottom: '6px' }}>
            Followers * (1k–100k)
          </label>
          <input
            type="number"
            min={1000}
            max={100000}
            value={followers}
            onChange={(e) => setFollowers(Number(e.target.value))}
            required
            style={{ width: '100%', padding: '9px 10px', borderRadius: '8px', border: '1px solid #d1d5db', fontSize: '0.9rem', boxSizing: 'border-box' }}
          />
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#374151', marginBottom: '6px' }}>
            Engagement %
          </label>
          <input
            type="number"
            step="0.1"
            min={0.5}
            max={25.0}
            value={engagement}
            onChange={(e) => setEngagement(Number(e.target.value))}
            style={{ width: '100%', padding: '9px 10px', borderRadius: '8px', border: '1px solid #d1d5db', fontSize: '0.9rem', boxSizing: 'border-box' }}
          />
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#374151', marginBottom: '6px' }}>
            Your Rate/Reel (₹)
          </label>
          <input
            type="number"
            step={50}
            min={500}
            value={rateReel}
            onChange={(e) => setRateReel(Number(e.target.value))}
            style={{ width: '100%', padding: '9px 10px', borderRadius: '8px', border: '1px solid #d1d5db', fontSize: '0.9rem', boxSizing: 'border-box' }}
          />
        </div>
      </div>

      <div>
        <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: '#374151', marginBottom: '6px' }}>
          Phone / WhatsApp (Optional)
        </label>
        <input
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="+91 98000 00000"
          style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #d1d5db', fontSize: '0.95rem', boxSizing: 'border-box' }}
        />
      </div>

      <div>
        <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: '#374151', marginBottom: '6px' }}>
          One-line Bio
        </label>
        <input
          type="text"
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          placeholder="e.g. Local Indore foodie exploring hidden street carts & sweets"
          style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #d1d5db', fontSize: '0.9rem', boxSizing: 'border-box' }}
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        style={{
          marginTop: '6px',
          padding: '14px',
          backgroundColor: '#14532d',
          color: '#ffffff',
          fontWeight: 700,
          fontSize: '1.05rem',
          borderRadius: '8px',
          border: 'none',
          cursor: loading ? 'not-allowed' : 'pointer',
          boxShadow: '0 2px 4px rgba(20, 83, 45, 0.2)'
        }}
      >
        {loading ? 'Registering...' : 'Register as Creator (Free) →'}
      </button>
    </form>
  );
};
