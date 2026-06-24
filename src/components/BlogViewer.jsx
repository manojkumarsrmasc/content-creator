import React, { useContext, useState, useEffect, useRef } from 'react';
import { BlogContext } from '../context/BlogContext';
import { ArrowLeft, Play, Pause, Square, Volume2, User, Clock, Calendar } from 'lucide-react';

export default function BlogViewer() {
  const { posts, activePostId, navigateBack } = useContext(BlogContext);
  const post = posts.find(p => p.id === activePostId);

  // Typography controls
  const [fontSize, setFontSize] = useState('medium'); // 'small', 'medium', 'large'
  const [fontFamily, setFontFamily] = useState('sans'); // 'sans', 'serif', 'mono'

  // Text-To-Speech states
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const utteranceRef = useRef(null);

  // Clean speech synthesis on component unmount
  useEffect(() => {
    return () => {
      window.speechSynthesis.cancel();
    };
  }, []);

  if (!post) {
    return (
      <div className="card text-center" style={{ padding: '2rem' }}>
        <h3>Post not found</h3>
        <button className="btn btn-primary" onClick={navigateBack} style={{ marginTop: '1rem' }}>
          Back to Dashboard
        </button>
      </div>
    );
  }

  // Typography style mapping
  const getArticleStyles = () => {
    let size = '1.05rem';
    if (fontSize === 'small') size = '0.95rem';
    if (fontSize === 'large') size = '1.25rem';

    let family = 'var(--font-sans)';
    if (fontFamily === 'serif') family = 'Georgia, Cambria, "Times New Roman", Times, serif';
    if (fontFamily === 'mono') family = 'var(--font-mono)';

    return {
      fontSize: size,
      fontFamily: family,
      lineHeight: '1.85',
      color: 'var(--text-secondary)',
      transition: 'font-size 0.2s ease, font-family 0.2s ease'
    };
  };

  // Helper: custom regex markdown parser for reader
  const renderMarkdown = (markdownText) => {
    if (!markdownText) return '';

    let html = markdownText
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");

    html = html.replace(/^### (.*$)/gim, '<h3>$1</h3>');
    html = html.replace(/^## (.*$)/gim, '<h2>$1</h2>');
    html = html.replace(/^# (.*$)/gim, '<h1>$1</h1>');
    html = html.replace(/^\> (.*$)/gim, '<blockquote>$1</blockquote>');
    html = html.replace(/\`\`\`([\s\S]*?)\`\`\`/gm, '<pre><code>$1</code></pre>');
    html = html.replace(/\`([^\`]+)\`/gm, '<code>$1</code>');
    html = html.replace(/\*\*([^\*]+)\*\*/gm, '<strong>$1</strong>');
    html = html.replace(/\*([^\*]+)\*/gm, '<em>$1</em>');
    html = html.replace(/^\s*[\-\*]\s+(.*$)/gim, '<li>$1</li>');
    html = html.replace(/(<li>.*<\/li>)/gm, '<ul>$1</ul>');
    html = html.replace(/<\/ul>\s*<ul>/gm, '');
    html = html.replace(/\n\n/g, '</p><p>');
    html = html.replace(/\n/g, '<br/>');

    return { __html: `<p>${html}</p>` };
  };

  // Web Speech API Handlers
  const handleStartSpeak = () => {
    // Stop any playing audio
    window.speechSynthesis.cancel();

    // Clean markdown elements from content to speak
    const cleanText = post.content
      .replace(/[#*`>]/g, '') // remove markdown symbols
      .replace(/\[([^\]]+)\]\([^\)]+\)/g, '$1') // replace markdown links with title
      .trim();

    if (!cleanText) return;

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = 1.0;
    utterance.pitch = 1.0;

    utterance.onend = () => {
      setIsPlaying(false);
      setIsPaused(false);
    };

    utterance.onerror = (e) => {
      console.error('Speech synthesis error', e);
      setIsPlaying(false);
      setIsPaused(false);
    };

    utteranceRef.current = utterance;
    setIsPlaying(true);
    setIsPaused(false);
    window.speechSynthesis.speak(utterance);
  };

  const handlePauseSpeak = () => {
    if (isPlaying && !isPaused) {
      window.speechSynthesis.pause();
      setIsPaused(true);
    }
  };

  const handleResumeSpeak = () => {
    if (isPlaying && isPaused) {
      window.speechSynthesis.resume();
      setIsPaused(false);
    }
  };

  const handleStopSpeak = () => {
    window.speechSynthesis.cancel();
    setIsPlaying(false);
    setIsPaused(false);
  };

  return (
    <div className="reader-container animate-fade-in">
      {/* Navigation and Title area */}
      <div className="reader-header">
        <button 
          className="btn btn-secondary" 
          onClick={navigateBack}
          style={{ marginBottom: '1.25rem', padding: '0.5rem 1rem', fontSize: '0.875rem' }}
        >
          <ArrowLeft size={16} />
          <span>Back to Dashboard</span>
        </button>

        <h1 className="reader-title">{post.title}</h1>

        <div className="reader-meta-bar">
          <div className="reader-author-info">
            <div className="reader-avatar">
              {post.category.substring(0, 2).toUpperCase()}
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.875rem', fontWeight: 600 }}>
                <User size={12} />
                <span>Content Creator</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                  <Calendar size={10} />
                  {new Date(post.createdAt).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                  <Clock size={10} />
                  {post.readTime} min read ({post.wordCount} words)
                </span>
              </div>
            </div>
          </div>

          {/* Typography Controls Widget */}
          <div className="reader-text-controls">
            {/* Font size */}
            <div style={{ display: 'flex', borderRight: '1px solid var(--border-color)', paddingRight: '0.5rem', marginRight: '0.5rem' }}>
              <button 
                className={`font-size-btn ${fontSize === 'small' ? 'active' : ''}`}
                onClick={() => setFontSize('small')}
                title="Small text"
              >
                A-
              </button>
              <button 
                className={`font-size-btn ${fontSize === 'medium' ? 'active' : ''}`}
                onClick={() => setFontSize('medium')}
                title="Normal text"
              >
                A
              </button>
              <button 
                className={`font-size-btn ${fontSize === 'large' ? 'active' : ''}`}
                onClick={() => setFontSize('large')}
                title="Large text"
              >
                A+
              </button>
            </div>

            {/* Font family */}
            <select 
              value={fontFamily}
              onChange={(e) => setFontFamily(e.target.value)}
              className="select-field"
              style={{ padding: '0.25rem 1.5rem 0.25rem 0.5rem', fontSize: '0.75rem', height: 'auto', border: 'none', backgroundPosition: 'right 0.35rem center' }}
            >
              <option value="sans">Sans</option>
              <option value="serif">Serif</option>
              <option value="mono">Mono</option>
            </select>
          </div>
        </div>
      </div>

      {/* Voice accessibility Player Bar */}
      <div className="audio-read-bar animate-slide-up">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Volume2 size={18} style={{ color: 'var(--primary)' }} />
          <span style={{ fontSize: '0.875rem', fontWeight: 600 }}>Audio Accessibility Player</span>
        </div>

        <div className="audio-controls">
          {/* Sound wave graphic */}
          <div className={`sound-wave ${isPlaying && !isPaused ? 'playing' : ''}`}>
            <div className="wave-bar" />
            <div className="wave-bar" />
            <div className="wave-bar" />
            <div className="wave-bar" />
            <div className="wave-bar" />
          </div>

          {!isPlaying ? (
            <button className="btn btn-primary" onClick={handleStartSpeak} style={{ padding: '0.375rem 0.75rem', fontSize: '0.75rem' }}>
              <Play size={12} fill="white" />
              <span>Read Aloud</span>
            </button>
          ) : (
            <div style={{ display: 'flex', gap: '0.375rem' }}>
              {isPaused ? (
                <button className="btn btn-secondary" onClick={handleResumeSpeak} style={{ padding: '0.375rem 0.75rem', fontSize: '0.75rem' }}>
                  <Play size={12} />
                  <span>Resume</span>
                </button>
              ) : (
                <button className="btn btn-secondary" onClick={handlePauseSpeak} style={{ padding: '0.375rem 0.75rem', fontSize: '0.75rem' }}>
                  <Pause size={12} />
                  <span>Pause</span>
                </button>
              )}
              <button className="btn btn-danger" onClick={handleStopSpeak} style={{ padding: '0.375rem 0.75rem', fontSize: '0.75rem' }}>
                <Square size={12} fill="white" />
                <span>Stop</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Blog Article Cover Image (if url provided) */}
      {post.coverUrl && (
        <div 
          style={{ 
            width: '100%', 
            height: '350px', 
            borderRadius: 'var(--radius-lg)', 
            backgroundSize: 'cover', 
            backgroundPosition: 'center', 
            backgroundImage: `url(${post.coverUrl})`,
            marginBottom: '2rem',
            border: '1px solid var(--border-color)'
          }}
        />
      )}

      {/* Main Post Article Content */}
      <article style={getArticleStyles()} className="markdown-preview" dangerouslySetInnerHTML={renderMarkdown(post.content)} />
    </div>
  );
}
