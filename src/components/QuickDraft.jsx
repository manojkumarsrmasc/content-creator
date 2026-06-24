import React, { useState, useContext } from 'react';
import { BlogContext } from '../context/BlogContext';
import { Zap, AlertCircle } from 'lucide-react';

export default function QuickDraft() {
  const { addPost } = useContext(BlogContext);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please provide an idea title.');
      return;
    }

    const wordCount = content.trim() ? content.trim().split(/\s+/).filter(Boolean).length : 0;
    const readTime = Math.max(1, Math.round(wordCount / 200));

    // Add post as Draft
    addPost({
      title: title.trim(),
      content: content.trim() || '*No content added yet.*',
      category: 'Idea',
      status: 'Draft',
      tags: 'quick-draft, idea',
      wordCount,
      readTime,
      coverUrl: ''
    });

    setTitle('');
    setContent('');
    setError('');
    setMessage('Draft captured successfully!');
    
    setTimeout(() => {
      setMessage('');
    }, 3000);
  };

  return (
    <div className="card animate-slide-up" style={{ height: '100%' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
        <Zap size={20} style={{ color: 'var(--accent)' }} />
        <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.15rem', fontWeight: 700 }}>Quick Idea Capturer</h3>
      </div>
      
      <form onSubmit={handleSubmit} className="quick-draft-box">
        <div className="form-group">
          <input 
            type="text" 
            value={title} 
            onChange={(e) => setTitle(e.target.value)} 
            className="input-field" 
            placeholder="What's your blog post idea?" 
            style={{ padding: '0.625rem 0.875rem' }} // overwrite left padding since no icon
          />
        </div>
        
        <div className="form-group">
          <textarea 
            value={content} 
            onChange={(e) => setContent(e.target.value)} 
            className="input-field textarea-field" 
            placeholder="Jot down some bullet points, outlines, or tags..." 
            style={{ padding: '0.625rem 0.875rem', minHeight: '90px' }}
          />
        </div>

        {error && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', color: 'var(--danger)', fontSize: '0.8125rem' }}>
            <AlertCircle size={14} />
            <span>{error}</span>
          </div>
        )}

        {message && (
          <div className="animate-fade-in" style={{ color: 'var(--success)', fontSize: '0.8125rem', fontWeight: 500 }}>
            {message}
          </div>
        )}

        <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
          Capture as Draft
        </button>
      </form>
    </div>
  );
}
