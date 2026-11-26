import React from 'react';
import { ArrowRight, Store, Video, Sparkles, ShieldCheck } from 'lucide-react';

interface HomeProps {
  onNavigate: (page: string) => void;
  isHindi?: boolean;
}

export const Home: React.FC<HomeProps> = ({ onNavigate, isHindi = false }) => {
  const content = {
    en: {
      badge: 'Campus to Cloud Hackathon · AWS Free Tier Architecture',
      headline: 'Find 5 local creators for your shop. In your language. In your budget.',
      subline: 'No agency markup. No big-brand pricing. ₹5,000, 5 nano creators, 1 city.',
      ctaShop: 'I am a Shop Owner',
      ctaCreator: 'I am a Creator',
      trust: '✓ Seeded demo data across 6 Tier-2 cities · Guaranteed zero-commission deterministic matching',
      card1Title: 'Zero-Middleman Matching',
      card1Desc: 'Directly match with local nano creators (1k–10k) in Indore, Coimbatore, Guwahati, Nagpur, Jaipur & Lucknow.',
      card2Title: 'Budget Guarantee',
      card2Desc: 'Transparent rate cards ensure all 5 creator deals strictly fit inside your ₹2,000, ₹5,000, or ₹10,000 budget.',
      card3Title: 'Ready-to-Send Deal Packs',
      card3Desc: 'Auto-generated regional pitch DMs and standard micro-contracts (50/50 payment, ASCI compliance).'
    },
    hi: {
      badge: 'आईआईटी बॉम्बे टेकफेस्ट हैकाथॉन · AWS फ्री टियर प्रोजेक्ट',
      headline: 'अपनी दुकान के लिए 5 स्थानीय क्रिएटर्स खोजें। अपनी भाषा में। अपने बजट में।',
      subline: 'बिना किसी एजेंसी कमीशन के। बिना लाखों के खर्च के। ₹5,000, 5 क्रिएटर्स, आपका शहर।',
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
    <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
      {/* Top Badge */}
      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <span className="badge-gold">
          <Sparkles size={13} color="var(--accent-gold)" /> {t.badge}
        </span>
      </div>

      {/* Hero section */}
      <div className="parchment-card" style={{
        textAlign: 'center',
        padding: '42px 24px',
        backgroundColor: '#FFFFFF',
        borderRadius: '16px'
      }}>
        <h1 className="editorial-title">
          {t.headline}
        </h1>

        <p className="editorial-subhead">
          {t.subline}
        </p>

        <div style={{
          display: 'flex',
          justifyContent: 'center',
          gap: '14px',
          flexWrap: 'wrap',
          marginBottom: '26px'
        }}>
          <button
            onClick={() => onNavigate('brief')}
            className="btn-botanical"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '0.98rem'
            }}
          >
            <Store size={18} /> {t.ctaShop} <ArrowRight size={16} />
          </button>

          <button
            onClick={() => onNavigate('creator-register')}
            className="btn-parchment"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '0.98rem'
            }}
          >
            <Video size={18} color="var(--accent-gold)" /> {t.ctaCreator}
          </button>
        </div>

        <div style={{
          fontSize: '0.82rem',
          color: 'var(--botanical-primary)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '6px',
          fontWeight: 500,
          textAlign: 'center',
          flexWrap: 'wrap'
        }}>
          <ShieldCheck size={16} color="var(--botanical-primary)" /> {t.trust}
        </div>
      </div>

      {/* Feature Value Props Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px' }}>
        <div className="parchment-card" style={{ padding: '22px' }}>
          <div style={{ fontWeight: 700, color: 'var(--botanical-dark)', marginBottom: '8px', fontSize: '1.02rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
            🏪 {t.card1Title}
          </div>
          <div style={{ fontSize: '0.9rem', color: 'var(--ink-muted)', lineHeight: 1.5 }}>
            {t.card1Desc}
          </div>
        </div>

        <div className="parchment-card" style={{ padding: '22px' }}>
          <div style={{ fontWeight: 700, color: 'var(--accent-gold)', marginBottom: '8px', fontSize: '1.02rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
            💰 {t.card2Title}
          </div>
          <div style={{ fontSize: '0.9rem', color: 'var(--ink-muted)', lineHeight: 1.5 }}>
            {t.card2Desc}
          </div>
        </div>

        <div className="parchment-card" style={{ padding: '22px' }}>
          <div style={{ fontWeight: 700, color: 'var(--ink-charcoal)', marginBottom: '8px', fontSize: '1.02rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
            📄 {t.card3Title}
          </div>
          <div style={{ fontSize: '0.9rem', color: 'var(--ink-muted)', lineHeight: 1.5 }}>
            {t.card3Desc}
          </div>
        </div>
      </div>
    </div>
  );
};
