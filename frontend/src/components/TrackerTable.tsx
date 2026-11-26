import React, { useState } from 'react';
import type { Deal, TrackerSummary } from '../lib/data';
import { updateDealStatus } from '../lib/api';
import { ExternalLink } from 'lucide-react';

interface TrackerTableProps {
  deals: Deal[];
  summary: TrackerSummary;
  isHindi?: boolean;
  onRefresh: () => void;
}

export const TrackerTable: React.FC<TrackerTableProps> = ({ deals, summary, isHindi = false, onRefresh }) => {
  const [editingProofId, setEditingProofId] = useState<string | null>(null);
  const [proofInput, setProofInput] = useState<string>('');
  const [updatingId, setUpdatingId] = useState<string | null>(null);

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
    setUpdatingId(dealId);
    try {
      await updateDealStatus(dealId, {
        proof_link: proofInput.trim()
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
      {/* Summary KPI Cards per §6 F5 */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
        gap: '12px'
      }}>
        <div style={{ backgroundColor: '#ffffff', padding: '14px', borderRadius: '10px', border: '1px solid #e5e7eb' }}>
          <div style={{ fontSize: '0.78rem', color: '#6b7280', fontWeight: 600 }}>{isHindi ? 'कुल बजट' : 'Total Budget'}</div>
          <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#111827' }}>
            ₹{summary.total_budget.toLocaleString()}
          </div>
        </div>

        <div style={{ backgroundColor: '#ffffff', padding: '14px', borderRadius: '10px', border: '1px solid #e5e7eb' }}>
          <div style={{ fontSize: '0.78rem', color: '#6b7280', fontWeight: 600 }}>{isHindi ? 'प्रतिबद्ध खर्च' : 'Committed Spent'}</div>
          <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#14532d' }}>
            ₹{summary.spent.toLocaleString()}
          </div>
        </div>

        <div style={{ backgroundColor: '#ffffff', padding: '14px', borderRadius: '10px', border: '1px solid #e5e7eb' }}>
          <div style={{ fontSize: '0.78rem', color: '#6b7280', fontWeight: 600 }}>{isHindi ? 'भुगतान किया (Paid)' : 'Paid Amount'}</div>
          <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#047857' }}>
            ₹{summary.paid.toLocaleString()}
          </div>
        </div>

        <div style={{ backgroundColor: '#ffffff', padding: '14px', borderRadius: '10px', border: '1px solid #e5e7eb' }}>
          <div style={{ fontSize: '0.78rem', color: '#6b7280', fontWeight: 600 }}>{isHindi ? 'बकाया (Pending)' : 'Pending Payment'}</div>
          <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#b45309' }}>
            ₹{summary.pending.toLocaleString()}
          </div>
        </div>

        <div style={{ backgroundColor: '#ffffff', padding: '14px', borderRadius: '10px', border: '1px solid #e5e7eb' }}>
          <div style={{ fontSize: '0.78rem', color: '#6b7280', fontWeight: 600 }}>{isHindi ? 'लाइव पोस्ट्स' : 'Posted / Live'}</div>
          <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#2563eb' }}>
            {summary.posted_count} / {deals.length}
          </div>
        </div>
      </div>

      {/* Deals Table */}
      <div style={{
        backgroundColor: '#ffffff',
        borderRadius: '12px',
        border: '1px solid #e5e7eb',
        overflowX: 'auto',
        boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
      }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
          <thead>
            <tr style={{ backgroundColor: '#f9fafb', borderBottom: '1px solid #e5e7eb' }}>
              <th style={{ padding: '12px 14px', fontWeight: 600, color: '#374151' }}>{isHindi ? 'क्रिएटर' : 'Creator'}</th>
              <th style={{ padding: '12px 14px', fontWeight: 600, color: '#374151' }}>{isHindi ? 'प्रकार' : 'Deliverable'}</th>
              <th style={{ padding: '12px 14px', fontWeight: 600, color: '#374151' }}>{isHindi ? 'तय दर' : 'Agreed Rate'}</th>
              <th style={{ padding: '12px 14px', fontWeight: 600, color: '#374151' }}>{isHindi ? 'स्टेटस फ्लो' : 'Status Flow'}</th>
              <th style={{ padding: '12px 14px', fontWeight: 600, color: '#374151' }}>{isHindi ? 'प्रूफ लिंक' : 'Proof Link'}</th>
              <th style={{ padding: '12px 14px', fontWeight: 600, color: '#374151', textAlign: 'center' }}>
                {isHindi ? '50% अग्रिम' : '50% Advance'}
              </th>
              <th style={{ padding: '12px 14px', fontWeight: 600, color: '#374151', textAlign: 'center' }}>
                {isHindi ? '50% अंतिम' : '50% Balance'}
              </th>
            </tr>
          </thead>
          <tbody>
            {deals.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ padding: '32px', textAlign: 'center', color: '#6b7280' }}>
                  {isHindi
                    ? 'इस फोन नंबर के लिए अभी कोई डील दर्ज नहीं है। एक अभियान बनाएं और क्रिएटर्स से संपर्क करें!'
                    : 'No deals tracked for this phone number yet. Run a brief and mark creators as contacted to start tracking!'}
                </td>
              </tr>
            ) : (
              deals.map(deal => (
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
                          deal.status === 'posted' ? '#e0e7ff' :
                          deal.status === 'accepted' ? '#fef3c7' : '#f3f4f6',
                        color:
                          deal.status === 'paid' ? '#15803d' :
                          deal.status === 'posted' ? '#3730a3' :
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
                              href={deal.proof_link}
                              target="_blank"
                              rel="noreferrer"
                              style={{ color: '#2563eb', textDecoration: 'none', fontSize: '0.82rem', display: 'flex', alignItems: 'center', gap: '3px' }}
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
                            style={{ background: 'none', border: '1px dashed #d1d5db', padding: '3px 8px', borderRadius: '4px', color: '#6b7280', fontSize: '0.78rem', cursor: 'pointer' }}
                          >
                            + {isHindi ? 'प्रूफ लिंक जोड़ें' : 'Add Proof Link'}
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
                      style={{ width: '16px', height: '16px', cursor: 'pointer', accentColor: '#14532d' }}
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
                      style={{ width: '16px', height: '16px', cursor: 'pointer', accentColor: '#14532d' }}
                    />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div style={{ fontSize: '0.82rem', color: '#6b7280', textAlign: 'center' }}>
        ✓ {isHindi ? 'डेटाबेस में स्वतः सुरक्षित होता है। पासवर्ड या लॉगिन की आवश्यकता नहीं।' : 'Changes persist automatically in database. No passwords or app installation required.'}
      </div>
    </div>
  );
};
