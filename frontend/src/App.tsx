import { useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './App.css';
import { Home } from './pages/Home';
import { BriefPage } from './pages/Brief';
import { ResultsPage } from './pages/Results';
import { CreatorRegisterPage } from './pages/CreatorRegister';
import { Tracker } from './pages/Tracker';
import { Languages, Check } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

type PageName = 'home' | 'brief' | 'results' | 'creator-register' | 'tracker';

export function App() {
  const [currentPage, setCurrentPage] = useState<PageName>('home');
  const [currentBriefId, setCurrentBriefId] = useState<string>('');
  const [trackerPhone, setTrackerPhone] = useState<string>('9826012345');
  const [isHindi, setIsHindi] = useState<boolean>(false);

  const lenisRef = useRef<Lenis | null>(null);
  const mainRef = useRef<HTMLElement>(null);

  // Initialize site-wide Lenis smooth scroll synced with GSAP ScrollTrigger
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.4
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Subtle page transition on route switch
  useEffect(() => {
    if (mainRef.current) {
      gsap.fromTo(
        mainRef.current,
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: 0.3, ease: 'power2.out', clearProps: 'transform' }
      );
    }
    ScrollTrigger.refresh();
  }, [currentPage]);

  const navigateTo = (page: PageName) => {
    setCurrentPage(page);
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: false });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleBriefCreated = (briefId: string) => {
    setCurrentBriefId(briefId);
    navigateTo('results');
  };

  const handleGoToTracker = (phone: string) => {
    setTrackerPhone(phone);
    navigateTo('tracker');
  };

  const isShopJourney = currentPage === 'brief' || currentPage === 'results' || currentPage === 'tracker';
  const journeySteps = [
    { key: 'brief', label: isHindi ? '1. शॉप ब्रीफ' : '1. Shop Brief', active: currentPage === 'brief', done: currentPage === 'results' || currentPage === 'tracker' },
    { key: 'results', label: isHindi ? '2. 5 क्रिएटर मैच' : '2. Match & Deal Pack', active: currentPage === 'results', done: currentPage === 'tracker' },
    { key: 'tracker', label: isHindi ? '3. अभियान ट्रैकर' : '3. Campaign Tracker', active: currentPage === 'tracker', done: false }
  ];

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: 'var(--bg-canvas)' }}>
      {/* Clean SaaS Navigation Header */}
      <header
        style={{
          backgroundColor: '#FFFFFF',
          borderBottom: '1px solid var(--border-subtle)',
          position: 'sticky',
          top: 0,
          zIndex: 50
        }}
      >
        <div
          style={{
            maxWidth: '1120px',
            margin: '0 auto',
            padding: '12px 18px',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px'
          }}
        >
          {/* Brand Logo */}
          <div
            onClick={() => navigateTo('home')}
            style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}
          >
            <img
              src="/logo.png"
              alt="LocalReach"
              style={{
                width: '34px',
                height: '34px',
                borderRadius: '50%',
                objectFit: 'contain',
                display: 'block'
              }}
            />
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '2px' }}>
              <span style={{ fontFamily: 'var(--font-display)', fontSize: '1.3rem', fontWeight: 700, letterSpacing: '-0.02em', color: 'var(--text-primary)' }}>
                Local
              </span>
              <span style={{ fontFamily: 'var(--font-display)', fontSize: '1.3rem', fontWeight: 500, letterSpacing: '-0.01em', color: 'var(--amber-hover)' }}>
                Reach
              </span>
            </div>
          </div>

          {/* Figma-Style Clean Nav Links */}
          <nav className="nav-scroll" aria-label="Primary Navigation" style={{ gap: '4px' }}>
            {[
              { id: 'home' as PageName, label: isHindi ? 'होम' : 'Home', isActive: currentPage === 'home' },
              { id: 'brief' as PageName, label: isHindi ? 'शॉप ब्रीफ' : 'Shop Brief', isActive: currentPage === 'brief' || currentPage === 'results' },
              { id: 'tracker' as PageName, label: isHindi ? 'ट्रैकर' : 'Tracker', isActive: currentPage === 'tracker' },
              { id: 'creator-register' as PageName, label: isHindi ? 'क्रिएटर जुड़ें' : 'For Creators', isActive: currentPage === 'creator-register' }
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateTo(item.id)}
                className={`figma-nav-link ${item.isActive ? 'active' : ''}`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Right Actions: Outline Language Toggle + Solid Figma-Style CTA */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <button
              type="button"
              onClick={() => setIsHindi(!isHindi)}
              className="btn-outline"
              style={{
                padding: '7px 13px',
                fontSize: '0.84rem',
                borderRadius: '8px',
                gap: '6px'
              }}
              title="Toggle English / Hindi"
            >
              <Languages size={14} color="#14532D" />
              {isHindi ? 'English' : 'हिंदी'}
            </button>

            <button
              type="button"
              onClick={() => navigateTo('brief')}
              className="btn-primary"
              style={{
                padding: '8px 16px',
                fontSize: '0.86rem',
                borderRadius: '8px'
              }}
            >
              {isHindi ? 'ब्रीफ बनाएं' : 'Post a Brief'}
            </button>
          </div>
        </div>

        {/* Cohesive Journey Stepper for Shop Flow */}
        {isShopJourney && (
          <div
            style={{
              backgroundColor: 'var(--bg-muted)',
              borderTop: '1px solid var(--border-subtle)',
              padding: '10px 18px'
            }}
          >
            <div
              style={{
                maxWidth: '1120px',
                margin: '0 auto',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexWrap: 'wrap',
                gap: '12px'
              }}
            >
              {journeySteps.map((step, idx) => (
                <div key={step.key} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <button
                    type="button"
                    disabled={step.key === 'results' && !currentBriefId}
                    onClick={() => {
                      if (step.key === 'brief') navigateTo('brief');
                      else if (step.key === 'results' && currentBriefId) navigateTo('results');
                      else if (step.key === 'tracker') navigateTo('tracker');
                    }}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      background: 'none',
                      border: 'none',
                      padding: '2px 6px',
                      cursor: step.key === 'results' && !currentBriefId ? 'default' : 'pointer',
                      fontSize: '0.82rem',
                      fontWeight: step.active ? 700 : 500,
                      color: step.active
                        ? 'var(--green-primary)'
                        : step.done
                        ? 'var(--text-primary)'
                        : 'var(--text-muted)'
                    }}
                  >
                    {step.done && <Check size={14} color="#14532D" />}
                    <span>{step.label}</span>
                  </button>
                  {idx < journeySteps.length - 1 && (
                    <span style={{ color: 'var(--border-strong)', fontSize: '0.85rem' }}>/</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </header>

      {/* Main Content Area */}
      <main
        ref={mainRef}
        style={{
          width: '100%',
          maxWidth: currentPage === 'home' ? '100%' : '1040px',
          margin: '0 auto',
          padding: currentPage === 'home' ? '0' : '32px 18px 56px 18px',
          flex: 1
        }}
      >
        {currentPage === 'home' && <Home onNavigate={navigateTo} isHindi={isHindi} />}
        {currentPage === 'brief' && <BriefPage onSuccess={handleBriefCreated} isHindi={isHindi} />}
        {currentPage === 'results' && (
          <ResultsPage
            briefId={currentBriefId}
            isHindi={isHindi}
            onBack={() => navigateTo('brief')}
            onGoToTracker={handleGoToTracker}
          />
        )}
        {currentPage === 'tracker' && (
          <Tracker
            initialPhone={trackerPhone}
            isHindi={isHindi}
            onNavigateHome={() => navigateTo('brief')}
          />
        )}
        {currentPage === 'creator-register' && (
          <CreatorRegisterPage onSuccess={() => navigateTo('brief')} isHindi={isHindi} />
        )}
      </main>

      {/* Clean Editorial Footer */}
      <footer
        style={{
          position: 'relative',
          zIndex: 5,
          borderTop: '1px solid var(--border-subtle)',
          backgroundColor: '#FFFFFF',
          padding: '24px 18px',
          textAlign: 'center',
          fontSize: '0.82rem',
          color: 'var(--text-muted)'
        }}
      >
        <div style={{ maxWidth: '1120px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <div style={{ color: 'var(--text-secondary)' }}>
            <strong style={{ color: 'var(--text-primary)' }}>LocalReach</strong>. Connecting local shops with local creators.
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
