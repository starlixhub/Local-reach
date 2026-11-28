import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MapPin, Smartphone } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

interface StreetScene2DFallbackProps {
  isHindi?: boolean;
}

const CartoonShopSVG: React.FC<{ variant: 'cloth' | 'grocery' | 'vegetable'; wiggling?: boolean }> = ({
  variant,
  wiggling
}) => {
  const awningColor = variant === 'grocery' ? '#B45309' : '#14532D';
  const stripeColor = variant === 'cloth' ? '#F59E0B' : '#FDE68A';

  return (
    <svg
      viewBox="0 0 240 160"
      style={{
        width: '100%',
        height: '150px',
        backgroundColor: '#F3F1EC',
        borderBottom: '1px solid #E5E2DC',
        transform: wiggling ? 'rotate(-2deg) scale(1.03)' : 'none',
        transition: 'transform 0.2s ease'
      }}
      aria-hidden="true"
    >
      {/* Sky & Clouds */}
      <rect width="240" height="160" fill="#FAFAF7" />
      <rect x="20" y="20" width="44" height="14" rx="7" fill="#E5E2DC" />
      <rect x="172" y="28" width="40" height="12" rx="6" fill="#E5E2DC" />

      {/* Ground */}
      <rect x="0" y="132" width="240" height="28" fill="#E5E0D5" />

      {/* Building Body */}
      <rect x="44" y="42" width="152" height="90" rx="4" fill="#FFFFFF" stroke="#D0CBC1" strokeWidth="2" />
      <rect x="44" y="34" width="152" height="12" rx="3" fill="#D6C7B2" />

      {/* Awning */}
      <path d="M36 68 L204 68 L212 86 L28 86 Z" fill={awningColor} />
      <rect x="74" y="68" width="24" height="18" fill={stripeColor} />
      <rect x="142" y="68" width="24" height="18" fill={stripeColor} />

      {/* Shop Door / Window */}
      <rect x="64" y="92" width="44" height="40" rx="2" fill="#F3F1EC" stroke="#D0CBC1" strokeWidth="1.5" />
      <rect x="122" y="92" width="56" height="28" rx="2" fill="#FFFBEB" stroke="#D0CBC1" strokeWidth="1.5" />

      {/* Variant Props */}
      {variant === 'cloth' && (
        <g>
          <rect x="128" y="98" width="10" height="22" rx="2" fill="#F59E0B" />
          <rect x="142" y="98" width="10" height="22" rx="2" fill="#14532D" />
          <rect x="156" y="98" width="10" height="22" rx="2" fill="#B45309" />
        </g>
      )}
      {variant === 'grocery' && (
        <g>
          <rect x="126" y="114" width="16" height="18" rx="2" fill="#D97706" />
          <rect x="146" y="118" width="16" height="14" rx="2" fill="#14532D" />
          <circle cx="168" cy="124" r="7" fill="#D6C7B2" />
        </g>
      )}
      {variant === 'vegetable' && (
        <g>
          <rect x="124" y="116" width="52" height="16" rx="2" fill="#92400E" />
          <circle cx="136" cy="114" r="6" fill="#15803D" />
          <circle cx="150" cy="114" r="6" fill="#DC2626" />
          <circle cx="164" cy="114" r="6" fill="#F59E0B" />
        </g>
      )}
    </svg>
  );
};

