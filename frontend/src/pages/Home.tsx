import React from 'react';
import { ArrowRight, Store, Video, Sparkles, ShieldCheck } from 'lucide-react';

interface HomeProps {
  onNavigate: (page: string) => void;
  isHindi?: boolean;
  onToggleHindi?: () => void;
}

export const Home: React.FC<HomeProps> = ({ onNavigate, isHindi = false, onToggleHindi }) => {
  const content = {
    en: {
      badge: 'Campus to Cloud Hackathon · AWS Free Tier Build',
      headline: 'Find 5 local creators for your shop. In your language. In your budget.',
      subline: 'No agency. No big-brand price. Rs 5,000, 5 creators, 1 city.',
      ctaShop: 'I am a Shop Owner',
      ctaCreator: 'I am a Creator',
      trust: '✓ Seeded demo data across 6 Tier-2 cities · Deterministic zero-commission matching',
      card1Title: 'Zero-Middleman Matching',
      card1Desc: 'Directly match with local nano creators (1k–10k) in Indore, Coimbatore, Guwahati, Nagpur, Jaipur & Lucknow.',
      card2Title: 'Budget Guarantee',
      card2Desc: 'Deterministic rate engine ensures your 5 creator deals strictly fit within your ₹2,000, ₹5,000, or ₹10,000 budget.',
      card3Title: 'Ready-to-Send Deal Packs',
      card3Desc: 'Auto-generated regional pitch DMs and standardized terms (50/50 payment, ASCI compliance).'
    },
    hi: {
      badge: 'आईआईटी बॉम्बे टेकफेस्ट हैकाथॉन · AWS फ्री टियर प्रोजेक्ट',
      headline: 'अपनी दुकान के लिए 5 लोकल क्रिएटर्स ढूंढें। अपनी भाषा में। अपने बजट में।',
      subline: 'बिना किसी एजेंसी के। बिना लाखों के खर्च के। ₹5,000, 5 क्रिएटर्स, आपका शहर।',
      ctaShop: 'मैं दुकानदार हूँ (शॉप ब्रीफ)',
      ctaCreator: 'मैं क्रिएटर हूँ (रजिस्टर करें)',
      trust: '✓ 6 टीयर-2 शहरों का सत्यापित डेमो डेटा · बिना किसी कमीशन के सीधा संपर्क',
      card1Title: 'सीधा और पारदर्शी मैचिंग',
      card1Desc: 'इंदौर, कोयंबटूर, गुवाहाटी, नागपुर, जयपुर और लखनऊ के स्थानीय नैनो क्रिएटर्स से सीधा जुड़ें।',
      card2Title: 'बजट गारंटी',
      card2Desc: 'पारदर्शी रेट टेबल से तय करें कि 5 क्रिएटर्स का कुल खर्च ₹2,000, ₹5,000 या ₹10,000 के भीतर ही रहे।',
      card3Title: 'तैयार डील पैक और मेसेज',
      card3Desc: 'अपनी क्षेत्रीय भाषा में तैयार इंस्टाग्राम/व्हाट्सएप डीएम और एक-क्लिक में डील एग्रीमेंट।'
    }
  };

  const t = isHindi ? content.hi : content.en;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
      {/* Top Banner & Lang toggle */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{
          fontSize: '0.78rem',
          backgroundColor: '#fef3c7',
          color: '#92400e',
          padding: '4px 10px',
          borderRadius: '9999px',
          fontWeight: 600,
          display: 'flex',
          alignItems: 'center',
          gap: '6px'
        }}>
          <Sparkles size={13} /> {t.badge}
        </span>

        {onToggleHindi && (
          <button
            onClick={onToggleHindi}
            style={{
              background: 'none',
              border: '1px solid #d1d5db',
              borderRadius: '6px',
              padding: '4px 10px',
              fontSize: '0.8rem',
              cursor: 'pointer',
              fontWeight: 600,
              color: '#374151'
            }}
          >
            {isHindi ? '🌐 Switch to English' : '🇮🇳 हिंदी में देखें'}
          </button>
        )}
      </div>

      {/* Hero section */}
      <div style={{
        textAlign: 'center',
        padding: '36px 16px',
        backgroundColor: '#ffffff',
        borderRadius: '16px',
        border: '1px solid #e5e7eb',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.04)'
      }}>
        <h1 style={{
          fontSize: '2rem',
          fontWeight: 800,
          color: '#14532d',
          lineHeight: 1.25,
          marginBottom: '14px',
          maxWidth: '650px',
          marginLeft: 'auto',
          marginRight: 'auto'
        }}>
          {t.headline}
        </h1>

        <p style={{
          fontSize: '1.15rem',
          color: '#4b5563',
          maxWidth: '520px',
          margin: '0 auto 28px auto',
          lineHeight: 1.5
        }}>
          {t.subline}
        </p>

        <div style={{
          display: 'flex',
          justifyContent: 'center',
          gap: '14px',
          flexWrap: 'wrap',
          marginBottom: '24px'
        }}>
          <button
            onClick={() => onNavigate('brief')}
            style={{
              padding: '14px 24px',
              backgroundColor: '#14532d',
              color: '#ffffff',
              borderRadius: '10px',
              border: 'none',
              fontSize: '1rem',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              boxShadow: '0 4px 12px rgba(20, 83, 45, 0.25)'
            }}
          >
            <Store size={18} /> {t.ctaShop} <ArrowRight size={16} />
          </button>

          <button
            onClick={() => onNavigate('creator-register')}
            style={{
              padding: '14px 24px',
              backgroundColor: '#f3f4f6',
              color: '#1f2937',
              borderRadius: '10px',
              border: '1px solid #d1d5db',
              fontSize: '1rem',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            <Video size={18} color="#b45309" /> {t.ctaCreator}
          </button>
        </div>

        <div style={{
          fontSize: '0.85rem',
          color: '#059669',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '6px',
          fontWeight: 500
        }}>
          <ShieldCheck size={16} /> {t.trust}
        </div>
      </div>

      {/* Feature Value Props */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '16px' }}>
        <div style={{ padding: '20px', backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e5e7eb' }}>
          <div style={{ fontWeight: 700, color: '#14532d', marginBottom: '8px', fontSize: '1.05rem' }}>
            🏪 {t.card1Title}
          </div>
          <div style={{ fontSize: '0.9rem', color: '#6b7280', lineHeight: 1.4 }}>
            {t.card1Desc}
          </div>
        </div>

        <div style={{ padding: '20px', backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e5e7eb' }}>
          <div style={{ fontWeight: 700, color: '#b45309', marginBottom: '8px', fontSize: '1.05rem' }}>
            💰 {t.card2Title}
          </div>
          <div style={{ fontSize: '0.9rem', color: '#6b7280', lineHeight: 1.4 }}>
            {t.card2Desc}
          </div>
        </div>

        <div style={{ padding: '20px', backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e5e7eb' }}>
          <div style={{ fontWeight: 700, color: '#1e40af', marginBottom: '8px', fontSize: '1.05rem' }}>
            📄 {t.card3Title}
          </div>
          <div style={{ fontSize: '0.9rem', color: '#6b7280', lineHeight: 1.4 }}>
            {t.card3Desc}
          </div>
        </div>
      </div>
    </div>
  );
};
