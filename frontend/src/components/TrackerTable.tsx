import React, { useState } from 'react';
import type { Deal, TrackerSummary } from '../lib/data';
import { deleteDealLocal, updateDealStatus } from '../lib/api';
import { downloadDealPackPDF } from '../lib/pdf';
import { Copy, ExternalLink, FileText, Trash2 } from 'lucide-react';

interface TrackerTableProps {
  deals: Deal[];
  summary: TrackerSummary;
  isHindi?: boolean;
  onRefresh: () => void;
  onNewCampaign?: () => void;
}

export const TrackerTable: React.FC<TrackerTableProps> = ({ deals, summary, isHindi = false, onRefresh, onNewCampaign }) => {
  const [editingProofId, setEditingProofId] = useState<string | null>(null);
  const [proofInput, setProofInput] = useState<string>('');
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<'all' | 'contacted' | 'accepted' | 'posted' | 'paid'>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredDeals = statusFilter === 'all' ? deals : deals.filter(d => d.status === statusFilter);

  const handleDeleteDeal = (dealId: string) => {
    deleteDealLocal(dealId);
    onRefresh();
  };

  const handleCopyDealDM = async (deal: Deal) => {
    if (!deal.dm_text) return;
    try {
      await navigator.clipboard.writeText(deal.dm_text);
      setCopiedId(deal.deal_id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch (e) {
      console.error(e);
    }
  };

  const handleStatusChange = async (dealId: string, newStatus: 'contacted' | 'accepted' | 'posted' | 'paid') => {
    setUpdatingId(dealId);
    try {
      await updateDealStatus(dealId, {
        status: newStatus,
        paid: newStatus === 'paid'
      });
      onRefresh();
    } catch (e) {
      console.error('Error updating status:', e);
      alert('Failed to update deal status');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleSaveProof = async (dealId: string) => {
    const trimmed = proofInput.trim();
    if (trimmed && !/^https?:\/\//i.test(trimmed)) {
      alert(isHindi ? 'कृपया मान्य लिंक दर्ज करें (http:// या https:// से शुरू होना चाहिए)' : 'Please enter a valid link starting with http:// or https://');
      return;
    }
    setUpdatingId(dealId);
    try {
      await updateDealStatus(dealId, {
        proof_link: trimmed
      });
      setEditingProofId(null);
      setProofInput('');
      onRefresh();
    } catch (e) {
      console.error('Error saving proof link:', e);
      alert('Failed to update proof link');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleTogglePaymentStep = async (deal: Deal, step: 'advance' | 'final') => {
    setUpdatingId(deal.deal_id);
    try {
      const isAdvance = step === 'advance';
      const currentAdv = !!deal.advance_paid;
      const currentFin = !!deal.final_paid;

      const newAdv = isAdvance ? !currentAdv : currentAdv;
      const newFin = !isAdvance ? !currentFin : currentFin;
      const allPaid = newAdv && newFin;

      await updateDealStatus(deal.deal_id, {
        advance_paid: newAdv,
        final_paid: newFin,
        paid: allPaid,
        status: allPaid ? 'paid' : deal.status === 'paid' ? 'posted' : deal.status
      });
      onRefresh();
    } catch (e) {
      console.error('Error updating payment step:', e);
      alert('Failed to update payment status');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Summary KPI Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(145px, 1fr))',
        gap: '12px'
      }}>
        <div className="lr-card" style={{ padding: '14px 16px' }}>
          <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', fontWeight: 600 }}>{isHindi ? 'कुल बजट' : 'Total Budget'}</div>
          <div className="tabular-nums" style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '2px' }}>
            ₹{summary.total_budget.toLocaleString()}
          </div>
        </div>

        <div className="lr-card" style={{ padding: '14px 16px' }}>
          <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', fontWeight: 600 }}>{isHindi ? 'प्रतिबद्ध खर्च' : 'Committed'}</div>
          <div className="tabular-nums" style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--green-primary)', marginTop: '2px' }}>
            ₹{summary.spent.toLocaleString()}
          </div>
        </div>

        <div className="lr-card" style={{ padding: '14px 16px' }}>
          <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', fontWeight: 600 }}>{isHindi ? 'भुगतान किया' : 'Paid'}</div>
          <div className="tabular-nums" style={{ fontSize: '1.25rem', fontWeight: 700, color: '#047857', marginTop: '2px' }}>
            ₹{summary.paid.toLocaleString()}
          </div>
        </div>

        <div className="lr-card" style={{ padding: '14px 16px' }}>
          <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', fontWeight: 600 }}>{isHindi ? 'बकाया' : 'Pending'}</div>
          <div className="tabular-nums" style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--amber-text)', marginTop: '2px' }}>
            ₹{summary.pending.toLocaleString()}
          </div>
        </div>

        <div className="lr-card" style={{ padding: '14px 16px' }}>
          <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', fontWeight: 600 }}>{isHindi ? 'लाइव पोस्ट्स' : 'Live Posts'}</div>
          <div className="tabular-nums" style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--green-primary)', marginTop: '2px' }}>
            {summary.posted_count} / {deals.length}
          </div>
        </div>
      </div>

      {/* Status Filter Pills */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
        {(['all', 'contacted', 'accepted', 'posted', 'paid'] as const).map((st) => {
          const count = st === 'all' ? deals.length : deals.filter(d => d.status === st).length;
          const active = statusFilter === st;
          const labelMap: Record<typeof st, string> = isHindi
            ? { all: 'सभी', contacted: 'संपर्क किया', accepted: 'स्वीकार किया', posted: 'पोस्ट हुआ', paid: 'भुगतान पूर्ण' }
            : { all: 'All', contacted: 'Contacted', accepted: 'Accepted', posted: 'Posted', paid: 'Paid' };
          return (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className="tabular-nums"
              style={{
                padding: '6px 13px',
                borderRadius: '9999px',
                fontSize: '0.8rem',
                fontWeight: 600,
                cursor: 'pointer',
                border: active ? '1px solid var(--green-primary)' : '1px solid var(--border-strong)',
                backgroundColor: active ? 'var(--green-primary)' : '#FFFFFF',
                color: active ? '#FFFFFF' : 'var(--text-secondary)'
              }}
            >
              {labelMap[st]} ({count})
            </button>
          );
        })}
      </div>

      {/* Deals Table */}
      <div className="lr-card" style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.88rem' }}>
          <thead>
            <tr style={{ backgroundColor: 'var(--bg-canvas)', borderBottom: '1px solid var(--border-subtle)' }}>
              <th style={{ padding: '12px 14px', fontWeight: 600, color: 'var(--text-secondary)', fontSize: '0.8rem' }}>{isHindi ? 'क्रिएटर' : 'Creator'}</th>
              <th style={{ padding: '12px 14px', fontWeight: 600, color: 'var(--text-secondary)', fontSize: '0.8rem' }}>{isHindi ? 'प्रकार' : 'Deliverable'}</th>
              <th style={{ padding: '12px 14px', fontWeight: 600, color: 'var(--text-secondary)', fontSize: '0.8rem' }}>{isHindi ? 'दर' : 'Rate'}</th>
              <th style={{ padding: '12px 14px', fontWeight: 600, color: 'var(--text-secondary)', fontSize: '0.8rem' }}>{isHindi ? 'स्थिति' : 'Status'}</th>
              <th style={{ padding: '12px 14px', fontWeight: 600, color: 'var(--text-secondary)', fontSize: '0.8rem' }}>{isHindi ? 'प्रूफ लिंक' : 'Proof Link'}</th>
              <th style={{ padding: '12px 14px', fontWeight: 600, color: 'var(--text-secondary)', fontSize: '0.8rem', textAlign: 'center' }}>
                {isHindi ? '50% अग्रिम' : '50% Advance'}
              </th>
              <th style={{ padding: '12px 14px', fontWeight: 600, color: 'var(--text-secondary)', fontSize: '0.8rem', textAlign: 'center' }}>
                {isHindi ? '50% अंतिम' : '50% Balance'}
              </th>
              <th style={{ padding: '12px 14px', fontWeight: 600, color: 'var(--text-secondary)', fontSize: '0.8rem', textAlign: 'right' }}>
                {isHindi ? 'कार्रवाई' : 'Actions'}
              </th>
            </tr>
          </thead>
          <tbody>
            {filteredDeals.length === 0 ? (
              <tr>
                <td colSpan={8} style={{ padding: '32px', textAlign: 'center', color: '#6b7280' }}>
                  <div style={{ marginBottom: deals.length === 0 && onNewCampaign ? '12px' : 0 }}>
                    {deals.length === 0
                      ? (isHindi
                          ? 'इस फोन नंबर के लिए अभी कोई डील दर्ज नहीं है। एक अभियान बनाएं और क्रिएटर्स से संपर्क करें!'
                          : 'No deals tracked for this phone number yet. Run a brief and mark creators as contacted to start tracking.')
                      : (isHindi ? 'इस फ़िल्टर में कोई डील नहीं मिली।' : 'No deals match this status filter.')}
                  </div>
                  {deals.length === 0 && onNewCampaign && (
                    <button
                      type="button"
                      onClick={onNewCampaign}
                      className="btn-primary"
                      style={{ padding: '8px 16px', fontSize: '0.85rem' }}
                    >
                      {isHindi ? 'नया शॉप ब्रीफ बनाएं' : 'Post a Shop Brief'}
                    </button>
                  )}
                </td>
              </tr>
            ) : (
              filteredDeals.map(deal => (
                <tr key={deal.deal_id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                  <td style={{ padding: '12px 14px' }}>
                    <div style={{ fontWeight: 600, color: '#111827' }}>{deal.creator_name || 'Creator'}</div>
                    <div style={{ fontSize: '0.8rem', color: '#6b7280' }}>{deal.creator_handle || ''}</div>
                  </td>

                  <td style={{ padding: '12px 14px', color: '#374151' }}>
                    {deal.deliverable}
                  </td>

                  <td style={{ padding: '12px 14px', fontWeight: 700, color: '#b45309' }}>
                    ₹{Number(deal.rate).toLocaleString()}
                  </td>

                  <td style={{ padding: '12px 14px' }}>
                    <select
                      value={deal.status}
                      disabled={updatingId === deal.deal_id}
                      onChange={(e) => handleStatusChange(deal.deal_id, e.target.value as any)}
                      style={{
                        padding: '6px 10px',
                        borderRadius: '6px',
                        border: '1px solid #d1d5db',
                        fontSize: '0.85rem',
                        fontWeight: 600,
                        backgroundColor:
                          deal.status === 'paid' ? '#dcfce7' :
                          deal.status === 'posted' ? '#f0fdf4' :
                          deal.status === 'accepted' ? '#fef3c7' : '#f3f4f6',
                        color:
                          deal.status === 'paid' ? '#15803d' :
                          deal.status === 'posted' ? '#14532d' :
                          deal.status === 'accepted' ? '#92400e' : '#374151',
                        cursor: 'pointer'
                      }}
                    >
                      <option value="contacted">{isHindi ? 'संपर्क किया (Contacted)' : 'Contacted'}</option>
                      <option value="accepted">{isHindi ? 'स्वीकार किया (Accepted)' : 'Accepted'}</option>
                      <option value="posted">{isHindi ? 'पोस्ट हुआ (Posted)' : 'Posted'}</option>
                      <option value="paid">{isHindi ? 'भुगतान पूर्ण (Paid)' : 'Paid'}</option>
                    </select>
                  </td>

                  <td style={{ padding: '12px 14px' }}>
                    {editingProofId === deal.deal_id ? (
                      <div style={{ display: 'flex', gap: '4px' }}>
                        <input
                          type="url"
                          placeholder="https://instagram.com/reel/..."
                          value={proofInput}
                          onChange={(e) => setProofInput(e.target.value)}
                          style={{ padding: '4px 8px', fontSize: '0.8rem', borderRadius: '4px', border: '1px solid #9ca3af', width: '160px' }}
                        />
                        <button
                          onClick={() => handleSaveProof(deal.deal_id)}
                          style={{ padding: '4px 8px', backgroundColor: '#14532d', color: '#fff', border: 'none', borderRadius: '4px', fontSize: '0.8rem', cursor: 'pointer' }}
                        >
                          {isHindi ? 'सेव' : 'Save'}
                        </button>
                      </div>
                    ) : (
                      <div>
                        {deal.proof_link ? (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <a
                              href={/^https?:\/\//i.test(deal.proof_link) ? deal.proof_link : '#'}
                              target="_blank"
                              rel="noopener noreferrer"
                              style={{ color: '#14532d', textDecoration: 'none', fontSize: '0.82rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '3px' }}
                            >
                              Live Reel <ExternalLink size={12} />
                            </a>
                            <button
                              onClick={() => { setEditingProofId(deal.deal_id); setProofInput(deal.proof_link || ''); }}
                              style={{ background: 'none', border: 'none', color: '#6b7280', fontSize: '0.75rem', cursor: 'pointer', textDecoration: 'underline' }}
                            >
                              edit
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => { setEditingProofId(deal.deal_id); setProofInput(''); }}
                            style={{ backgroundColor: 'var(--bg-canvas)', border: '1px solid var(--border-subtle)', padding: '4px 10px', borderRadius: '6px', color: 'var(--text-secondary)', fontSize: '0.78rem', fontWeight: 500, cursor: 'pointer', whiteSpace: 'nowrap' }}
                          >
                            + {isHindi ? 'प्रूफ लिंक' : 'Add Link'}
                          </button>
                        )}
                      </div>
                    )}
                  </td>

                  {/* 50% Advance Checkbox */}
                  <td style={{ padding: '12px 14px', textAlign: 'center' }}>
                    <input
                      type="checkbox"
                      checked={!!deal.advance_paid || deal.paid || deal.status === 'paid'}
                      disabled={updatingId === deal.deal_id}
                      onChange={() => handleTogglePaymentStep(deal, 'advance')}
                      title="50% Advance Paid"
                      style={{ width: '17px', height: '17px', cursor: 'pointer', accentColor: '#14532D' }}
                    />
                  </td>

                  {/* 50% Final Checkbox */}
                  <td style={{ padding: '12px 14px', textAlign: 'center' }}>
                    <input
                      type="checkbox"
                      checked={!!deal.final_paid || deal.paid || deal.status === 'paid'}
                      disabled={updatingId === deal.deal_id}
                      onChange={() => handleTogglePaymentStep(deal, 'final')}
                      title="50% Final Balance Paid"
                      style={{ width: '17px', height: '17px', cursor: 'pointer', accentColor: '#14532D' }}
                    />
                  </td>

                  {/* Actions */}
                  <td style={{ padding: '12px 14px', textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                      {deal.dm_text && (
                        <button
                          type="button"
                          onClick={() => handleCopyDealDM(deal)}
                          title={isHindi ? 'DM कॉपी करें' : 'Copy DM'}
                          style={{ background: 'none', border: '1px solid var(--border-strong)', borderRadius: '6px', padding: '4px 8px', cursor: 'pointer', color: copiedId === deal.deal_id ? 'var(--green-primary)' : 'var(--text-primary)', fontSize: '0.75rem', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                        >
                          <Copy size={12} /> {copiedId === deal.deal_id ? '✓' : 'DM'}
                        </button>
                      )}
                      {deal.deal_pack_data && (
                        <button
                          type="button"
                          onClick={() => downloadDealPackPDF(deal.deal_pack_data!)}
                          title={isHindi ? 'डील PDF डाउनलोड करें' : 'Download Deal PDF'}
                          style={{ background: 'none', border: '1px solid var(--border-strong)', borderRadius: '6px', padding: '4px 8px', cursor: 'pointer', color: 'var(--amber-text)', fontSize: '0.75rem', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                        >
                          <FileText size={12} /> PDF
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDeleteDeal(deal.deal_id)}
                        title={isHindi ? 'डील हटाएं' : 'Remove Deal'}
                        style={{ background: 'none', border: '1px solid var(--error-border)', borderRadius: '6px', padding: '5px 7px', cursor: 'pointer', color: 'var(--error-text)', display: 'inline-flex', alignItems: 'center' }}
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textAlign: 'center' }}>
        {isHindi ? 'बदलाव आपके ब्राउज़र में स्वतः सुरक्षित होते हैं।' : 'Changes save automatically in your browser.'}
      </div>
    </div>
  );
};
