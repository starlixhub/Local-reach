import React, { useState } from 'react';
import type { Deal, TrackerSummary } from '../lib/data';
import { updateDealStatus } from '../lib/api';
import { ExternalLink } from 'lucide-react';

interface TrackerTableProps {
  deals: Deal[];
  summary: TrackerSummary;
  onRefresh: () => void;
}

export const TrackerTable: React.FC<TrackerTableProps> = ({ deals, summary, onRefresh }) => {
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
      alert('Failed to update proof link');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleTogglePaid = async (deal: Deal) => {
    setUpdatingId(deal.deal_id);
    try {
      const nextPaid = !deal.paid;
      await updateDealStatus(deal.deal_id, {
        paid: nextPaid,
        status: nextPaid ? 'paid' : deal.status === 'paid' ? 'posted' : deal.status
      });
      onRefresh();
    } catch (e) {
      alert('Failed to toggle paid status');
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
          <div style={{ fontSize: '0.78rem', color: '#6b7280', fontWeight: 600 }}>Total Budget</div>
          <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#111827' }}>
            ₹{summary.total_budget.toLocaleString()}
          </div>
        </div>

        <div style={{ backgroundColor: '#ffffff', padding: '14px', borderRadius: '10px', border: '1px solid #e5e7eb' }}>
          <div style={{ fontSize: '0.78rem', color: '#6b7280', fontWeight: 600 }}>Committed Spent</div>
          <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#14532d' }}>
            ₹{summary.spent.toLocaleString()}
          </div>
        </div>

        <div style={{ backgroundColor: '#ffffff', padding: '14px', borderRadius: '10px', border: '1px solid #e5e7eb' }}>
          <div style={{ fontSize: '0.78rem', color: '#6b7280', fontWeight: 600 }}>Paid Amount</div>
          <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#047857' }}>
            ₹{summary.paid.toLocaleString()}
          </div>
        </div>

        <div style={{ backgroundColor: '#ffffff', padding: '14px', borderRadius: '10px', border: '1px solid #e5e7eb' }}>
          <div style={{ fontSize: '0.78rem', color: '#6b7280', fontWeight: 600 }}>Pending Payment</div>
          <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#b45309' }}>
            ₹{summary.pending.toLocaleString()}
          </div>
        </div>

        <div style={{ backgroundColor: '#ffffff', padding: '14px', borderRadius: '10px', border: '1px solid #e5e7eb' }}>
          <div style={{ fontSize: '0.78rem', color: '#6b7280', fontWeight: 600 }}>Posted / Live</div>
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
              <th style={{ padding: '12px 14px', fontWeight: 600, color: '#374151' }}>Creator</th>
              <th style={{ padding: '12px 14px', fontWeight: 600, color: '#374151' }}>Deliverable</th>
              <th style={{ padding: '12px 14px', fontWeight: 600, color: '#374151' }}>Agreed Rate</th>
              <th style={{ padding: '12px 14px', fontWeight: 600, color: '#374151' }}>Status Flow</th>
              <th style={{ padding: '12px 14px', fontWeight: 600, color: '#374151' }}>Proof Link</th>
              <th style={{ padding: '12px 14px', fontWeight: 600, color: '#374151', textAlign: 'center' }}>Paid?</th>
            </tr>
          </thead>
          <tbody>
            {deals.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ padding: '32px', textAlign: 'center', color: '#6b7280' }}>
                  No deals tracked for this phone number yet. Run a brief and mark creators as contacted to start tracking!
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
                      <option value="contacted">Contacted</option>
                      <option value="accepted">Accepted</option>
                      <option value="posted">Posted</option>
                      <option value="paid">Paid</option>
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
                          Save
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
                            + Add Proof Link
                          </button>
                        )}
                      </div>
                    )}
                  </td>

                  <td style={{ padding: '12px 14px', textAlign: 'center' }}>
                    <input
                      type="checkbox"
                      checked={deal.paid || deal.status === 'paid'}
                      disabled={updatingId === deal.deal_id}
                      onChange={() => handleTogglePaid(deal)}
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
        ✓ Changes persist automatically in database. No passwords or app installation required.
      </div>
    </div>
  );
};
