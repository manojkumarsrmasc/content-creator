import React from 'react';
import Analytics from './Analytics';
import QuickDraft from './QuickDraft';
import BlogList from './BlogList';

export default function Dashboard() {
  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2.25rem' }}>
      {/* Analytics Widgets (Totals + Circular Goal) */}
      <Analytics />

      {/* Main Grid: Blog List on left, Quick Draft on right */}
      <div 
        style={{ 
          display: 'grid', 
          gridTemplateColumns: 'minmax(0, 2.25fr) minmax(0, 1fr)', 
          gap: '2.25rem' 
        }}
        className="dashboard-columns-container"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>
            <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.35rem', fontWeight: 700 }}>Blog Workspace</h2>
          </div>
          <BlogList />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>
            <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.35rem', fontWeight: 700 }}>Quick Tools</h2>
          </div>
          <QuickDraft />
        </div>
      </div>

      {/* Responsive layout updates via CSS injected in index.css */}
      <style>{`
        @media (max-width: 992px) {
          .dashboard-columns-container {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
}
