import React, { useState, useEffect, useContext, useRef } from 'react';
import { BlogContext } from '../context/BlogContext';
import { ArrowLeft, Save, Globe, Eye, Sparkles, BookOpen, Settings2 } from 'lucide-react';

export default function Editor() {
  const { posts, activePostId, addPost, updatePost, navigateBack } = useContext(BlogContext);
  
  // Find current post (if editing)
  const isNewPost = !activePostId;
  const existingPost = posts.find(p => p.id === activePostId);

  // Form states
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('Tech');
  const [status, setStatus] = useState('Draft');
  const [tags, setTags] = useState('');
  const [coverUrl, setCoverUrl] = useState('');

  // Mobile layout tabs: 'write', 'preview', 'settings'
  const [activeTab, setActiveTab] = useState('write');
  const [isSaving, setIsSaving] = useState(false);
  const autoSaveTimer = useRef(null);

  // Initialize form if editing
  useEffect(() => {
    if (existingPost) {
      setTitle(existingPost.title || '');
      setContent(existingPost.content || '');
      setCategory(existingPost.category || 'Tech');
      setStatus(existingPost.status || 'Draft');
      setTags(existingPost.tags || '');
      setCoverUrl(existingPost.coverUrl || '');
    } else {
      // Clear form for new post
      setTitle('');
      setContent('');
      setCategory('Tech');
      setStatus('Draft');
      setTags('');
      setCoverUrl('');
    }
  }, [activePostId, existingPost]);

  // Word count and read time calculations
  const getWordCount = (txt) => {
    return txt.trim() ? txt.trim().split(/\s+/).filter(Boolean).length : 0;
  };
  const wordCount = getWordCount(content);
  const readTime = Math.max(1, Math.round(wordCount / 200));

  // Auto-Save Effect (triggers when content or title changes)
  useEffect(() => {
    // Only auto-save if we have at least a title and we're not inside a new-post creation state
    // (for new posts, we want them to explicitly click Save or capture the ID first, but we can also auto-create them)
    if (!isNewPost && existingPost) {
      if (autoSaveTimer.current) clearTimeout(autoSaveTimer.current);

      autoSaveTimer.current = setTimeout(() => {
        setIsSaving(true);
        updatePost(activePostId, {
          title,
          content,
          category,
          status,
          tags,
          coverUrl,
          wordCount,
          readTime
        });
        setTimeout(() => setIsSaving(false), 800);
      }, 1000); // 1-second debounce
    }

    return () => {
      if (autoSaveTimer.current) clearTimeout(autoSaveTimer.current);
    };
  }, [title, content, category, status, tags, coverUrl, isNewPost, activePostId]);

  // Manual save for both new and existing posts
  const handleSave = (e) => {
    if (e) e.preventDefault();
    if (!title.trim()) {
      alert('Please enter a title for your blog post.');
      return;
    }

    const postData = {
      title: title.trim(),
      content: content.trim() || '*Start writing here...*',
      category,
      status,
      tags: tags.trim(),
      coverUrl: coverUrl.trim(),
      wordCount,
      readTime
    };

    if (isNewPost) {
      const newId = addPost(postData);
      // Change to edit mode for the newly created post
      // (This activates auto-save instantly!)
      updatePost(newId, {}); // simple touch
      alert('Blog post created successfully!');
      navigateBack();
    } else {
      updatePost(activePostId, postData);
      alert('Changes saved successfully!');
      navigateBack();
    }
  };

  // Mock AI Brainstorm Outline helper (student creativity bonus)
  const handleBrainstormOutline = () => {
    const titleLower = title.toLowerCase();
    let outline = '';

    if (titleLower.includes('react') || titleLower.includes('web') || titleLower.includes('code')) {
      outline = `# Tutorial Outline: ${title || 'Your Web Tutorial'}

In this tutorial, we will explore how to build a modern web feature step-by-step.

## Introduction
* Brief overview of the technology
* Why this feature is useful
* Prerequisites needed for the tutorial

## Core Concepts
* Key definitions
* Code design pattern

## Step 1: Project Scaffolding
Set up the workspace and initialize files.

## Step 2: Implementation Details
* Write the components
* Describe key state hooks

## Step 3: Deployment
How to package and launch this on a static server (like Vercel).

## Conclusion
* Summary of what we built
* Next steps or challenges for practice
`;
    } else if (titleLower.includes('travel') || titleLower.includes('guide') || titleLower.includes('trip')) {
      outline = `# Travel Guide: ${title || 'My Next Adventure'}

An immersive travel story and practical guide for exploring your next destination.

## Overview
* Destination summary
* Recommended length of stay
* Best season to visit

## Top 3 Attractions
1. **The Landmarks**: Historic sites worth visiting
2. **Hidden Gems**: Off-the-beaten-path locations
3. **Local Culinary**: What foods you must try

## Practical Budgeting Tips
* Accommodation reviews
* Transportation hacks

## Summary & Itinerary
A checklist of activities for a weekend getaway.
`;
    } else {
      // Default outlines
      outline = `# Blog Post: ${title || 'Untitled Post'}

Provide an engaging hook to grab your reader's attention right away.

## The Problem
What challenge does this post address? Why is it relevant?

## The Solution / Core Arguments
* **Point 1**: Core insight with supportive facts
* **Point 2**: Additional considerations
* **Point 3**: Practical examples

> "Insert a powerful quote or summary statement that readers can tweet or share."

## Actionable Takeaways
A list of bullet points readers can implement today.

## Final Thoughts
Wrap up your arguments and include a Call to Action (e.g., leave a comment below!).
`;
    }

    if (content.trim()) {
      const confirmOutline = window.confirm(
        "This will overwrite your current draft content with a brainstorm outline. Do you wish to proceed?"
      );
      if (!confirmOutline) return;
    }

    setContent(outline);
  };

  // Custom regex Markdown parser
  const renderMarkdown = (markdownText) => {
    if (!markdownText) return { __html: '<p style="color: var(--text-tertiary);">Live preview will appear here...</p>' };

    let html = markdownText
      // Escaping HTML elements to prevent XSS
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");

    // Headers
    html = html.replace(/^### (.*$)/gim, '<h3>$1</h3>');
    html = html.replace(/^## (.*$)/gim, '<h2>$1</h2>');
    html = html.replace(/^# (.*$)/gim, '<h1>$1</h1>');

    // Blockquotes
    html = html.replace(/^\> (.*$)/gim, '<blockquote>$1</blockquote>');

    // Pre/Code blocks
    html = html.replace(/\`\`\`([\s\S]*?)\`\`\`/gm, '<pre><code>$1</code></pre>');
    html = html.replace(/\`([^\`]+)\`/gm, '<code>$1</code>');

    // Bold & Italics
    html = html.replace(/\*\*([^\*]+)\*\*/gm, '<strong>$1</strong>');
    html = html.replace(/\*([^\*]+)\*/gm, '<em>$1</em>');

    // Lists (unordered)
    html = html.replace(/^\s*[\-\*]\s+(.*$)/gim, '<li>$1</li>');
    // Wrap consecutive list items in <ul>
    html = html.replace(/(<li>.*<\/li>)/gm, '<ul>$1</ul>');
    // Clean up adjacent ul tags
    html = html.replace(/<\/ul>\s*<ul>/gm, '');

    // Line breaks (markdown paragraphs)
    html = html.replace(/\n\n/g, '</p><p>');
    html = html.replace(/\n/g, '<br/>');

    // Wrap single paragraphs
    html = `<p>${html}</p>`;

    return { __html: html };
  };

  return (
    <div className="editor-layout animate-fade-in">
      {/* Top Header */}
      <div className="editor-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <button className="btn btn-secondary btn-icon-only" onClick={navigateBack} title="Back to Dashboard">
            <ArrowLeft size={18} />
          </button>
          <div>
            <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.25rem', fontWeight: 700, margin: 0 }}>
              {isNewPost ? 'Create New Post' : 'Edit Post'}
            </h2>
            {isNewPost ? (
              <span style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>Draft your next masterpiece</span>
            ) : (
              <div className="editor-autosave-indicator">
                <div className="editor-autosave-dot" />
                <span>{isSaving ? 'Saving changes...' : 'Draft auto-saved'}</span>
              </div>
            )}
          </div>
        </div>

        {/* Action Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <button 
            type="button" 
            onClick={handleBrainstormOutline}
            className="btn btn-secondary"
            style={{ color: 'var(--primary)', borderColor: 'var(--primary-glow)' }}
            title="Brainstorm Outline with MOCK AI"
          >
            <Sparkles size={16} />
            <span>Brainstorm</span>
          </button>
          
          <button type="button" onClick={handleSave} className="btn btn-primary">
            <Save size={16} />
            <span>Save & Exit</span>
          </button>
        </div>
      </div>

      {/* Mobile view tabs */}
      <div className="mobile-tabs-bar" style={{ display: 'none', borderBottom: '1px solid var(--border-color)', backgroundColor: 'var(--bg-surface)' }}>
        <button 
          className={`tab-btn ${activeTab === 'write' ? 'active' : ''}`}
          onClick={() => setActiveTab('write')}
        >
          <BookOpen size={14} /> Write
        </button>
        <button 
          className={`tab-btn ${activeTab === 'preview' ? 'active' : ''}`}
          onClick={() => setActiveTab('preview')}
        >
          <Eye size={14} /> Preview
        </button>
        <button 
          className={`tab-btn ${activeTab === 'settings' ? 'active' : ''}`}
          onClick={() => setActiveTab('settings')}
        >
          <Settings2 size={14} /> Config
        </button>
      </div>

      {/* Main Workspace */}
      <div className="editor-body">
        {/* Editor Area (Write) */}
        <div 
          className="editor-pane"
          style={activeTab === 'write' ? {} : { display: 'none' }}
        >
          <input 
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="editor-title-input"
            placeholder="Post Title..."
          />
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="editor-textarea"
            placeholder="Start writing in markdown here... Try headers (#), bold (**), or quotes (>)"
          />
          <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', borderTop: '1px solid var(--border-color)', paddingTop: '0.5rem', marginTop: '1rem', display: 'flex', justifyContent: 'space-between' }}>
            <span>Markdown Syntax Enabled</span>
            <span>{wordCount} words • {readTime} min read</span>
          </div>
        </div>

        {/* Live Preview Area */}
        <div 
          className="editor-preview-pane"
          style={activeTab === 'preview' ? {} : { display: 'none' }}
        >
          <div style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', justifyBetween: 'space-between', color: 'var(--text-tertiary)' }}>
            <span style={{ fontSize: '0.8125rem', fontWeight: 600, textTransform: 'uppercase' }}>Live Rendering Preview</span>
          </div>
          <div className="markdown-preview" dangerouslySetInnerHTML={renderMarkdown(content)} />
        </div>

        {/* Settings Configuration Sidebar */}
        <div 
          className="editor-sidebar-pane"
          style={activeTab === 'settings' ? {} : { display: 'none' }}
        >
          <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1rem', fontWeight: 700, borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem', marginBottom: '0.5rem' }}>Post Settings</h3>
          
          {/* Category */}
          <div className="form-group">
            <label className="form-label">Category</label>
            <select 
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="select-field"
              style={{ width: '100%' }}
            >
              <option value="Tech">Tech</option>
              <option value="Design">Design</option>
              <option value="Life">Life</option>
              <option value="Travel">Travel</option>
              <option value="Marketing">Marketing</option>
              <option value="Idea">Idea</option>
            </select>
          </div>

          {/* Status */}
          <div className="form-group">
            <label className="form-label">Publication Status</label>
            <select 
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="select-field"
              style={{ width: '100%' }}
            >
              <option value="Draft">Draft</option>
              <option value="Published">Published</option>
            </select>
          </div>

          {/* Tags */}
          <div className="form-group">
            <label className="form-label">Tags (comma-separated)</label>
            <input 
              type="text"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              className="input-field"
              placeholder="e.g. React, Tutorial, AI"
              style={{ padding: '0.5rem 0.75rem', fontSize: '0.875rem' }}
            />
          </div>

          {/* Cover Image URL */}
          <div className="form-group">
            <label className="form-label">Cover Image URL</label>
            <input 
              type="text"
              value={coverUrl}
              onChange={(e) => setCoverUrl(e.target.value)}
              className="input-field"
              placeholder="Paste absolute https:// image URL..."
              style={{ padding: '0.5rem 0.75rem', fontSize: '0.875rem' }}
            />
            {coverUrl.trim() && (
              <div 
                style={{ 
                  marginTop: '0.5rem', 
                  height: '80px', 
                  borderRadius: 'var(--radius-sm)', 
                  backgroundSize: 'cover', 
                  backgroundPosition: 'center', 
                  backgroundImage: `url(${coverUrl})`,
                  border: '1px solid var(--border-color)'
                }} 
              />
            )}
          </div>
        </div>
      </div>

      {/* CSS overrides for editor responsiveness */}
      <style>{`
        .tab-btn {
          flex: 1;
          background: transparent;
          border: none;
          padding: 0.75rem;
          font-weight: 600;
          font-size: 0.8125rem;
          color: var(--text-secondary);
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.25rem;
          border-bottom: 2px solid transparent;
          transition: all var(--transition-fast);
        }
        .tab-btn.active {
          border-bottom-color: var(--primary);
          color: var(--primary);
          background-color: var(--primary-glow);
        }
        @media (max-width: 900px) {
          .mobile-tabs-bar {
            display: flex !important;
          }
          .editor-layout {
            height: calc(100vh - 60px) !important;
          }
          .editor-pane, .editor-preview-pane, .editor-sidebar-pane {
            overflow-y: auto !important;
            height: calc(100vh - 150px) !important;
          }
        }
        @media (min-width: 901px) {
          .editor-pane, .editor-preview-pane, .editor-sidebar-pane {
            display: flex !important;
          }
        }
      `}</style>
    </div>
  );
}
