import React, { useContext, useState } from 'react';
import { BlogContext } from '../context/BlogContext';
import { Search, Grid, List, Calendar, FileEdit, Trash2, BookOpen, ToggleLeft, ToggleRight, Check } from 'lucide-react';

export default function BlogList() {
  const { 
    posts, 
    navigateTo, 
    togglePostStatus, 
    deletePost,
    searchQuery, setSearchQuery,
    selectedCategory, setSelectedCategory,
    selectedStatus, setSelectedStatus,
    sortBy, setSortBy,
    layoutView, setLayoutView
  } = useContext(BlogContext);

  // Modal State for Delete
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [postToDelete, setPostToDelete] = useState(null);

  // Categories present in current posts
  const categories = ['All', ...new Set(posts.map(p => p.category).filter(Boolean))];

  // Helper: generates a unique HSL gradient based on string hash (for cover fallbacks)
  const getGradientStyle = (str) => {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    const h1 = Math.abs(hash % 360);
    const h2 = (h1 + 40) % 360;
    return `linear-gradient(135deg, hsl(${h1}, 75%, 60%) 0%, hsl(${h2}, 85%, 45%) 100%)`;
  };

  // Filter and sort logic
  const filteredPosts = posts
    .filter(post => {
      const query = searchQuery.toLowerCase();
      const matchesSearch = 
        post.title.toLowerCase().includes(query) || 
        post.content.toLowerCase().includes(query) ||
        (post.tags && post.tags.toLowerCase().includes(query));
      
      const matchesCategory = selectedCategory === 'All' || post.category === selectedCategory;
      const matchesStatus = selectedStatus === 'All' || post.status === selectedStatus;

      return matchesSearch && matchesCategory && matchesStatus;
    })
    .sort((a, b) => {
      if (sortBy === 'newest') return new Date(b.createdAt) - new Date(a.createdAt);
      if (sortBy === 'oldest') return new Date(a.createdAt) - new Date(b.createdAt);
      if (sortBy === 'title') return a.title.localeCompare(b.title);
      if (sortBy === 'wordCount') return b.wordCount - a.wordCount;
      return 0;
    });

  const triggerDeleteConfirm = (post) => {
    setPostToDelete(post);
    setDeleteModalOpen(true);
  };

  const handleConfirmDelete = () => {
    if (postToDelete) {
      deletePost(postToDelete.id);
      setDeleteModalOpen(false);
      setPostToDelete(null);
    }
  };

  return (
    <div className="blog-list-container animate-fade-in">
      {/* Filtering Header Toolbar */}
      <div className="filter-bar">
        {/* Search */}
        <div className="search-input-wrapper">
          <Search size={16} className="search-icon" />
          <input 
            type="text" 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="input-field"
            placeholder="Search posts by title, tag, or content..."
          />
        </div>

        {/* Filter Controls */}
        <div className="filter-actions">
          {/* Category */}
          <select 
            value={selectedCategory} 
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="select-field"
          >
            <option value="All">All Categories</option>
            {categories.filter(c => c !== 'All').map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>

          {/* Status */}
          <select 
            value={selectedStatus} 
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="select-field"
          >
            <option value="All">All Statuses</option>
            <option value="Published">Published</option>
            <option value="Draft">Draft</option>
          </select>

          {/* Sort */}
          <select 
            value={sortBy} 
            onChange={(e) => setSortBy(e.target.value)}
            className="select-field"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="title">Alphabetical</option>
            <option value="wordCount">Word Count</option>
          </select>

          {/* View Toggles */}
          <div style={{ display: 'flex', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: '0.125rem', backgroundColor: 'var(--bg-base)' }}>
            <button 
              className={`btn btn-icon-only ${layoutView === 'grid' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setLayoutView('grid')}
              style={{ width: '2.25rem', height: '2.25rem', padding: 0, border: 'none', boxShadow: 'none' }}
              title="Grid View"
            >
              <Grid size={16} />
            </button>
            <button 
              className={`btn btn-icon-only ${layoutView === 'list' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setLayoutView('list')}
              style={{ width: '2.25rem', height: '2.25rem', padding: 0, border: 'none', boxShadow: 'none' }}
              title="List View"
            >
              <List size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Empty State */}
      {filteredPosts.length === 0 && (
        <div className="card text-center" style={{ padding: '3rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
          <BookOpen size={48} style={{ color: 'var(--text-tertiary)' }} />
          <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.25rem' }}>No blog posts found</h3>
          <p style={{ color: 'var(--text-secondary)', maxWidth: '400px' }}>
            Try adjusting your search queries, removing active category filters, or click the "Create Post" button in the navigation header to write a new one.
          </p>
        </div>
      )}

      {/* Grid Card Layout */}
      {filteredPosts.length > 0 && layoutView === 'grid' && (
        <div className="blog-grid">
          {filteredPosts.map(post => (
            <div key={post.id} className="card card-hover blog-card animate-slide-up">
              {/* Cover Area */}
              <div 
                className="blog-card-cover" 
                style={post.coverUrl ? { backgroundImage: `url(${post.coverUrl})` } : {}}
              >
                {!post.coverUrl && (
                  <div className="blog-card-cover-fallback" style={{ background: getGradientStyle(post.title) }}>
                    {post.category}
                  </div>
                )}
              </div>

              {/* Content Area */}
              <div className="blog-card-content">
                <div className="blog-card-meta">
                  <span className={`badge ${post.status === 'Published' ? 'badge-published' : 'badge-draft'}`}>
                    {post.status}
                  </span>
                  <span className="badge badge-tag">{post.category}</span>
                </div>

                <h3 className="blog-card-title">{post.title}</h3>
                
                <p className="blog-card-excerpt">
                  {post.content ? post.content.replace(/[#*`]/g, '').substring(0, 120) + (post.content.length > 120 ? '...' : '') : ''}
                </p>

                <div className="blog-card-footer">
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    <Calendar size={12} />
                    {new Date(post.updatedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                  </span>
                  <span>{post.wordCount} words • {post.readTime} min read</span>
                </div>

                {/* Operations Toolbar */}
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '1rem', borderTop: '1px solid var(--border-color)', paddingTop: '0.75rem' }}>
                  {/* Read */}
                  <button 
                    className="btn btn-secondary" 
                    onClick={() => navigateTo('reader', post.id)}
                    style={{ padding: '0.375rem 0.75rem', fontSize: '0.8125rem' }}
                  >
                    Read
                  </button>

                  {/* Toggle Status */}
                  <button 
                    className="btn btn-secondary" 
                    onClick={() => togglePostStatus(post.id)}
                    style={{ padding: '0.375rem', display: 'flex', alignItems: 'center' }}
                    title={post.status === 'Published' ? 'Change to Draft' : 'Publish Post'}
                  >
                    {post.status === 'Published' ? (
                      <ToggleRight size={18} style={{ color: 'var(--success)' }} />
                    ) : (
                      <ToggleLeft size={18} style={{ color: 'var(--text-tertiary)' }} />
                    )}
                  </button>

                  {/* Edit */}
                  <button 
                    className="btn btn-secondary" 
                    onClick={() => navigateTo('editor', post.id)}
                    style={{ padding: '0.375rem', display: 'flex', alignItems: 'center' }}
                    title="Edit Post"
                  >
                    <FileEdit size={16} />
                  </button>

                  {/* Delete */}
                  <button 
                    className="btn btn-secondary" 
                    onClick={() => triggerDeleteConfirm(post)}
                    style={{ padding: '0.375rem', display: 'flex', alignItems: 'center', color: 'var(--danger)' }}
                    title="Delete Post"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Spreadsheet List Layout */}
      {filteredPosts.length > 0 && layoutView === 'list' && (
        <div style={{ overflowX: 'auto' }} className="animate-slide-up">
          <table className="list-view-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Category</th>
                <th>Status</th>
                <th>Word Count</th>
                <th>Read Time</th>
                <th>Last Updated</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredPosts.map(post => (
                <tr key={post.id}>
                  <td style={{ fontWeight: 600 }}>
                    <a href="#" onClick={(e) => { e.preventDefault(); navigateTo('reader', post.id); }}>
                      {post.title}
                    </a>
                  </td>
                  <td>
                    <span className="badge badge-tag">{post.category}</span>
                  </td>
                  <td>
                    <span className={`badge ${post.status === 'Published' ? 'badge-published' : 'badge-draft'}`} style={{ fontSize: '0.6875rem' }}>
                      {post.status}
                    </span>
                  </td>
                  <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.875rem' }}>{post.wordCount}</td>
                  <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.875rem' }}>{post.readTime} min</td>
                  <td style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
                    {new Date(post.updatedAt).toLocaleDateString()}
                  </td>
                  <td>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.375rem' }}>
                      <button className="btn btn-secondary" onClick={() => navigateTo('reader', post.id)} style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }}>
                        View
                      </button>
                      <button className="btn btn-secondary" onClick={() => togglePostStatus(post.id)} style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }}>
                        Status
                      </button>
                      <button className="btn btn-secondary" onClick={() => navigateTo('editor', post.id)} style={{ padding: '0.25rem', display: 'flex', alignItems: 'center' }}>
                        <FileEdit size={14} />
                      </button>
                      <button className="btn btn-secondary" onClick={() => triggerDeleteConfirm(post)} style={{ padding: '0.25rem', display: 'flex', alignItems: 'center', color: 'var(--danger)' }}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h4 className="modal-title">Delete Blog Post</h4>
            </div>
            <div className="modal-body">
              <p style={{ color: 'var(--text-secondary)' }}>
                Are you sure you want to permanently delete <strong>"{postToDelete?.title}"</strong>? This action cannot be undone.
              </p>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setDeleteModalOpen(false)}>
                Cancel
              </button>
              <button className="btn btn-danger" onClick={handleConfirmDelete}>
                Delete Permanently
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
