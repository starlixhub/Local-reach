import React, { useEffect, useState } from 'react';
import type { Creator, Deal } from '../lib/data';
import { createDeal, getStoredDealForCreator, updateDealStatus } from '../lib/api';
import { downloadDealPackPDF } from '../lib/pdf';
import { TrendingUp, Check, MapPin, Tag, Copy, FileText, CheckCircle2, MessageCircle, Eye, X, Languages } from 'lucide-react';

interface CreatorCardProps {
  creator: Creator;
  deliverable: string;
  briefId: string;
  shopName: string;
  city: string;
  language: string;
  category: string;
  phone: string;
  offer?: string;
  dateNeeded?: string;
  isHindi?: boolean;
  syncVersion?: number;
  onDealUpdated?: (deal: Deal) => void;
}

export const CreatorCard: React.FC<CreatorCardProps> = ({
  creator,
  deliverable,
  briefId,
  shopName,
  city,
  language,
  category,
  phone,
  offer,
  dateNeeded,
  isHindi = false,
  syncVersion = 0,
  onDealUpdated
}) => {
  const isExact = creator.match_type === 'Exact match';
  const rate = creator.calculated_rate || (deliverable === 'Reel' ? creator.rate_reel : creator.rate_story);

  const [activeDeal, setActiveDeal] = useState<Deal | null>(null);
  const [loadingAction, setLoadingAction] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);
  const [contacted, setContacted] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [currentDmText, setCurrentDmText] = useState('');

  useEffect(() => {
    const existing = getStoredDealForCreator(briefId, creator.creator_id);
    if (existing) {
      setActiveDeal(existing);
      setContacted(true);
      if (existing.dm_text) setCurrentDmText(existing.dm_text);
    }
  }, [briefId, creator.creator_id, syncVersion]);

  const ensureDeal = async (): Promise<{ deal: Deal; dm_text: string; deal_pack_data: any }> => {
    if (activeDeal && activeDeal.deal_pack_data) {
      return { deal: activeDeal, dm_text: activeDeal.dm_text || '', deal_pack_data: activeDeal.deal_pack_data };
    }
    const res = await createDeal({
      brief_id: briefId,
      creator_id: creator.creator_id,
      rate,
      shop_name: shopName,
      city,
      language,
      category,
      deliverable_type: deliverable,
      phone,
      offer,
      date_needed: dateNeeded,
      creator_name: creator.name,
      creator_handle: creator.handle
    });
    setActiveDeal(res.deal);
    setCurrentDmText(res.dm_text);
    if (onDealUpdated) onDealUpdated(res.deal);
    return { deal: res.deal, dm_text: res.dm_text, deal_pack_data: res.deal_pack_data };
  };

  const handleCopyDM = async () => {
    setLoadingAction(true);
    try {
      const { dm_text } = await ensureDeal();
      await navigator.clipboard.writeText(dm_text);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2500);
    } catch (e) {
      console.error(e);
      alert('Could not copy to clipboard.');
    } finally {
      setLoadingAction(false);
    }
  };

  const handleViewPreview = async () => {
    setLoadingAction(true);
    try {
      const { dm_text } = await ensureDeal();
      setCurrentDmText(dm_text);
      setShowPreviewModal(true);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingAction(false);
    }
  };

  const handleCopyWhatsApp = async () => {
    setLoadingAction(true);
    try {
      const { dm_text } = await ensureDeal();
      const encoded = encodeURIComponent(dm_text);
      const waUrl = `https://api.whatsapp.com/send?text=${encoded}`;
      window.open(waUrl, '_blank', 'noopener,noreferrer');
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingAction(false);
    }
  };

  const handleDownloadPDF = async () => {
    setLoadingAction(true);
    try {
      const { deal_pack_data } = await ensureDeal();
      downloadDealPackPDF(deal_pack_data);
    } catch (e) {
      console.error(e);
      alert('Failed to generate PDF deal pack.');
    } finally {
      setLoadingAction(false);
    }
  };

  const handleMarkContacted = async () => {
    setLoadingAction(true);
    try {
      const { deal } = await ensureDeal();
      const updated = await updateDealStatus(deal.deal_id, { status: 'contacted' });
      setActiveDeal(updated);
      setContacted(true);
      if (onDealUpdated) onDealUpdated(updated);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingAction(false);
    }
  };

  return (
    <>
      <div className="lr-card" style={{
        padding: '18px',
        display: 'flex',
        flexDirection: 'column',
        gap: '14px',
        position: 'relative'
      }}>
        {/* Card Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <h3 style={{ margin: 0, fontSize: '1.12rem', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'var(--font-display)' }}>
                {creator.name}
              </h3>
              {creator.source === 'registered' && (
                <span style={{ fontSize: '0.72rem', backgroundColor: 'var(--amber-soft)', color: 'var(--amber-text)', border: '1px solid var(--amber-border)', padding: '2px 7px', borderRadius: '4px', fontWeight: 600 }}>
                  {isHindi ? 'नया' : 'New'}
                </span>
              )}
            </div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginTop: '2px' }}>{creator.handle}</div>
          </div>

          <span style={{
            fontSize: '0.75rem',
            padding: '4px 10px',
            borderRadius: '9999px',
            fontWeight: 600,
            backgroundColor: isExact ? 'var(--green-soft)' : 'var(--amber-soft)',
            color: isExact ? 'var(--green-primary)' : 'var(--amber-text)',
            border: isExact ? '1px solid var(--green-border)' : '1px solid var(--amber-border)',
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            whiteSpace: 'nowrap'
          }}>
            {isExact ? <Check size={12} /> : null}
            {isHindi ? (isExact ? 'सटीक मैच' : 'निकटतम मैच') : (creator.match_type || 'Match')}
          </span>
        </div>

        {/* Badges */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '4px', backgroundColor: 'var(--bg-muted)', padding: '3px 8px', borderRadius: '6px' }}>
            <MapPin size={12} color="#14532D" /> {creator.city}
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '4px', backgroundColor: 'var(--bg-muted)', padding: '3px 8px', borderRadius: '6px' }}>
            <Tag size={12} color="#14532D" /> {creator.category}
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '4px', backgroundColor: 'var(--bg-muted)', padding: '3px 8px', borderRadius: '6px' }}>
            <Languages size={12} color="#14532D" /> {creator.language}
          </span>
        </div>

        {/* Stats Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          padding: '12px 8px',
          backgroundColor: 'var(--bg-canvas)',
          borderRadius: '10px',
          border: '1px solid var(--border-subtle)',
          textAlign: 'center'
        }}>
          <div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              {isHindi ? 'फॉलोअर्स' : 'Followers'}
            </div>
            <div className="tabular-nums" style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text-primary)', marginTop: '2px' }}>
              {creator.followers >= 1000 ? `${(creator.followers / 1000).toFixed(1)}k` : creator.followers}
            </div>
          </div>
          <div style={{ borderLeft: '1px solid var(--border-subtle)', borderRight: '1px solid var(--border-subtle)' }}>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              {isHindi ? 'एंगेजमेंट' : 'Engagement'}
            </div>
            <div className="tabular-nums" style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--green-primary)', marginTop: '2px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '2px' }}>
              <TrendingUp size={12} /> {creator.engagement_rate}%
            </div>
          </div>
          <div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              {isHindi ? `${deliverable} दर` : `${deliverable} Rate`}
            </div>
            <div className="tabular-nums" style={{ fontWeight: 800, fontSize: '1rem', color: 'var(--amber-text)', marginTop: '2px' }}>
              ₹{rate?.toLocaleString()}
            </div>
          </div>
        </div>

        <div style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', lineHeight: 1.5, flex: 1 }}>
          {creator.bio}
        </div>

        {/* Action Buttons */}
        <div style={{
          marginTop: 'auto',
          paddingTop: '12px',
          borderTop: '1px solid var(--border-subtle)',
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '8px'
        }}>
          <button
            onClick={handleViewPreview}
            disabled={loadingAction}
            style={{
              padding: '8px 10px',
              backgroundColor: copySuccess ? 'var(--green-soft)' : '#FFFFFF',
              color: copySuccess ? 'var(--green-primary)' : 'var(--text-primary)',
              border: copySuccess ? '1px solid var(--green-border)' : '1px solid var(--border-subtle)',
              borderRadius: '8px',
              fontSize: '0.82rem',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '5px',
              whiteSpace: 'nowrap'
            }}
          >
            {copySuccess ? <CheckCircle2 size={14} /> : <Eye size={14} />}
            {copySuccess ? (isHindi ? 'कॉपी हुआ!' : 'DM Copied') : (isHindi ? 'DM देखें / कॉपी' : 'View & Copy DM')}
          </button>

          <button
            onClick={handleDownloadPDF}
            disabled={loadingAction}
            style={{
              padding: '8px 10px',
              backgroundColor: '#FFFFFF',
              color: 'var(--amber-text)',
              border: '1px solid var(--border-subtle)',
              borderRadius: '6px',
              fontSize: '0.82rem',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '5px'
            }}
          >
            <FileText size={14} />
            {isHindi ? 'डील PDF' : 'Deal PDF'}
          </button>

          <button
            onClick={handleMarkContacted}
            disabled={loadingAction || contacted}
            className="btn-primary"
            style={{
              gridColumn: 'span 2',
              padding: '9px 12px',
              fontSize: '0.84rem',
              backgroundColor: contacted ? 'var(--bg-muted)' : 'var(--green-primary)',
              color: contacted ? 'var(--text-muted)' : '#FFFFFF',
              border: contacted ? '1px solid var(--border-subtle)' : '1px solid var(--green-primary)',
              cursor: contacted ? 'default' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px'
            }}
          >
            <CheckCircle2 size={14} />
            {contacted ? (isHindi ? 'संपर्क किया गया' : 'Contacted (In Tracker)') : (isHindi ? 'संपर्क किया मार्क करें' : 'Mark Contacted')}
          </button>
        </div>
      </div>

      {/* DM Text Preview Modal */}
      {showPreviewModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(24, 24, 27, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 100,
          padding: '16px'
        }}>
          <div className="lr-card" style={{
            maxWidth: '540px',
            width: '100%',
            padding: '24px',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0, fontSize: '1.15rem', color: 'var(--ink-primary)', fontWeight: 700 }}>
                {isHindi ? `DM मेसेज पूर्वावलोकन (${creator.handle})` : `DM Pitch Preview (${creator.handle})`}
              </h3>
              <button
                onClick={() => setShowPreviewModal(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--ink-light)' }}
              >
                <X size={20} />
              </button>
            </div>

            <div style={{
              backgroundColor: '#FAF8F5',
              padding: '16px',
              borderRadius: '8px',
              fontSize: '0.9rem',
              whiteSpace: 'pre-wrap',
              lineHeight: 1.55,
              color: 'var(--ink-charcoal)',
              border: '1px solid var(--border-subtle)',
              maxHeight: '320px',
              overflowY: 'auto'
            }}>
              {currentDmText}
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', flexWrap: 'wrap', gap: '10px' }}>
              <button
                onClick={() => setShowPreviewModal(false)}
                className="btn-outline"
                style={{ padding: '8px 16px', fontSize: '0.88rem' }}
              >
                {isHindi ? 'बंद करें' : 'Close'}
              </button>
              <button
                onClick={handleCopyWhatsApp}
                className="btn-outline"
                style={{ padding: '8px 16px', fontSize: '0.88rem', color: '#14532D', borderColor: '#BBF7D0', backgroundColor: '#F0FDF4', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
              >
                <MessageCircle size={15} /> WhatsApp
              </button>
              <button
                onClick={handleCopyDM}
                className="btn-primary"
                style={{ padding: '8px 18px', fontSize: '0.88rem', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
              >
                <Copy size={15} /> {isHindi ? 'कॉपी करें' : 'Copy Pitch'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
