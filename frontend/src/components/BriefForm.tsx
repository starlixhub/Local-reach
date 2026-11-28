import React, { useState } from 'react';
import { CITIES, LANGUAGES, CATEGORIES, DELIVERABLES, type Brief } from '../lib/data';
import { DEFAULT_DEMO_PHONE } from '../lib/api';
import { ArrowRight } from 'lucide-react';

interface BriefFormProps {
  onSubmit: (data: Omit<Brief, 'brief_id' | 'created_at' | 'status'>) => void;
  loading: boolean;
  isHindi?: boolean;
}

export const BriefForm: React.FC<BriefFormProps> = ({ onSubmit, loading, isHindi = false }) => {
  const [shopName, setShopName] = useState('');
  const [city, setCity] = useState<(typeof CITIES)[number]>('Pune');
  const [language, setLanguage] = useState<(typeof LANGUAGES)[number]>('Marathi');
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('Food');
  const [budget, setBudget] = useState<number>(5000);
  const [customBudget, setCustomBudget] = useState<string>('');
  const [isCustom, setIsCustom] = useState(false);
  const [deliverable, setDeliverable] = useState<(typeof DELIVERABLES)[number]>('Reel');
  const [dateNeeded, setDateNeeded] = useState('');
  const [offer, setOffer] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');

  // 1-Tap Demo Auto-Fill helper
  const handleLoadDemoValues = () => {
    setShopName('Pune Katta & Misal House');
    setCity('Pune');
    setLanguage('Marathi');
    setCategory('Food');
    setBudget(5000);
    setIsCustom(false);
    setDeliverable('Reel');
    setOffer('Free Special Puneri Misal thali + tasting voucher');
    setPhone(DEFAULT_DEMO_PHONE);
    setError('');
  };

  const todayStr = new Date().toISOString().split('T')[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const finalBudget = isCustom ? Number(customBudget) : budget;
    if (!shopName.trim()) {
      setError(isHindi ? 'कृपया अपनी दुकान या व्यवसाय का नाम दर्ज करें।' : 'Please enter your shop or business name.');
      return;
    }
    if (!finalBudget || finalBudget < 2000) {
      setError(isHindi ? 'न्यूनतम अभियान बजट ₹2,000 है।' : 'Minimum campaign budget is ₹2,000.');
      return;
    }
    const phoneDigits = phone.replace(/\D/g, '').slice(-10);
    if (phoneDigits.length !== 10) {
      setError(isHindi ? 'कृपया मान्य 10-अंकीय फोन नंबर दर्ज करें।' : 'Please enter a valid 10-digit phone number.');
      return;
    }

    onSubmit({
      shop_name: shopName.trim(),
      city,
      language,
      category,
      budget: finalBudget,
      deliverable_type: deliverable,
      date_needed: dateNeeded,
      offer: offer.trim(),
      phone: phoneDigits
    });
  };

  return (
    <form onSubmit={handleSubmit} className="lr-card" style={{
      padding: '24px',
      display: 'flex',
      flexDirection: 'column',
      gap: '18px'
    }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingBottom: '12px',
        borderBottom: '1px solid var(--border-subtle)'
      }}>
        <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
          {isHindi ? 'दुकान विवरण' : 'Shop Details'}
        </span>
        <button
          type="button"
          onClick={handleLoadDemoValues}
          style={{
            backgroundColor: 'var(--amber-soft)',
            color: 'var(--amber-text)',
            border: '1px solid var(--amber-border)',
            borderRadius: '8px',
            padding: '5px 11px',
            fontSize: '0.78rem',
            fontWeight: 600,
            cursor: 'pointer'
          }}
        >
          {isHindi ? 'डेमो डेटा भरें' : 'Fill Sample Brief'}
        </button>
      </div>

      {error && (
        <div style={{ padding: '10px 14px', backgroundColor: 'var(--error-bg)', color: 'var(--error-text)', border: '1px solid var(--error-border)', borderRadius: '8px', fontSize: '0.88rem' }}>
          {error}
        </div>
      )}

      <div>
        <label className="lr-label">
          {isHindi ? 'दुकान / ब्रांड का नाम *' : 'Shop / Business Name *'}
        </label>
        <input
          type="text"
          className="lr-input"
          value={shopName}
          onChange={(e) => setShopName(e.target.value)}
          maxLength={80}
          placeholder={isHindi ? 'उदा. पुणे कट्टा किंवा चितळे बंधू' : 'e.g. Pune Katta or Chitale Bandhu'}
          required
        />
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
            {isHindi ? 'भाषा *' : 'Language *'}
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
            {isHindi ? 'उत्पाद / श्रेणी *' : 'Product / Category *'}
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
            {isHindi ? 'प्रकार' : 'Deliverable'}
          </label>
          <select
            className="lr-input"
            value={deliverable}
            onChange={(e) => setDeliverable(e.target.value as any)}
          >
            {DELIVERABLES.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>
      </div>

      <div>
        <label className="lr-label">
          {isHindi ? 'कुल अभियान बजट *' : 'Campaign Budget *'}
        </label>
        <div className="budget-grid" style={{ marginBottom: isCustom ? '10px' : 0 }}>
          {[2000, 5000, 10000].map(amt => {
            const selected = !isCustom && budget === amt;
            return (
              <button
                type="button"
                key={amt}
                className="tabular-nums"
                onClick={() => { setBudget(amt); setIsCustom(false); }}
                style={{
                  padding: '10px 8px',
                  borderRadius: '10px',
                  border: selected ? '1.5px solid var(--green-primary)' : '1px solid var(--border-strong)',
                  backgroundColor: selected ? 'var(--green-soft)' : '#FFFFFF',
                  color: selected ? 'var(--green-primary)' : 'var(--text-primary)',
                  fontWeight: 600,
                  fontSize: '0.92rem',
                  cursor: 'pointer'
                }}
              >
                ₹{amt.toLocaleString()}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setIsCustom(true)}
            style={{
              padding: '10px 8px',
              borderRadius: '10px',
              border: isCustom ? '1.5px solid var(--green-primary)' : '1px solid var(--border-strong)',
              backgroundColor: isCustom ? 'var(--green-soft)' : '#FFFFFF',
              color: isCustom ? 'var(--green-primary)' : 'var(--text-primary)',
              fontWeight: 600,
              fontSize: '0.92rem',
              cursor: 'pointer'
            }}
          >
            {isHindi ? 'अन्य' : 'Custom'}
          </button>
        </div>

        {isCustom && (
          <input
            type="number"
            className="lr-input tabular-nums"
            min={2000}
            step={500}
            placeholder={isHindi ? 'कस्टम बजट दर्ज करें (कम से कम ₹2,000)' : 'Enter custom budget (min ₹2,000)'}
            value={customBudget}
            onChange={(e) => setCustomBudget(e.target.value)}
          />
        )}
      </div>

      <div className="lr-form-grid-2">
        <div>
          <label className="lr-label">
            {isHindi ? 'अपेक्षित तारीख' : 'Date Needed'}
          </label>
          <input
            type="date"
            className="lr-input tabular-nums"
            min={todayStr}
            value={dateNeeded}
            onChange={(e) => setDateNeeded(e.target.value)}
          />
        </div>

        <div>
          <label className="lr-label">
            {isHindi ? 'दुकानदार फोन / व्हाट्सएप *' : 'Contact Phone / WhatsApp *'}
          </label>
          <div className="lr-phone-group">
            <span className="lr-phone-prefix">+91</span>
            <input
              type="tel"
              maxLength={10}
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
              placeholder="10-digit number"
              required
              className="tabular-nums"
              style={{ flex: 1, padding: '11px 14px', border: 'none', outline: 'none', fontSize: '0.95rem', backgroundColor: 'transparent', color: 'var(--text-primary)' }}
            />
          </div>
        </div>
      </div>

      <div>
        <label className="lr-label">
          {isHindi ? 'विशेष ऑफर / हुक' : 'One-line Offer'}
        </label>
        <input
          type="text"
          className="lr-input"
          maxLength={140}
          value={offer}
          onChange={(e) => setOffer(e.target.value)}
          placeholder={isHindi ? 'उदा. वीडियो के लिए मुफ्त डिनर + फॉलोअर्स के लिए 10% कूपन' : 'e.g. Free couple dinner + 10% coupon for your followers'}
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="btn-primary"
        style={{ width: '100%', marginTop: '4px' }}
      >
        {loading
          ? (isHindi ? '5 स्थानीय क्रिएटर्स खोज रहे हैं...' : 'Finding 5 Local Creators...')
          : (isHindi ? '5 क्रिएटर्स खोजें' : 'Find 5 Creators')}
        {!loading && <ArrowRight size={17} />}
      </button>
    </form>
  );
};
