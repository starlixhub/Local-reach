import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, ArrowDown, Store, Video, MapPin, CheckCircle2, Smartphone } from 'lucide-react';
import { detectDeviceCapability } from '../lib/deviceCapability';
import { StreetScene2DFallback } from '../components/StreetScene2DFallback';

gsap.registerPlugin(ScrollTrigger);

const StreetScene3D = lazy(() =>
  import('../components/StreetScene3D').then((m) => ({ default: m.StreetScene3D }))
);

interface HomeProps {
  onNavigate: (page: 'home' | 'brief' | 'results' | 'creator-register' | 'tracker') => void;
  isHindi?: boolean;
}

interface StoryBeat {
  id: string;
  minP: number;
  maxP: number;
  side: 'left' | 'right' | 'center';
  eyebrow: string;
  title: string;
  descEn: string;
  descHi: string;
  meta: string;
}

const STORY_BEATS: StoryBeat[] = [
  {
    id: 'cloth',
    minP: 0.12,
    maxP: 0.27,
    side: 'right',
    eyebrow: '1 of 5 · THE INVISIBLE SHOP',
    title: 'Laxmi Textiles & Sarees',
    descEn: 'Diwali stock is packed and ready in Pune. No agency picks up a ₹5,000 call.',
    descHi: 'पुणे में दिवाली का स्टॉक तैयार है। लेकिन ₹5,000 के बजट में कोई एजेंसी कॉल नहीं उठाती।',
    meta: 'Pune · Marathi · ₹5,000 Budget'
  },
  {
    id: 'grocery',
    minP: 0.28,
    maxP: 0.43,
    side: 'left',
    eyebrow: '2 of 5 · THE WORD-OF-MOUTH CEILING',
    title: 'Deshmukh Kirana & General',
    descEn: '200 families on this lane know them. 20,000 neighbors two streets away do not.',
    descHi: 'इस गली के 200 परिवार इन्हें जानते हैं। दो गली दूर के 20,000 पड़ोसी नहीं जानते।',
    meta: 'Nagpur · Marathi · ₹2,500 Budget'
  },
  {
    id: 'vegetable',
    minP: 0.44,
    maxP: 0.59,
    side: 'right',
    eyebrow: '3 of 5 · PERISHABLE URGENCY',
    title: 'Patil Fresh Produce',
    descEn: 'Fresh harvest arrives at 6 AM. Without local eyeballs, half sits unsold.',
    descHi: 'सुबह 6 बजे ताजा माल आता है। स्थानीय प्रचार के बिना आधा बिना बिके रह जाता है।',
    meta: 'Nashik · Marathi · Fresh Produce'
  },
  {
    id: 'creator',
    minP: 0.60,
    maxP: 0.76,
    side: 'center',
    eyebrow: '4 of 5 · THE TURNING POINT',
    title: 'Two lanes over, Priya D. has 4,200 local followers and a ₹950 Reel rate.',
    descEn: 'Shops and creators exist side by side. Until LocalReach, nothing connected them.',
    descHi: 'दो गली आगे प्रिया डी. के 4,200 स्थानीय फॉलोअर्स हैं। LocalReach से पहले उन्हें जोड़ने वाला कोई नहीं था।',
    meta: '4,200 followers · 4.5% engagement · Matched in 5 seconds'
  },
  {
    id: 'payoff',
    minP: 0.77,
    maxP: 0.89,
    side: 'center',
    eyebrow: '5 of 5 · THE PAYOFF',
    title: '5 local creators matched in 5 seconds. ₹4,750 total.',
    descEn: 'Ready Marathi DM, 50/50 payment terms, and ASCI deal pack with zero middleman markup.',
    descHi: 'तैयार मराठी डीएम, 50/50 पेमेंट शर्तें और ASCI डील पैक, बिना किसी बिचौलिए के।',
    meta: '5 Matched Creators · Ready to Launch'
  }
];

