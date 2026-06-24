import React, { useContext, useState } from 'react';
import { BlogContext } from '../context/BlogContext';
import { Download, Upload, X, CheckCircle, AlertTriangle } from 'lucide-react';

export default function ImportExportModal({ isOpen, onClose }) {
  const { posts, importPosts } = useContext(BlogContext);
  const [importStatus, setImportStatus] = useState(null); // 'success', 'error'
  const [importMessage, setImportMessage] = useState('');

  if (!isOpen) return null;

  // Handle database export to JSON file
  const handleExportJSON = () => {
    try {
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(posts, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute("href", dataStr);
      downloadAnchor.setAttribute("download", `scribblepad-backup-${new Date().toISOString().split('T')[0]}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
    } catch (e) {
      console.error('Failed to export JSON database', e);
      alert('Error backing up database.');
    }
  };

  // Handle database import from JSON file upload
  const handleImportJSON = (e) => {
    const fileReader = new FileReader();
    const file = e.target.files[0];
    
    if (!file) return;

    fileReader.onload = (event) => {
      try {
        const parsedData = JSON.parse(event.target.result);
        const success = importPosts(parsedData);
        
        if (success) {
          setImportStatus('success');
          setImportMessage(`Successfully imported posts! Your database has been merged.`);
        } else {
          setImportStatus('error');
          setImportMessage('The uploaded file does not contain a valid ScribblePad JSON structure.');
        }
      } catch (err) {
        console.error('Failed parsing JSON upload', err);
        setImportStatus('error');
        setImportMessage('Failed to parse file. Ensure it is a valid JSON document.');
      }
    };

    fileReader.readAsText(file);
  };

  return (
    <div className="modal-overlay" style={{ display: 'flex' }}>
      <div className="modal-content animate-slide-up" style={{ maxWidth: '520px' }}>
        <div className="modal-header">
          <h3 className="modal-title">Backup & Restore Center</h3>
          <button 
            className="btn btn-secondary btn-icon-only" 
            onClick={onClose} 
            style={{ width: '2rem', height: '2rem', border: 'none', background: 'transparent' }}
          >
            <X size={16} />
          </button>
        </div>

        <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
            Manage the portability of your blogs. Export a local copy of your writing, or restore previous posts from backups.
          </p>

          {/* Export section */}
          <div style={{ padding: '1.25rem', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'var(--bg-base)' }}>
            <div>
              <h4 style={{ fontWeight: 600, fontSize: '0.9375rem', marginBottom: '0.25rem' }}>Export Writing Database</h4>
              <p style={{ color: 'var(--text-tertiary)', fontSize: '0.75rem' }}>Download all posts as a single JSON backup file.</p>
            </div>
            <button className="btn btn-primary" onClick={handleExportJSON} style={{ padding: '0.5rem 1rem', fontSize: '0.8125rem' }}>
              <Download size={14} />
              <span>Export JSON</span>
            </button>
          </div>

          {/* Import section */}
          <div style={{ padding: '1.25rem', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', display: 'flex', flexDirection: 'column', gap: '0.75rem', backgroundColor: 'var(--bg-base)' }}>
            <div>
              <h4 style={{ fontWeight: 600, fontSize: '0.9375rem', marginBottom: '0.25rem' }}>Restore / Import Database</h4>
              <p style={{ color: 'var(--text-tertiary)', fontSize: '0.75rem' }}>Merge a previously exported JSON backup back into your workspace.</p>
            </div>

            <div style={{ position: 'relative', display: 'inline-block', width: '100%' }}>
              <input 
                type="file" 
                accept=".json" 
                onChange={handleImportJSON} 
                style={{ 
                  position: 'absolute', 
                  inset: 0, 
                  opacity: 0, 
                  width: '100%', 
                  cursor: 'pointer' 
                }} 
              />
              <button className="btn btn-secondary" style={{ width: '100%', display: 'flex', justifyContent: 'center' }}>
                <Upload size={14} />
                <span>Choose Backup JSON File</span>
              </button>
            </div>
          </div>

          {/* Import Alert Status Messages */}
          {importStatus === 'success' && (
            <div style={{ display: 'flex', gap: '0.5rem', padding: '0.75rem', backgroundColor: 'var(--success-bg)', color: 'var(--success)', border: '1px solid var(--success-border)', borderRadius: 'var(--radius-md)', fontSize: '0.8125rem' }}>
              <CheckCircle size={16} style={{ flexShrink: 0 }} />
              <span>{importMessage}</span>
            </div>
          )}

          {importStatus === 'error' && (
            <div style={{ display: 'flex', gap: '0.5rem', padding: '0.75rem', backgroundColor: 'var(--danger-bg)', color: 'var(--danger)', border: '1px solid var(--danger-border)', borderRadius: 'var(--radius-md)', fontSize: '0.8125rem' }}>
              <AlertTriangle size={16} style={{ flexShrink: 0 }} />
              <span>{importMessage}</span>
            </div>
          )}
        </div>

        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose} style={{ width: '100%' }}>
            Done / Close
          </button>
        </div>
      </div>
    </div>
  );
}
