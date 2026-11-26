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
    <div style={{
      minHeight: '100vh',
      backgroundColor: '#f8fafc',
      fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      color: '#1f2937'
    }}>
      {/* Top Sticky Header */}
      <header style={{
        backgroundColor: '#ffffff',
        borderBottom: '1px solid #e5e7eb',
        position: 'sticky',
        top: 0,
        zIndex: 50
      }}>
        <div style={{
          maxWidth: '1000px',
          margin: '0 auto',
          padding: '10px 14px',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px'
        }}>
          {/* Top Line: Brand + Language Toggle */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div
              onClick={() => navigateTo('home')}
              style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}
            >
              <div style={{
                backgroundColor: '#14532d',
                color: '#f59e0b',
                fontWeight: 900,
                fontSize: '1.15rem',
                width: '32px',
                height: '32px',
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                LR
              </div>
              <div>
                <span style={{ fontSize: '1.15rem', fontWeight: 800, color: '#14532d' }}>Local</span>
                <span style={{ fontSize: '1.15rem', fontWeight: 800, color: '#f59e0b' }}>Reach</span>
              </div>
            </div>

            {/* Language Toggle */}
            <button
              onClick={() => setIsHindi(!isHindi)}
              style={{
                background: '#f0fdf4',
                border: '1px solid #bbf7d0',
                borderRadius: '9999px',
                padding: '5px 12px',
                fontSize: '0.8rem',
                fontWeight: 700,
                cursor: 'pointer',
                color: '#14532d',
                display: 'flex',
                alignItems: 'center',
                gap: '5px'
              }}
              title="Toggle English / Hindi"
            >
              <Languages size={13} />
              {isHindi ? 'English' : '🇮🇳 हिंदी'}
            </button>
          </div>

          {/* Nav Tabs Bar (Scrollable on small devices) */}
          <nav className="nav-scroll">
            <button
              onClick={() => navigateTo('home')}
              style={{
                background: currentPage === 'home' ? '#f0fdf4' : 'none',
                color: currentPage === 'home' ? '#14532d' : '#4b5563',
                border: currentPage === 'home' ? '1px solid #bbf7d0' : 'none',
                borderRadius: '6px',
                padding: '6px 10px',
                fontSize: '0.84rem',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                flexShrink: 0
              }}
            >
              <HomeIcon size={14} /> {isHindi ? 'होम' : 'Home'}
            </button>

            <button
              onClick={() => navigateTo('brief')}
              style={{
                background: currentPage === 'brief' || currentPage === 'results' ? '#f0fdf4' : 'none',
                color: currentPage === 'brief' || currentPage === 'results' ? '#14532d' : '#4b5563',
                border: currentPage === 'brief' || currentPage === 'results' ? '1px solid #bbf7d0' : 'none',
                borderRadius: '6px',
                padding: '6px 10px',
                fontSize: '0.84rem',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                flexShrink: 0
              }}
            >
              <Store size={14} /> {isHindi ? 'दुकानदार ब्रीफ' : 'Shop Brief'}
            </button>

            <button
              onClick={() => navigateTo('tracker')}
              style={{
                background: currentPage === 'tracker' ? '#f0fdf4' : 'none',
                color: currentPage === 'tracker' ? '#14532d' : '#4b5563',
                border: currentPage === 'tracker' ? '1px solid #bbf7d0' : 'none',
                borderRadius: '6px',
                padding: '6px 10px',
                fontSize: '0.84rem',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                flexShrink: 0
              }}
            >
              <ClipboardList size={14} /> {isHindi ? 'ट्रैकर' : 'Tracker'}
            </button>

            <button
              onClick={() => navigateTo('creator-register')}
              style={{
                background: currentPage === 'creator-register' ? '#f0fdf4' : 'none',
                color: currentPage === 'creator-register' ? '#14532d' : '#4b5563',
                border: currentPage === 'creator-register' ? '1px solid #bbf7d0' : 'none',
                borderRadius: '6px',
                padding: '6px 10px',
                fontSize: '0.84rem',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                flexShrink: 0
              }}
            >
              <Video size={14} /> {isHindi ? 'क्रिएटर जुड़ें' : 'Creator Join'}
            </button>
          </nav>
        </div>
      </header>

      {/* Main Container */}
      <main style={{ maxWidth: '1000px', margin: '0 auto', padding: '16px 14px' }}>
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

      {/* Footer */}
      <footer style={{
        marginTop: '40px',
        borderTop: '1px solid #e5e7eb',
        backgroundColor: '#ffffff',
        padding: '20px 14px',
        textAlign: 'center',
        fontSize: '0.82rem',
        color: '#6b7280'
      }}>
        <div style={{ maxWidth: '1000px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <div>
            <strong>LocalReach</strong> — Built for Campus to Cloud Hackathon @ Techfest IIT Bombay 2026-27 (AWS Free Tier).
          </div>
          <div style={{ fontSize: '0.75rem', color: '#9ca3af' }}>
            F1 (Shop Brief) · F2 (Match Engine) · F3 (DM & Deal Pack) · F4 (Creator Register) · F5 (Deal Tracker)
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
