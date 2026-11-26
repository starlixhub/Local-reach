import React from 'react';
import type { Creator } from '../lib/data';
import { TrendingUp, Sparkles, MapPin, Tag } from 'lucide-react';

interface CreatorCardProps {
  creator: Creator;
  deliverable: string;
}

export const CreatorCard: React.FC<CreatorCardProps> = ({ creator, deliverable }) => {
  const isExact = creator.match_type === 'Exact match';
  const rate = creator.calculated_rate || (deliverable === 'Reel' ? creator.rate_reel : creator.rate_story);

  return (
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
                New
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
          {creator.match_type || 'Match'}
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
          <div style={{ color: '#6b7280', fontSize: '0.75rem' }}>Followers</div>
          <div style={{ fontWeight: 600, fontSize: '0.95rem', color: '#111827' }}>
            {creator.followers >= 1000 ? `${(creator.followers / 1000).toFixed(1)}k` : creator.followers}
          </div>
        </div>
        <div>
          <div style={{ color: '#6b7280', fontSize: '0.75rem' }}>Engagement</div>
          <div style={{ fontWeight: 600, fontSize: '0.95rem', color: '#14532d', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '2px' }}>
            <TrendingUp size={12} /> {creator.engagement_rate}%
          </div>
        </div>
        <div>
          <div style={{ color: '#6b7280', fontSize: '0.75rem' }}>{deliverable} Rate</div>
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
    </div>
  );
};
