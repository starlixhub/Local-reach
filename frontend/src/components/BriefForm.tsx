import React, { useState } from 'react';
import { CITIES, LANGUAGES, CATEGORIES, DELIVERABLES, type Brief } from '../lib/data';

interface BriefFormProps {
  onSubmit: (data: Omit<Brief, 'brief_id' | 'created_at' | 'status'>) => void;
  loading: boolean;
}

export const BriefForm: React.FC<BriefFormProps> = ({ onSubmit, loading }) => {
  const [shopName, setShopName] = useState('Indore Sweets & Namkeen');
  const [city, setCity] = useState<(typeof CITIES)[number]>('Indore');
  const [language, setLanguage] = useState<(typeof LANGUAGES)[number]>('Hindi');
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('Food');
  const [budget, setBudget] = useState<number>(5000);
  const [customBudget, setCustomBudget] = useState<string>('');
  const [isCustom, setIsCustom] = useState(false);
  const [deliverable, setDeliverable] = useState<(typeof DELIVERABLES)[number]>('Reel');
  const [dateNeeded, setDateNeeded] = useState('');
  const [offer, setOffer] = useState('Free sweets gift box + tasting for video feature');
  const [phone, setPhone] = useState('9826012345');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const finalBudget = isCustom ? Number(customBudget) : budget;
    if (!shopName.trim()) {
      setError('Please enter your shop or business name.');
      return;
    }
    if (!finalBudget || finalBudget < 2000) {
      setError('Minimum campaign budget is ₹2,000.');
      return;
    }
    if (!phone.trim()) {
      setError('Phone number is required to track your campaign.');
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
      phone: phone.trim()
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
      gap: '18px'
    }}>
      {error && (
        <div style={{ padding: '10px 14px', backgroundColor: '#fee2e2', color: '#b91c1c', borderRadius: '8px', fontSize: '0.9rem' }}>
          {error}
        </div>
      )}

      <div>
        <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: '#374151', marginBottom: '6px' }}>
          Shop / Business Name *
        </label>
        <input
          type="text"
          value={shopName}
          onChange={(e) => setShopName(e.target.value)}
          placeholder="e.g. Rameshwar Sarees"
          required
          style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #d1d5db', fontSize: '1rem', boxSizing: 'border-box' }}
        />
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
            Language *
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
            Product / Category *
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
            Deliverable Wanted
          </label>
          <select
            value={deliverable}
            onChange={(e) => setDeliverable(e.target.value as any)}
            style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #d1d5db', fontSize: '0.95rem', boxSizing: 'border-box', backgroundColor: '#fff' }}
          >
            {DELIVERABLES.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>
      </div>

      <div>
        <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: '#374151', marginBottom: '8px' }}>
          Total Campaign Budget * (Zero hidden cuts)
        </label>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginBottom: '8px' }}>
          {[2000, 5000, 10000].map(amt => (
            <button
              type="button"
              key={amt}
              onClick={() => { setBudget(amt); setIsCustom(false); }}
              style={{
                flex: '1',
                minWidth: '80px',
                padding: '10px',
                borderRadius: '8px',
                border: !isCustom && budget === amt ? '2px solid #14532d' : '1px solid #d1d5db',
                backgroundColor: !isCustom && budget === amt ? '#f0fdf4' : '#ffffff',
                color: !isCustom && budget === amt ? '#14532d' : '#374151',
                fontWeight: 600,
                cursor: 'pointer'
              }}
            >
              ₹{amt.toLocaleString()}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setIsCustom(true)}
            style={{
              padding: '10px 14px',
              borderRadius: '8px',
              border: isCustom ? '2px solid #14532d' : '1px solid #d1d5db',
              backgroundColor: isCustom ? '#f0fdf4' : '#ffffff',
              color: isCustom ? '#14532d' : '#374151',
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            Custom
          </button>
        </div>

        {isCustom && (
          <input
            type="number"
            min={2000}
            step={500}
            placeholder="Enter custom budget (min ₹2,000)"
            value={customBudget}
            onChange={(e) => setCustomBudget(e.target.value)}
            style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #d1d5db', fontSize: '1rem', boxSizing: 'border-box' }}
          />
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
        <div>
          <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: '#374151', marginBottom: '6px' }}>
            Date Needed By (Optional)
          </label>
          <input
            type="date"
            value={dateNeeded}
            onChange={(e) => setDateNeeded(e.target.value)}
            style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #d1d5db', fontSize: '0.9rem', boxSizing: 'border-box' }}
          />
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: '#374151', marginBottom: '6px' }}>
            Contact Phone / WhatsApp *
          </label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="10-digit number"
            required
            style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #d1d5db', fontSize: '0.95rem', boxSizing: 'border-box' }}
          />
        </div>
      </div>

      <div>
        <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: '#374151', marginBottom: '6px' }}>
          One-line Offer / Hook (Optional)
        </label>
        <input
          type="text"
          value={offer}
          onChange={(e) => setOffer(e.target.value)}
          placeholder="e.g. Free couple dinner + 10% coupon for your followers"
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
          boxShadow: '0 2px 4px rgba(20, 83, 45, 0.2)',
          transition: 'background-color 0.2s'
        }}
      >
        {loading ? 'Finding 5 Local Creators...' : 'Find 5 Creators in Seconds →'}
      </button>
    </form>
  );
};
