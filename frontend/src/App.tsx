import { useState } from 'react';
import { Home } from './pages/Home';
import { BriefPage } from './pages/Brief';
import { ResultsPage } from './pages/Results';
import { CreatorRegisterPage } from './pages/CreatorRegister';
import { Tracker } from './pages/Tracker';
import { Store, Video, Home as HomeIcon, ClipboardList } from 'lucide-react';

export function App() {
  const [currentPage, setCurrentPage] = useState<'home' | 'brief' | 'results' | 'creator-register' | 'tracker'>('home');
  const [currentBriefId, setCurrentBriefId] = useState<string>('');
  const [trackerPhone, setTrackerPhone] = useState<string>('9826012345');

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
      {/* Top Navigation Bar */}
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
          padding: '12px 16px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '10px'
        }}>
          <div
            onClick={() => navigateTo('home')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              cursor: 'pointer'
            }}
          >
            <div style={{
              backgroundColor: '#14532d',
              color: '#f59e0b',
              fontWeight: 900,
              fontSize: '1.25rem',
              width: '34px',
              height: '34px',
              borderRadius: '8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              LR
            </div>
            <div>
              <span style={{ fontSize: '1.2rem', fontWeight: 800, color: '#14532d' }}>Local</span>
              <span style={{ fontSize: '1.2rem', fontWeight: 800, color: '#f59e0b' }}>Reach</span>
            </div>
          </div>

          <nav style={{ display: 'flex', gap: '6px', alignItems: 'center', flexWrap: 'wrap' }}>
            <button
              onClick={() => navigateTo('home')}
              style={{
                background: currentPage === 'home' ? '#f0fdf4' : 'none',
                color: currentPage === 'home' ? '#14532d' : '#4b5563',
                border: 'none',
                borderRadius: '6px',
                padding: '8px 10px',
                fontSize: '0.88rem',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '5px'
              }}
            >
              <HomeIcon size={16} /> Home
            </button>

            <button
              onClick={() => navigateTo('brief')}
              style={{
                background: currentPage === 'brief' || currentPage === 'results' ? '#f0fdf4' : 'none',
                color: currentPage === 'brief' || currentPage === 'results' ? '#14532d' : '#4b5563',
                border: 'none',
                borderRadius: '6px',
                padding: '8px 10px',
                fontSize: '0.88rem',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '5px'
              }}
            >
              <Store size={16} /> Shop Brief
            </button>

            <button
              onClick={() => navigateTo('tracker')}
              style={{
                background: currentPage === 'tracker' ? '#f0fdf4' : 'none',
                color: currentPage === 'tracker' ? '#14532d' : '#4b5563',
                border: 'none',
                borderRadius: '6px',
                padding: '8px 10px',
                fontSize: '0.88rem',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '5px'
              }}
            >
              <ClipboardList size={16} /> Tracker
            </button>

            <button
              onClick={() => navigateTo('creator-register')}
              style={{
                background: currentPage === 'creator-register' ? '#f0fdf4' : 'none',
                color: currentPage === 'creator-register' ? '#14532d' : '#4b5563',
                border: 'none',
                borderRadius: '6px',
                padding: '8px 10px',
                fontSize: '0.88rem',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '5px'
              }}
            >
              <Video size={16} /> Creator Join
            </button>
          </nav>
        </div>
      </header>

      {/* Main Container */}
      <main style={{ maxWidth: '1000px', margin: '0 auto', padding: '24px 16px' }}>
        {currentPage === 'home' && <Home onNavigate={(p) => navigateTo(p as any)} />}
        {currentPage === 'brief' && <BriefPage onSuccess={handleBriefCreated} />}
        {currentPage === 'results' && (
          <ResultsPage
            briefId={currentBriefId}
            onBack={() => navigateTo('brief')}
            onGoToTracker={handleGoToTracker}
          />
        )}
        {currentPage === 'tracker' && (
          <Tracker
            initialPhone={trackerPhone}
            onNavigateHome={() => navigateTo('brief')}
          />
        )}
        {currentPage === 'creator-register' && <CreatorRegisterPage onSuccess={() => navigateTo('brief')} />}
      </main>

      {/* Footer */}
      <footer style={{
        marginTop: '60px',
        borderTop: '1px solid #e5e7eb',
        backgroundColor: '#ffffff',
        padding: '24px 16px',
        textAlign: 'center',
        fontSize: '0.85rem',
        color: '#6b7280'
      }}>
        <div style={{ maxWidth: '1000px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div>
            <strong>LocalReach</strong> — Built for Campus to Cloud Hackathon @ Techfest IIT Bombay 2026-27 (AWS Free Tier).
          </div>
          <div style={{ fontSize: '0.78rem', color: '#9ca3af' }}>
            F1 (Shop Brief) · F2 (Match Engine) · F3 (DM & Deal Pack) · F4 (Creator Register) · F5 (Deal Tracker)
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
