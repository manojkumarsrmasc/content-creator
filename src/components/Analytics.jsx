import React, { useContext, useState } from 'react';
import { BlogContext } from '../context/BlogContext';
import { BookOpen, CheckCircle, FileText, Clock, Target, Edit2 } from 'lucide-react';

export default function Analytics() {
  const { getAnalytics, weeklyGoal, setWeeklyGoal } = useContext(BlogContext);
  const stats = getAnalytics();
  
  const [isEditingGoal, setIsEditingGoal] = useState(false);
  const [tempGoal, setTempGoal] = useState(weeklyGoal);

  const handleSaveGoal = (e) => {
    e.preventDefault();
    const val = parseInt(tempGoal, 10);
    if (!isNaN(val) && val > 0) {
      setWeeklyGoal(val);
      setIsEditingGoal(false);
    }
  };

  const circumference = 2 * Math.PI * 50; // Radius = 50
  const strokeDashoffset = circumference - (stats.goalProgressPercent / 100) * circumference;

  return (
    <div className="dashboard-grid animate-slide-up">
      {/* Metrics Cards */}
      <div className="stats-panel">
        {/* Total Posts */}
        <div className="stat-card">
          <div className="stat-icon-wrapper" style={{ backgroundColor: 'var(--primary-glow)', color: 'var(--primary)' }}>
            <BookOpen size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-value">{stats.totalCount}</span>
            <span className="stat-label">Total Posts</span>
          </div>
        </div>

        {/* Published */}
        <div className="stat-card">
          <div className="stat-icon-wrapper" style={{ backgroundColor: 'hsla(var(--h-success), 70%, 42%, 0.1)', color: 'var(--success)' }}>
            <CheckCircle size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-value">{stats.publishedCount}</span>
            <span className="stat-label">Published</span>
          </div>
        </div>

        {/* Drafts */}
        <div className="stat-card">
          <div className="stat-icon-wrapper" style={{ backgroundColor: 'hsla(var(--h-warning), 90%, 48%, 0.1)', color: 'var(--warning)' }}>
            <FileText size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-value">{stats.draftCount}</span>
            <span className="stat-label">Draft Drafts</span>
          </div>
        </div>

        {/* Total Read Time */}
        <div className="stat-card">
          <div className="stat-icon-wrapper" style={{ backgroundColor: 'rgba(59, 130, 246, 0.1)', color: 'var(--info)' }}>
            <Clock size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-value">{stats.totalReadTime}m</span>
            <span className="stat-label">Read Time</span>
          </div>
        </div>
      </div>

      {/* Goal Widget Card */}
      <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <div className="goal-widget">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', alignSelf: 'flex-start' }}>
            <Target size={18} className="text-tertiary" style={{ color: 'var(--primary)' }} />
            <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1rem', fontWeight: 600 }}>Weekly Writing Goal</h3>
          </div>

          <div className="goal-circle-container">
            <svg className="goal-svg">
              <circle className="goal-circle-bg" cx="60" cy="60" r="50" />
              <circle 
                className="goal-circle-progress" 
                cx="60" 
                cy="60" 
                r="50" 
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
              />
            </svg>
            <div className="goal-circle-text">
              <span className="goal-pct">{stats.goalProgressPercent}%</span>
              <span className="goal-desc">{stats.totalWords} / {weeklyGoal} words</span>
            </div>
          </div>

          {isEditingGoal ? (
            <form onSubmit={handleSaveGoal} style={{ display: 'flex', gap: '0.5rem', width: '100%', marginTop: '0.5rem' }}>
              <input 
                type="number" 
                value={tempGoal} 
                onChange={(e) => setTempGoal(e.target.value)} 
                className="input-field" 
                style={{ padding: '0.375rem 0.75rem', fontSize: '0.875rem' }}
                placeholder="Set goal (words)"
                min="100"
                required
              />
              <button type="submit" className="btn btn-primary" style={{ padding: '0.375rem 0.75rem', fontSize: '0.875rem' }}>Save</button>
              <button type="button" className="btn btn-secondary" onClick={() => setIsEditingGoal(false)} style={{ padding: '0.375rem 0.75rem', fontSize: '0.875rem' }}>Cancel</button>
            </form>
          ) : (
            <button 
              className="btn btn-secondary" 
              onClick={() => { setTempGoal(weeklyGoal); setIsEditingGoal(true); }}
              style={{ padding: '0.375rem 0.75rem', fontSize: '0.8125rem', display: 'flex', alignItems: 'center', gap: '0.375rem', marginTop: '0.5rem' }}
            >
              <Edit2 size={12} />
              Adjust Word Goal
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