export const Home: React.FC<HomeProps> = ({ onNavigate, isHindi = false }) => {
  const [capability] = useState(() => detectDeviceCapability());
  const [sceneReady, setSceneReady] = useState(false);
  const [loadPct, setLoadPct] = useState(0);
  const [scrollP, setScrollP] = useState(0);
  const [interactionHint, setInteractionHint] = useState<string>('');
  const [showStepsDrawer, setShowStepsDrawer] = useState(false);

  const pageRootRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const scrollProgressRef = useRef<number>(0);

  useEffect(() => {
    if (!capability.shouldUse3D || sceneReady) return;
    const interval = setInterval(() => {
      setLoadPct((prev) => (prev < 92 ? prev + 8 : prev));
    }, 120);
    return () => clearInterval(interval);
  }, [capability.shouldUse3D, sceneReady]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.hero-animate', {
        y: 20,
        opacity: 0,
        duration: 0.65,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform'
      });
    }, heroRef);
    return () => ctx.revert();
  }, []);

  // Drive 3D camera spline across 0% -> 100% of the ENTIRE landing page
  useEffect(() => {
    if (!capability.shouldUse3D || !pageRootRef.current) return;

    const trigger = ScrollTrigger.create({
      trigger: pageRootRef.current,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 1.2,
      onUpdate: (self) => {
        const p = self.progress;
        scrollProgressRef.current = p;
        setScrollP(p);
      }
    });

    return () => {
      trigger.kill();
    };
  }, [capability.shouldUse3D]);

  // Smoothly interpolate beat card opacity (fade in/out over 0.035 progress window)
  const getBeatOpacity = (b: StoryBeat) => {
    const fade = 0.035;
    if (scrollP < b.minP - fade || scrollP > b.maxP + fade) return 0;
    if (scrollP < b.minP) return Math.max(0, (scrollP - (b.minP - fade)) / fade);
    if (scrollP > b.maxP) return Math.max(0, 1 - (scrollP - b.maxP) / fade);
    return 1;
  };

  const t = isHindi
    ? {
        eyebrow: 'भारत स्थानीय क्रिएटर नेटवर्क · ₹5,000 अभियान',
        headline: 'अपनी दुकान के लिए 5 स्थानीय क्रिएटर्स खोजें। अपनी भाषा में। अपने बजट में।',
        subline:
          'बिना किसी एजेंसी कमीशन के। बिना बड़े ब्रांड के खर्च के। बस आपका शहर, आपकी भाषा, आपका बजट।',
        ctaShop: 'शॉप ब्रीफ पोस्ट करें',
        ctaCreator: 'क्रिएटर के रूप में जुड़ें',
        scrollHint: 'नीचे स्क्रॉल करें और भारतीय बाजार की गली में चलें',
        loadingText: 'गली तैयार हो रही है...',
        endEyebrow: 'गली का अंत · आपका अभियान यहाँ से शुरू होता है',
        endTitle: '60 सेकंड में अपना स्थानीय अभियान शुरू करें',
        endSub: 'दुकान के ब्रीफ से लेकर क्रिएटर मैच, डील पैक और पेमेंट ट्रैकिंग तक सब एक ही जगह।',
        step1Title: '1. शॉप ब्रीफ (1 मिनट)',
        step1Desc: 'शहर, भाषा, श्रेणी और ₹2,000-₹10,000 बजट चुनें। कोई लॉगिन नहीं।',
        step2Title: '2. 5 सटीक मैच (5 सेकंड)',
        step2Desc: 'पारदर्शी रेट कार्ड यह सुनिश्चित करता है कि कुल खर्च आपके बजट के भीतर रहे।',
        step3Title: '3. डील पैक और ट्रैकर',
        step3Desc: 'एक क्लिक में मराठी डीएम कॉपी करें, ASCI पीडीएफ डाउनलोड करें और रील ट्रैक करें।',
        credit: 'PBR टेक्सचर और HDRI: Poly Haven (CC0 1.0 पब्लिक डोमेन लाइसेंस) · ओपन-सोर्स और शून्य AI-जनित कला।'
      }
    : {
        eyebrow: 'BHARAT CREATOR NETWORK · ₹5,000 CAMPAIGNS',
        headline: 'Find 5 local creators for your shop. In your language. In your budget.',
        subline:
          'No agency markup. No big-brand price floors. Just your city, your language, your budget.',
        ctaShop: 'Post a Shop Brief',
        ctaCreator: 'Register as Creator',
        scrollHint: 'Scroll down to walk down the Indian street',
        loadingText: 'Getting the street ready...',
        endEyebrow: 'END OF THE STREET · START YOUR CAMPAIGN',
        endTitle: 'Launch your local campaign in 60 seconds.',
        endSub: 'From shop brief to creator match, deal pack PDF, and live payment tracking in one place.',
        step1Title: '1. Post a Brief (1 min)',
        step1Desc: 'Pick your city, language, category, and ₹2,000-₹10,000 budget.',
        step2Title: '2. Match 5 Creators (5s)',
        step2Desc: 'Deterministic matching and transparent rate cards keep total spend inside budget.',
        step3Title: '3. Deal Pack & Track',
        step3Desc: 'Copy ready regional DMs, download ASCI-compliant PDFs, and track reels by phone.',
        credit: 'Realistic PBR textures & outdoor HDRI by Poly Haven (CC0 1.0 Universal Public Domain) · 100% open-source, zero AI-generated art.'
      };

  return (
    <div ref={pageRootRef} style={{ width: '100%', position: 'relative' }}>
      {/* ===================================================
          PERSISTENT FULL-PAGE 3D BACKDROP (0% -> 100% Scroll)
          =================================================== */}
      {capability.shouldUse3D && (
        <div
          aria-label="Interactive 3D Indian Street Backdrop"
          style={{
            position: 'fixed',
            inset: 0,
            width: '100vw',
            height: '100vh',
            zIndex: 0,
            backgroundColor: '#EAE4D7'
          }}
        >
          {!sceneReady && (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                zIndex: 20,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: '#FAFAF7',
                gap: '12px'
              }}
            >
              <div
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: '1.35rem',
                  fontWeight: 600,
                  color: 'var(--green-primary)'
                }}
              >
                {t.loadingText} {loadPct}%
              </div>
              <div
                style={{
                  width: '220px',
                  height: '6px',
                  backgroundColor: '#E5E2DC',
                  borderRadius: '999px',
                  overflow: 'hidden'
                }}
              >
                <div
                  style={{
                    width: `${loadPct}%`,
                    height: '100%',
                    backgroundColor: '#14532D',
                    transition: 'width 0.15s ease'
                  }}
                />
              </div>
            </div>
          )}

          <Suspense fallback={null}>
            <StreetScene3D
              scrollProgressRef={scrollProgressRef}
              onReady={() => {
                setLoadPct(100);
                setSceneReady(true);
              }}
              onSelectInteractive={(label) => {
                setInteractionHint(label);
                setTimeout(() => setInteractionHint(''), 1800);
              }}
            />
          </Suspense>

          {/* Smooth Scroll-Interpolated Story Beat Cards */}
          {STORY_BEATS.map((beat) => {
            const opacity = getBeatOpacity(beat);
            if (opacity <= 0.01) return null;
            const slideOffset = (1 - opacity) * 18;
            return (
              <div
                key={beat.id}
                style={{
                  position: 'fixed',
                  bottom: '28px',
                  left: beat.side === 'left' ? '28px' : beat.side === 'center' ? '50%' : 'auto',
                  right: beat.side === 'right' ? '28px' : 'auto',
                  transform:
                    beat.side === 'center'
                      ? `translate3d(-50%, ${slideOffset}px, 0)`
                      : `translate3d(0, ${slideOffset}px, 0)`,
                  opacity,
                  maxWidth: beat.side === 'center' ? '540px' : '380px',
                  width: 'calc(100% - 32px)',
                  backgroundColor: 'rgba(255, 255, 255, 0.96)',
                  border: beat.id === 'creator' ? '2px solid #14532D' : '1px solid var(--border-subtle)',
                  borderRadius: '16px',
                  padding: '20px 22px',
                  boxShadow: '0 14px 36px -8px rgba(24, 24, 27, 0.2)',
                  zIndex: 15,
                  pointerEvents: opacity > 0.5 ? 'auto' : 'none',
                  willChange: 'opacity, transform'
                }}
              >
                <span
                  style={{
                    display: 'inline-block',
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    letterSpacing: '0.06em',
                    color: beat.id === 'creator' ? 'var(--amber-text)' : 'var(--green-primary)',
                    backgroundColor: beat.id === 'creator' ? 'var(--amber-soft)' : 'var(--green-soft)',
                    border: beat.id === 'creator' ? '1px solid var(--amber-border)' : '1px solid var(--green-border)',
                    padding: '3px 9px',
                    borderRadius: '6px',
                    marginBottom: '8px'
                  }}
                >
                  {beat.eyebrow}
                </span>

                <h3 className="lr-heading" style={{ fontSize: '1.25rem', marginBottom: '6px' }}>
                  {beat.title}
                </h3>

                <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', lineHeight: 1.55, marginBottom: '10px' }}>
                  {isHindi ? beat.descHi : beat.descEn}
                </p>

                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-muted)' }}>
                  {beat.id === 'creator' ? <Smartphone size={13} color="#14532D" /> : <MapPin size={13} color="#14532D" />}
                  <span>{beat.meta}</span>
                </div>
              </div>
            );
          })}

          {/* End of Road Docked Action Bar in 3D Mode (Sits cleanly at bottom without hiding wall content!) */}
          {(() => {
            const endCtaOpacity = Math.max(0, Math.min(1, (scrollP - 0.88) / 0.04));
            if (endCtaOpacity <= 0.01) return null;
            const slideOffset = (1 - endCtaOpacity) * 20;
            return (
              <div
                style={{
                  position: 'fixed',
                  bottom: '105px',
                  left: '50%',
                  transform: `translate3d(-50%, ${slideOffset}px, 0)`,
                  opacity: endCtaOpacity,
                  maxWidth: '820px',
                  width: 'calc(100% - 32px)',
                  backgroundColor: 'rgba(255, 255, 255, 0.96)',
                  border: '1.5px solid #14532D',
                  borderRadius: '16px',
                  padding: '14px 22px',
                  boxShadow: '0 16px 36px -8px rgba(24, 24, 27, 0.22)',
                  zIndex: 15,
                  pointerEvents: endCtaOpacity > 0.5 ? 'auto' : 'none',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '12px'
                }}
              >
                <div style={{ textAlign: 'left', minWidth: '220px' }}>
                  <span
                    style={{
                      display: 'inline-block',
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      letterSpacing: '0.06em',
                      color: 'var(--green-primary)',
                      backgroundColor: 'var(--green-soft)',
                      border: '1px solid var(--green-border)',
                      padding: '2px 8px',
                      borderRadius: '6px',
                      marginBottom: '3px'
                    }}
                  >
                    {t.endEyebrow}
                  </span>
                  <h3 className="lr-heading" style={{ fontSize: '1.12rem', margin: 0, color: 'var(--text-primary)' }}>
                    {t.endTitle}
                  </h3>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '2px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span>{isHindi ? '1 मिनट ब्रीफ · 5 सेकंड मैच · ASCI डील पैक' : '1 min brief · 5s match · ASCI deal pack'}</span>
                    <button
                      type="button"
                      onClick={() => setShowStepsDrawer(!showStepsDrawer)}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: 'var(--green-primary)',
                        fontWeight: 600,
                        cursor: 'pointer',
                        padding: 0,
                        textDecoration: 'underline',
                        fontSize: '0.78rem'
                      }}
                    >
                      {showStepsDrawer ? (isHindi ? 'विवरण छिपाएं ▴' : 'Hide steps ▴') : (isHindi ? '3 चरण देखें ▾' : 'View 3 steps ▾')}
                    </button>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <button type="button" onClick={() => onNavigate('brief')} className="btn-primary" style={{ padding: '8px 16px', fontSize: '0.86rem' }}>
                    <Store size={15} />
                    {t.ctaShop}
                    <ArrowRight size={15} />
                  </button>

                  <button type="button" onClick={() => onNavigate('creator-register')} className="btn-amber" style={{ padding: '8px 15px', fontSize: '0.86rem' }}>
                    <Video size={15} />
                    {t.ctaCreator}
                  </button>
                </div>

                {/* Optional Expandable 3-Step Preview */}
                {showStepsDrawer && (
                  <div
                    style={{
                      width: '100%',
                      marginTop: '8px',
                      paddingTop: '12px',
                      borderTop: '1px solid var(--border-subtle)',
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                      gap: '10px',
                      textAlign: 'left'
                    }}
                  >
                    <div style={{ padding: '10px 12px', borderRadius: '10px', backgroundColor: 'var(--bg-canvas)' }}>
                      <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--green-primary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <CheckCircle2 size={14} /> {t.step1Title}
                      </div>
                      <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', margin: '4px 0 0 0', lineHeight: 1.4 }}>{t.step1Desc}</p>
                    </div>

                    <div style={{ padding: '10px 12px', borderRadius: '10px', backgroundColor: 'var(--bg-canvas)' }}>
                      <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--green-primary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <CheckCircle2 size={14} /> {t.step2Title}
                      </div>
                      <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', margin: '4px 0 0 0', lineHeight: 1.4 }}>{t.step2Desc}</p>
                    </div>

                    <div style={{ padding: '10px 12px', borderRadius: '10px', backgroundColor: 'var(--bg-canvas)' }}>
                      <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--green-primary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <CheckCircle2 size={14} /> {t.step3Title}
                      </div>
                      <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', margin: '4px 0 0 0', lineHeight: 1.4 }}>{t.step3Desc}</p>
                    </div>
                  </div>
                )}
              </div>
            );
          })()}

          {/* Micro-interaction Toast */}
          {interactionHint && (
            <div
              style={{
                position: 'fixed',
                top: '84px',
                right: '24px',
                backgroundColor: '#14532D',
                color: '#FFFFFF',
                padding: '6px 14px',
                borderRadius: '999px',
                fontSize: '0.8rem',
                fontWeight: 600,
                zIndex: 20
              }}
            >
              {interactionHint}
            </div>
          )}
        </div>
      )}

      {/* ===================================================
          FOREGROUND CONTENT OVER 3D WORLD (Zero Blank Space)
          =================================================== */}
      <div style={{ position: 'relative', zIndex: 2, pointerEvents: 'none' }}>
        {/* HERO SECTION */}
        <section
          ref={heroRef}
          style={{
            minHeight: capability.shouldUse3D ? '88vh' : 'auto',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '32px 20px'
          }}
        >
          <div
            style={{
              pointerEvents: 'auto',
              maxWidth: '880px',
              width: '100%',
              margin: '0 auto',
              padding: capability.shouldUse3D ? '40px 28px' : '28px 16px',
              borderRadius: '24px',
              backgroundColor: capability.shouldUse3D ? 'rgba(250, 250, 247, 0.9)' : 'transparent',
              border: capability.shouldUse3D ? '1px solid rgba(229, 226, 220, 0.9)' : 'none',
              boxShadow: capability.shouldUse3D ? '0 20px 50px -12px rgba(24, 24, 27, 0.14)' : 'none',
              textAlign: 'center'
            }}
          >
            <div
              className="hero-animate"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '6px 14px',
                borderRadius: '999px',
                backgroundColor: 'var(--amber-soft)',
                border: '1px solid var(--amber-border)',
                color: 'var(--amber-text)',
                fontSize: '0.78rem',
                fontWeight: 700,
                letterSpacing: '0.04em',
                marginBottom: '20px'
              }}
            >
              <MapPin size={14} /> {t.eyebrow}
            </div>

            <h1
              className="lr-display hero-animate"
              style={{
                fontSize: 'clamp(2.1rem, 5vw, 3.45rem)',
                maxWidth: '800px',
                margin: '0 auto 16px auto'
              }}
            >
              {t.headline}
            </h1>

            <p
              className="hero-animate"
              style={{
                fontSize: 'clamp(1rem, 1.9vw, 1.15rem)',
                color: 'var(--text-secondary)',
                lineHeight: 1.65,
                maxWidth: '640px',
                margin: '0 auto 28px auto'
              }}
            >
              {t.subline}
            </p>

            <div
              className="hero-animate"
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'center',
                gap: '14px',
                marginBottom: '22px'
              }}
            >
              <button type="button" onClick={() => onNavigate('brief')} className="btn-primary">
                <Store size={18} />
                {t.ctaShop}
                <ArrowRight size={17} />
              </button>

              <button type="button" onClick={() => onNavigate('creator-register')} className="btn-amber">
                <Video size={18} />
                {t.ctaCreator}
              </button>
            </div>

            <div
              className="hero-animate"
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '6px',
                color: 'var(--text-muted)',
                fontSize: '0.82rem',
                fontWeight: 600,
                letterSpacing: '0.02em'
              }}
            >
              <span>{t.scrollHint}</span>
              <ArrowDown size={16} color="#14532D" />
            </div>
          </div>
        </section>

        {/* 3D SCROLL RUNWAY (Extended runway so camera moves gently and slowly per scroll) */}
        {capability.shouldUse3D ? (
          <div style={{ height: '590vh', pointerEvents: 'none' }} aria-hidden="true" />
        ) : (
          <section aria-label="2D Street Story Fallback" style={{ pointerEvents: 'auto' }}>
            <StreetScene2DFallback isHindi={isHindi} />
          </section>
        )}

        {/* 2D FALLBACK END OF ROAD CTA (Only for low-power mobile fallback without 3D canvas) */}
        {!capability.shouldUse3D && (
          <section
            style={{
              maxWidth: '960px',
              margin: '0 auto',
              padding: '32px 20px 56px 20px',
              textAlign: 'center',
              pointerEvents: 'auto'
            }}
          >
            <div
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.94)',
                border: '1px solid var(--border-subtle)',
                borderRadius: '20px',
                padding: '40px 24px',
                boxShadow: '0 16px 40px -8px rgba(24, 24, 27, 0.14)'
              }}
            >
              <span
                style={{
                  fontSize: '0.76rem',
                  fontWeight: 700,
                  letterSpacing: '0.06em',
                  color: 'var(--green-primary)',
                  textTransform: 'uppercase'
                }}
              >
                {t.endEyebrow}
              </span>

              <h2
                className="lr-display"
                style={{
                  fontSize: 'clamp(1.7rem, 3.8vw, 2.5rem)',
                  margin: '12px auto 12px auto',
                  maxWidth: '680px'
                }}
              >
                {t.endTitle}
              </h2>

              <p
                style={{
                  color: 'var(--text-secondary)',
                  fontSize: '1rem',
                  maxWidth: '580px',
                  margin: '0 auto 32px auto',
                  lineHeight: 1.6
                }}
              >
                {t.endSub}
              </p>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                  gap: '16px',
                  marginBottom: '32px',
                  textAlign: 'left'
                }}
              >
                <div className="lr-card" style={{ padding: '20px', backgroundColor: 'var(--bg-canvas)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', color: 'var(--green-primary)' }}>
                    <CheckCircle2 size={18} />
                    <strong style={{ fontSize: '0.96rem' }}>{t.step1Title}</strong>
                  </div>
                  <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>{t.step1Desc}</p>
                </div>

                <div className="lr-card" style={{ padding: '20px', backgroundColor: 'var(--bg-canvas)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', color: 'var(--green-primary)' }}>
                    <CheckCircle2 size={18} />
                    <strong style={{ fontSize: '0.96rem' }}>{t.step2Title}</strong>
                  </div>
                  <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>{t.step2Desc}</p>
                </div>

                <div className="lr-card" style={{ padding: '20px', backgroundColor: 'var(--bg-canvas)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', color: 'var(--green-primary)' }}>
                    <CheckCircle2 size={18} />
                    <strong style={{ fontSize: '0.96rem' }}>{t.step3Title}</strong>
                  </div>
                  <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>{t.step3Desc}</p>
                </div>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '14px' }}>
                <button type="button" onClick={() => onNavigate('brief')} className="btn-primary">
                  <Store size={18} />
                  {t.ctaShop}
                  <ArrowRight size={17} />
                </button>

                <button type="button" onClick={() => onNavigate('creator-register')} className="btn-amber">
                  <Video size={18} />
                  {t.ctaCreator}
                </button>
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
