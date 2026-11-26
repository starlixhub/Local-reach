import { useState } from 'react';
import './App.css';
import { Home } from './pages/Home';
import { BriefPage } from './pages/Brief';
import { ResultsPage } from './pages/Results';
import { CreatorRegisterPage } from './pages/CreatorRegister';
import { Tracker } from './pages/Tracker';
import { Store, Video, Home as HomeIcon, ClipboardList, Languages } from 'lucide-react';

export function App() {
  const [currentPage, setCurrentPage] = useState<'home' | 'brief' | 'results' | 'creator-register' | 'tracker'>('home');
  const [currentBriefId, setCurrentBriefId] = useState<string>('');
  const [trackerPhone, setTrackerPhone] = useState<string>('9826012345');
  const [isHindi, setIsHindi] = useState<boolean>(false);

  const navigateTo = (page: 'home' | 'brief' | 'results' | 'creator-register' | 'tracker') => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBriefCreated = (briefId: string) => {
    setCurrentBriefId(briefId);
    setCurrentPage('results');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoToTracker = (phone: string) => {
    setTrackerPhone(phone);
    setCurrentPage('tracker');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Editorial Navigation Header */}
      <header style={{
        backgroundColor: '#FFFFFF',
        borderBottom: '1px solid var(--border-subtle)',
        position: 'sticky',
        top: 0,
        zIndex: 50,
        boxShadow: '0 1px 3px rgba(28, 25, 23, 0.02)'
      }}>
        <div style={{
          maxWidth: '1040px',
          margin: '0 auto',
          padding: '12px 18px',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px'
        }}>
          {/* Top Line: Brand Identity & Language Toggle */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div
              onClick={() => navigateTo('home')}
              style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}
            >
              <div style={{
                backgroundColor: 'var(--botanical-dark)',
                color: '#FBF9F5',
                fontWeight: 800,
                fontSize: '1.05rem',
                letterSpacing: '-0.02em',
                width: '32px',
                height: '32px',
                borderRadius: '6px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: '1px solid #14532D'
              }}>
                LR
              </div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '2px' }}>
                <span style={{ fontSize: '1.25rem', fontWeight: 700, letterSpacing: '-0.02em', color: 'var(--ink-primary)' }}>
                  Local
                </span>
                <span style={{ fontSize: '1.25rem', fontWeight: 400, letterSpacing: '-0.01em', color: 'var(--accent-gold)' }}>
                  Reach
                </span>
              </div>
            </div>

            {/* Language Toggle Pill */}
            <button
              onClick={() => setIsHindi(!isHindi)}
              style={{
                background: '#FFFFFF',
                border: '1px solid var(--border-subtle)',
                borderRadius: '9999px',
                padding: '6px 14px',
                fontSize: '0.8rem',
                fontWeight: 600,
                cursor: 'pointer',
                color: 'var(--ink-primary)',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                boxShadow: '0 1px 2px rgba(0,0,0,0.03)'
              }}
              title="Toggle English / Hindi"
            >
              <Languages size={14} color="var(--accent-gold)" />
              {isHindi ? 'English' : '🇮🇳 हिंदी'}
            </button>
          </div>

          {/* Nav Tabs Bar */}
          <nav className="nav-scroll">
            <button
              onClick={() => navigateTo('home')}
              style={{
                background: currentPage === 'home' ? 'var(--botanical-soft)' : 'none',
                color: currentPage === 'home' ? 'var(--botanical-dark)' : 'var(--ink-muted)',
                border: currentPage === 'home' ? '1px solid var(--botanical-border)' : '1px solid transparent',
                borderRadius: '6px',
                padding: '6px 12px',
                fontSize: '0.85rem',
                fontWeight: currentPage === 'home' ? 600 : 500,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                flexShrink: 0
              }}
            >
              <HomeIcon size={14} /> {isHindi ? 'होम' : 'Home'}
            </button>

            <button
              onClick={() => navigateTo('brief')}
              style={{
                background: currentPage === 'brief' || currentPage === 'results' ? 'var(--botanical-soft)' : 'none',
                color: currentPage === 'brief' || currentPage === 'results' ? 'var(--botanical-dark)' : 'var(--ink-muted)',
                border: currentPage === 'brief' || currentPage === 'results' ? '1px solid var(--botanical-border)' : '1px solid transparent',
                borderRadius: '6px',
                padding: '6px 12px',
                fontSize: '0.85rem',
                fontWeight: currentPage === 'brief' || currentPage === 'results' ? 600 : 500,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                flexShrink: 0
              }}
            >
              <Store size={14} /> {isHindi ? 'दुकानदार ब्रीफ' : 'Shop Brief'}
            </button>

            <button
              onClick={() => navigateTo('tracker')}
              style={{
                background: currentPage === 'tracker' ? 'var(--botanical-soft)' : 'none',
                color: currentPage === 'tracker' ? 'var(--botanical-dark)' : 'var(--ink-muted)',
                border: currentPage === 'tracker' ? '1px solid var(--botanical-border)' : '1px solid transparent',
                borderRadius: '6px',
                padding: '6px 12px',
                fontSize: '0.85rem',
                fontWeight: currentPage === 'tracker' ? 600 : 500,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                flexShrink: 0
              }}
            >
              <ClipboardList size={14} /> {isHindi ? 'ट्रैकर' : 'Tracker'}
            </button>

            <button
              onClick={() => navigateTo('creator-register')}
              style={{
                background: currentPage === 'creator-register' ? 'var(--botanical-soft)' : 'none',
                color: currentPage === 'creator-register' ? 'var(--botanical-dark)' : 'var(--ink-muted)',
                border: currentPage === 'creator-register' ? '1px solid var(--botanical-border)' : '1px solid transparent',
                borderRadius: '6px',
                padding: '6px 12px',
                fontSize: '0.85rem',
                fontWeight: currentPage === 'creator-register' ? 600 : 500,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                flexShrink: 0
              }}
            >
              <Video size={14} /> {isHindi ? 'क्रिएटर जुड़ें' : 'Creator Join'}
            </button>
          </nav>
        </div>
      </header>

      {/* Main Page Content */}
      <main style={{ maxWidth: '1040px', width: '100%', margin: '0 auto', padding: '24px 18px', flex: 1 }}>
        {currentPage === 'home' && <Home onNavigate={(p) => navigateTo(p as any)} isHindi={isHindi} />}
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
        {currentPage === 'creator-register' && <CreatorRegisterPage onSuccess={() => navigateTo('brief')} isHindi={isHindi} />}
      </main>

      {/* Editorial Footer */}
      <footer style={{
        borderTop: '1px solid var(--border-subtle)',
        backgroundColor: '#FFFFFF',
        padding: '24px 18px',
        textAlign: 'center',
        fontSize: '0.82rem',
        color: 'var(--ink-light)'
      }}>
        <div style={{ maxWidth: '1040px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <div style={{ color: 'var(--ink-muted)' }}>
            <strong style={{ color: 'var(--ink-primary)' }}>LocalReach</strong> — Built for Campus to Cloud Hackathon @ Techfest IIT Bombay 2026-27 (AWS Free Tier).
          </div>
          <div style={{ fontSize: '0.75rem' }}>
            Zero-Ops Deal Engine for Indian Small Retail · ASCI Influencer Guidelines Compliant
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