export const StreetScene2DFallback: React.FC<StreetScene2DFallbackProps> = ({ isHindi = false }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [wiggleVeg, setWiggleVeg] = useState(false);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.fallback-card').forEach((card) => {
        gsap.from(card, {
          y: 20,
          opacity: 0,
          duration: 0.5,
          ease: 'power2.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: card,
            start: 'top 88%',
            once: true
          }
        });
      });
    }, containerRef);
    return () => ctx.revert();
  }, []);

  const stops = [
    {
      id: 'cloth',
      variant: 'cloth' as const,
      name: 'Laxmi Textiles & Sarees',
      type: 'Cloth Store',
      city: 'Pune',
      needEn: 'Festive sarees and ethnic wear. Needs local Marathi Reels before wedding season.',
      needHi: 'त्योहारी साड़ियां और एथनिक वेयर। स्थानीय मराठी रील्स की तलाश में।'
    },
    {
      id: 'grocery',
      variant: 'grocery' as const,
      name: 'Deshmukh Kirana & General',
      type: 'Grocery Store',
      city: 'Nagpur',
      needEn: 'Neighborhood daily essentials. Too small for agencies, ready for local word-of-mouth.',
      needHi: 'मोहल्ले का किराना स्टोर। बड़ी एजेंसियों के बिना स्थानीय प्रचार की जरूरत।'
    },
    {
      id: 'vegetable',
      variant: 'vegetable' as const,
      name: 'Patil Fresh Produce',
      type: 'Vegetable Store',
      city: 'Nashik',
      needEn: 'Farm-fresh morning stock. Tap the cart to wiggle the fresh produce baskets!',
      needHi: 'ताजी सब्जियां और फल। टोकरियां हिलाने के लिए कार्ड पर टैप करें!'
    }
  ];

  return (
    <div ref={containerRef} style={{ maxWidth: '720px', margin: '0 auto', padding: '16px 16px 32px 16px', position: 'relative' }}>
      {/* Simplified Vertical Street Track with Footprints */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          left: '28px',
          width: '26px',
          backgroundColor: '#27272A',
          borderLeft: '3px solid #D4CFC5',
          borderRight: '3px solid #D4CFC5',
          zIndex: 1
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: '50%',
            transform: 'translateX(-50%)',
            width: '2px',
            backgroundImage: 'repeating-linear-gradient(to bottom, #F59E0B 0px, #F59E0B 20px, transparent 20px, transparent 44px)'
          }}
        />
      </div>

      {/* Shop Cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '28px', paddingLeft: '48px', position: 'relative', zIndex: 2 }}>
        {stops.map((stop) => (
          <article
            key={stop.id}
            className="fallback-card lr-card"
            onClick={() => {
              if (stop.variant === 'vegetable') {
                setWiggleVeg(true);
                setTimeout(() => setWiggleVeg(false), 350);
              }
            }}
            style={{ overflow: 'hidden', cursor: stop.variant === 'vegetable' ? 'pointer' : 'default' }}
          >
            <CartoonShopSVG variant={stop.variant} wiggling={stop.variant === 'vegetable' && wiggleVeg} />
            <div style={{ padding: '16px 18px' }}>
              <div style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--green-primary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '4px' }}>
                {stop.type}
              </div>
              <h3 className="lr-heading" style={{ fontSize: '1.15rem', marginBottom: '6px' }}>
                {stop.name}
              </h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '8px' }}>
                {isHindi ? stop.needHi : stop.needEn}
              </p>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                <MapPin size={12} color="#14532D" /> {stop.city}, Maharashtra
              </div>
            </div>
          </article>
        ))}

        {/* Midpoint Emotional Turn: Creator Filming */}
        <article
          className="fallback-card"
          style={{
            backgroundColor: '#FFFFFF',
            border: '2px solid var(--green-primary)',
            borderRadius: '16px',
            padding: '22px 20px',
            boxShadow: '0 8px 24px -6px rgba(20, 83, 45, 0.14)'
          }}
        >
          <span
            style={{
              display: 'inline-block',
              fontSize: '0.72rem',
              fontWeight: 700,
              backgroundColor: 'var(--amber-soft)',
              color: 'var(--amber-text)',
              border: '1px solid var(--amber-border)',
              padding: '3px 8px',
              borderRadius: '6px',
              marginBottom: '10px'
            }}
          >
            {isHindi ? 'असली जुड़ाव की कमी' : 'THE MISSING BRIDGE'}
          </span>

          <h3 className="lr-heading" style={{ fontSize: '1.3rem', marginBottom: '10px' }}>
            {isHindi
              ? 'दुकानें और क्रिएटर्स पास-पास हैं, लेकिन उन्हें जोड़ने वाला कोई नहीं था, LocalReach तक।'
              : 'Shops and creators exist side by side, nothing connects them until LocalReach.'}
          </h3>

          <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', lineHeight: 1.55, marginBottom: '12px' }}>
            {isHindi
              ? 'एक नैनो क्रिएटर अपने फोन और ट्राइपॉड के साथ ठीक बगल में रील बना रहा है। LocalReach उन्हें सेकंडों में जोड़ता है।'
              : 'Right outside the shop, a local nano creator films on a smartphone and tripod. LocalReach connects them in seconds.'}
          </p>

          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.82rem', fontWeight: 600, color: 'var(--green-primary)' }}>
            <Smartphone size={14} /> Instagram Reels · YouTube Shorts · WhatsApp Status
          </div>
        </article>
      </div>
    </div>
  );
};
