import React, { useState } from 'react';
import type { Creator, Deal } from '../lib/data';
import { createDeal, updateDealStatus } from '../lib/api';
import { downloadDealPackPDF } from '../lib/pdf';
import { TrendingUp, Sparkles, MapPin, Tag, Copy, FileText, CheckCircle2, MessageCircle, Eye, X } from 'lucide-react';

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
  onDealUpdated
}) => {
  const isExact = creator.match_type === 'Exact match';
  const rate = creator.calculated_rate || (deliverable === 'Reel' ? creator.rate_reel : creator.rate_story);

  const [activeDeal, setActiveDeal] = useState<Deal | null>(null);
  const [loadingAction, setLoadingAction] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);
  const [whatsappSuccess, setWhatsappSuccess] = useState(false);
  const [contacted, setContacted] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [currentDmText, setCurrentDmText] = useState('');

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
      const cleanPhone = creator.phone ? creator.phone.replace(/\D/g, '') : '';
      const waUrl = cleanPhone ? `https://wa.me/${cleanPhone}?text=${encoded}` : `https://wa.me/?text=${encoded}`;
      window.open(waUrl, '_blank');
      setWhatsappSuccess(true);
      setTimeout(() => setWhatsappSuccess(false), 2500);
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
      <div style={{
        border: '1px solid #e5e7eb',
        borderRadius: '12px',
        padding: '16px',
        backgroundColor: '#ffffff',
        boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        position: 'relative'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 600, color: '#111827' }}>{creator.name}</h3>
              {creator.source === 'registered' && (
                <span style={{ fontSize: '0.75rem', backgroundColor: '#e0e7ff', color: '#4338ca', padding: '2px 6px', borderRadius: '4px', fontWeight: 500 }}>
                  {isHindi ? 'नया' : 'New'}
                </span>
              )}
            </div>
            <div style={{ color: '#6b7280', fontSize: '0.9rem' }}>{creator.handle}</div>
          </div>

          <span style={{
            fontSize: '0.75rem',
            padding: '4px 8px',
            borderRadius: '9999px',
            fontWeight: 600,
            backgroundColor: isExact ? '#dcfce7' : '#fef3c7',
            color: isExact ? '#15803d' : '#b45309',
            display: 'flex',
            alignItems: 'center',
            gap: '4px'
          }}>
            {isExact ? <Sparkles size={12} /> : null}
            {isHindi ? (isExact ? 'सटीक मैच' : 'निकटतम मैच') : (creator.match_type || 'Match')}
          </span>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', fontSize: '0.85rem', color: '#4b5563' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '4px', backgroundColor: '#f3f4f6', padding: '3px 8px', borderRadius: '6px' }}>
            <MapPin size={13} color="#14532d" /> {creator.city}
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '4px', backgroundColor: '#f3f4f6', padding: '3px 8px', borderRadius: '6px' }}>
            <Tag size={13} color="#14532d" /> {creator.category}
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '4px', backgroundColor: '#f3f4f6', padding: '3px 8px', borderRadius: '6px' }}>
            🗣️ {creator.language}
          </span>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          padding: '10px',
          backgroundColor: '#f9fafb',
          borderRadius: '8px',
          textAlign: 'center'
        }}>
          <div>
            <div style={{ color: '#6b7280', fontSize: '0.75rem' }}>{isHindi ? 'फॉलोअर्स' : 'Followers'}</div>
            <div style={{ fontWeight: 600, fontSize: '0.95rem', color: '#111827' }}>
              {creator.followers >= 1000 ? `${(creator.followers / 1000).toFixed(1)}k` : creator.followers}
            </div>
          </div>
          <div>
            <div style={{ color: '#6b7280', fontSize: '0.75rem' }}>{isHindi ? 'एंगेजमेंट' : 'Engagement'}</div>
            <div style={{ fontWeight: 600, fontSize: '0.95rem', color: '#14532d', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '2px' }}>
              <TrendingUp size={12} /> {creator.engagement_rate}%
            </div>
          </div>
          <div>
            <div style={{ color: '#6b7280', fontSize: '0.75rem' }}>{isHindi ? `${deliverable} दर` : `${deliverable} Rate`}</div>
            <div style={{ fontWeight: 700, fontSize: '0.95rem', color: '#b45309' }}>
              ₹{rate?.toLocaleString()}
            </div>
          </div>
        </div>

        <div style={{ fontSize: '0.85rem', color: '#4b5563', fontStyle: 'italic' }}>
          "{creator.bio}"
        </div>

        {creator.match_reason && (
          <div style={{ fontSize: '0.78rem', color: '#047857', backgroundColor: '#ecfdf5', padding: '6px 10px', borderRadius: '6px' }}>
            💡 {creator.match_reason}
          </div>
        )}

        {/* Action Buttons */}
        <div style={{
          marginTop: '6px',
          paddingTop: '12px',
          borderTop: '1px solid #f3f4f6',
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '8px'
        }}>
          <button
            onClick={handleCopyDM}
            disabled={loadingAction}
            style={{
              padding: '8px 10px',
              backgroundColor: copySuccess ? '#dcfce7' : '#ffffff',
              color: copySuccess ? '#15803d' : '#14532d',
              border: '1px solid #14532d',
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
            {copySuccess ? <CheckCircle2 size={14} /> : <Copy size={14} />}
            {copySuccess ? (isHindi ? 'कॉपी हुआ!' : 'Copied!') : (isHindi ? 'कॉपी DM' : 'Copy DM')}
          </button>

          <button
            onClick={handleViewPreview}
            disabled={loadingAction}
            style={{
              padding: '8px 10px',
              backgroundColor: '#ffffff',
              color: '#374151',
              border: '1px solid #d1d5db',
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
            <Eye size={14} />
            {isHindi ? 'देखें DM' : 'View DM'}
          </button>

          <button
            onClick={handleCopyWhatsApp}
            disabled={loadingAction}
            style={{
              padding: '8px 10px',
              backgroundColor: whatsappSuccess ? '#dcfce7' : '#ffffff',
              color: whatsappSuccess ? '#15803d' : '#2563eb',
              border: '1px solid #2563eb',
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
            <MessageCircle size={14} />
            WhatsApp
          </button>

          <button
            onClick={handleDownloadPDF}
            disabled={loadingAction}
            style={{
              padding: '8px 10px',
              backgroundColor: '#ffffff',
              color: '#b45309',
              border: '1px solid #b45309',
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
            style={{
              gridColumn: 'span 2',
              padding: '8px 10px',
              backgroundColor: contacted ? '#f3f4f6' : '#14532d',
              color: contacted ? '#6b7280' : '#ffffff',
              border: 'none',
              borderRadius: '6px',
              fontSize: '0.82rem',
              fontWeight: 600,
              cursor: contacted ? 'default' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '5px'
            }}
          >
            <CheckCircle2 size={14} />
            {contacted ? (isHindi ? 'संपर्क किया गया ✓ (ट्रैकर में जोड़ा)' : 'Contacted ✓ (Added to Tracker)') : (isHindi ? 'संपर्क किया मार्क करें' : 'Mark Contacted')}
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
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 100,
          padding: '16px'
        }}>
          <div style={{
            backgroundColor: '#ffffff',
            borderRadius: '12px',
            maxWidth: '520px',
            width: '100%',
            padding: '24px',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0, fontSize: '1.15rem', color: '#14532d', fontWeight: 700 }}>
                {isHindi ? `DM मेसेज पूर्वावलोकन (${creator.handle})` : `DM Pitch Preview (${creator.handle})`}
              </h3>
              <button
                onClick={() => setShowPreviewModal(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6b7280' }}
              >
                <X size={20} />
              </button>
            </div>

            <div style={{
              backgroundColor: '#f9fafb',
              padding: '14px',
              borderRadius: '8px',
              fontSize: '0.9rem',
              whiteSpace: 'pre-wrap',
              lineHeight: 1.5,
              color: '#374151',
              border: '1px solid #e5e7eb',
              maxHeight: '300px',
              overflowY: 'auto'
            }}>
              {currentDmText}
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button
                onClick={() => setShowPreviewModal(false)}
                style={{ padding: '8px 14px', borderRadius: '6px', border: '1px solid #d1d5db', background: '#fff', cursor: 'pointer', fontSize: '0.88rem' }}
              >
                {isHindi ? 'बंद करें' : 'Close'}
              </button>
              <button
                onClick={async () => {
                  await navigator.clipboard.writeText(currentDmText);
                  setCopySuccess(true);
                  setShowPreviewModal(false);
                  setTimeout(() => setCopySuccess(false), 2500);
                }}
                style={{ padding: '8px 16px', borderRadius: '6px', border: 'none', background: '#14532d', color: '#fff', fontWeight: 600, cursor: 'pointer', fontSize: '0.88rem' }}
              >
                {isHindi ? 'कॉपी करें' : 'Copy Pitch'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
