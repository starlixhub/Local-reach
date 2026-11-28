import React, { useState } from 'react';
import { CITIES, LANGUAGES, CATEGORIES, type Creator } from '../lib/data';

interface CreatorFormProps {
  onSubmit: (data: Partial<Creator>) => void;
  loading: boolean;
  isHindi?: boolean;
}

export const CreatorForm: React.FC<CreatorFormProps> = ({ onSubmit, loading, isHindi = false }) => {
  const [name, setName] = useState('');
  const [handle, setHandle] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState<(typeof CITIES)[number]>('Pune');
  const [language, setLanguage] = useState<(typeof LANGUAGES)[number]>('Marathi');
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
      setError(isHindi ? 'कृपया अपना पूरा नाम दर्ज करें।' : 'Please enter your full name.');
      return;
    }
    if (!handle.trim()) {
      setError(isHindi ? 'कृपया अपना इंस्टाग्राम या यूट्यूब हैंडल दर्ज करें।' : 'Please provide your Instagram or YouTube handle.');
      return;
    }
    if (followers < 1000 || followers > 100000) {
      setError(isHindi ? 'फॉलोअर्स की संख्या 1,000 से 100,000 के बीच होनी चाहिए।' : 'Followers count must be between 1,000 and 100,000 (Nano/Micro creator).');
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
    <form onSubmit={handleSubmit} className="lr-card" style={{
      padding: '24px',
      display: 'flex',
      flexDirection: 'column',
      gap: '16px'
    }}>
      {error && (
        <div style={{ padding: '10px 14px', backgroundColor: 'var(--error-bg)', color: 'var(--error-text)', border: '1px solid var(--error-border)', borderRadius: '8px', fontSize: '0.88rem' }}>
          {error}
        </div>
      )}

      <div className="lr-form-grid-2">
        <div>
          <label className="lr-label">
            {isHindi ? 'आपका नाम *' : 'Your Name *'}
          </label>
          <input
            type="text"
            className="lr-input"
            maxLength={80}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={isHindi ? 'उदा. प्रिया देशमुख' : 'e.g. Priya Deshmukh'}
            required
          />
        </div>

        <div>
          <label className="lr-label">
            {isHindi ? 'हैंडल / चैनल *' : 'Handle / Channel *'}
          </label>
          <input
            type="text"
            className="lr-input"
            maxLength={60}
            value={handle}
            onChange={(e) => setHandle(e.target.value)}
            placeholder="@yourhandle"
            required
          />
        </div>
      </div>

      <div className="lr-form-grid-2">
        <div>
          <label className="lr-label">
            {isHindi ? 'शहर *' : 'City *'}
          </label>
          <select
            className="lr-input"
            value={city}
            onChange={(e) => setCity(e.target.value as any)}
          >
            {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        <div>
          <label className="lr-label">
            {isHindi ? 'मुख्य भाषा *' : 'Primary Language *'}
          </label>
          <select
            className="lr-input"
            value={language}
            onChange={(e) => setLanguage(e.target.value as any)}
          >
            {LANGUAGES.map(l => <option key={l} value={l}>{l}</option>)}
          </select>
        </div>
      </div>

      <div className="lr-form-grid-2">
        <div>
          <label className="lr-label">
            {isHindi ? 'श्रेणी *' : 'Category *'}
          </label>
          <select
            className="lr-input"
            value={category}
            onChange={(e) => setCategory(e.target.value as any)}
          >
            {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
          </select>
        </div>

        <div>
          <label className="lr-label">
            {isHindi ? 'प्लेटफॉर्म' : 'Platform'}
          </label>
          <select
            className="lr-input"
            value={platform}
            onChange={(e) => setPlatform(e.target.value)}
          >
            <option value="Instagram">Instagram</option>
            <option value="YouTube">YouTube</option>
          </select>
        </div>
      </div>

      <div className="lr-form-grid-3">
        <div>
          <label className="lr-label">
            {isHindi ? 'फॉलोअर्स * (1k-100k)' : 'Followers * (1k-100k)'}
          </label>
          <input
            type="number"
            className="lr-input tabular-nums"
            min={1000}
            max={100000}
            value={followers}
            onChange={(e) => setFollowers(Number(e.target.value))}
            required
          />
        </div>

        <div>
          <label className="lr-label">
            {isHindi ? 'एंगेजमेंट %' : 'Engagement %'}
          </label>
          <input
            type="number"
            className="lr-input tabular-nums"
            step="0.1"
            min={0.5}
            max={25.0}
            value={engagement}
            onChange={(e) => setEngagement(Number(e.target.value))}
          />
        </div>

        <div>
          <label className="lr-label">
            {isHindi ? 'रील रेट (₹)' : 'Rate per Reel (₹)'}
          </label>
          <input
            type="number"
            className="lr-input tabular-nums"
            step={50}
            min={500}
            value={rateReel}
            onChange={(e) => setRateReel(Number(e.target.value))}
          />
        </div>
      </div>

      <div>
        <label className="lr-label">
          {isHindi ? 'फोन / व्हाट्सएप' : 'Phone / WhatsApp'}
        </label>
        <div className="lr-phone-group">
          <span className="lr-phone-prefix">+91</span>
          <input
            type="tel"
            maxLength={10}
            value={phone.replace(/^\+?91/, '')}
            onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
            placeholder="98000 00000"
            className="tabular-nums"
            style={{ flex: 1, padding: '11px 14px', border: 'none', outline: 'none', fontSize: '0.95rem', backgroundColor: 'transparent', color: 'var(--text-primary)' }}
          />
        </div>
      </div>

      <div>
        <label className="lr-label">
          {isHindi ? 'एक पंक्ति का बायो' : 'One-line Bio'}
        </label>
        <input
          type="text"
          className="lr-input"
          maxLength={160}
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          placeholder={isHindi ? 'उदा. पुणे की प्रसिद्ध स्ट्रीट फूड और कैफे की सैर' : 'e.g. Exploring FC Road & Camp street eats in Pune'}
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="btn-primary"
        style={{ width: '100%', marginTop: '4px' }}
      >
        {loading
          ? (isHindi ? 'पंजीकरण हो रहा है...' : 'Registering...')
          : (isHindi ? 'क्रिएटर के रूप में जुड़ें →' : 'Register as Creator →')}
      </button>
    </form>
  );
};
