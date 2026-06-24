import React, { useContext, useState } from 'react';
import { BlogContext } from './context/BlogContext';
import Dashboard from './components/Dashboard';
import Editor from './components/Editor';
import BlogViewer from './components/BlogViewer';
import ImportExportModal from './components/ImportExportModal';
import { PenTool, Moon, Sun, Database, Sparkles, BookOpen } from 'lucide-react';
import './App.css';

function App() {
  const { currentView, theme, toggleTheme, navigateTo } = useContext(BlogContext);
  const [isBackupOpen, setIsBackupOpen] = useState(false);

  return (
    <div className="app-container">
      {/* Interactive Navigation Header */}
      <nav className="navbar">
        <div className="nav-brand" onClick={() => navigateTo('dashboard')} title="Go to Dashboard">
          <div className="nav-logo-icon">
            <PenTool size={20} />
          </div>
          <span>ScribblePad</span>
        </div>

        <div className="nav-actions">
          {/* Create Blog Button */}
          <button 
            className="btn btn-primary" 
            onClick={() => navigateTo('editor')}
            title="Write a new blog post"
          >
            <Sparkles size={16} />
            <span className="hide-mobile">New Post</span>
          </button>

          {/* Backup Database */}
          <button 
            className="btn btn-secondary" 
            onClick={() => setIsBackupOpen(true)}
            title="Import or export backups"
            style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}
          >
            <Database size={16} />
            <span className="hide-mobile">Backup Hub</span>
          </button>

          {/* Theme Switcher */}
          <button 
            className="btn btn-secondary btn-icon-only" 
            onClick={toggleTheme}
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            style={{ borderRadius: '50%' }}
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>
      </nav>

      {/* Main Page Workspace */}
      <main className="main-content">
        {currentView === 'dashboard' && <Dashboard />}
        {currentView === 'editor' && <Editor />}
        {currentView === 'reader' && <BlogViewer />}
      </main>

      {/* Backup Hub Modal overlay */}
      <ImportExportModal isOpen={isBackupOpen} onClose={() => setIsBackupOpen(false)} />

      {/* Footer copyright */}
      <footer style={{ borderTop: '1px solid var(--border-color)', padding: '1.5rem', textAlign: 'center', fontSize: '0.8125rem', color: 'var(--text-tertiary)', marginTop: 'auto', backgroundColor: 'var(--bg-surface)' }}>
        <p>© {new Date().getFullYear()} ScribblePad - Built with React & Web Speech API. College Project Submission.</p>
      </footer>

      {/* Responsive display overrides for mobile navigation */}
      <style>{`
        @media (max-width: 576px) {
          .hide-mobile {
            display: none !important;
          }
          .navbar {
            padding: 0.75rem 1rem !important;
          }
        }
      `}</style>
    </div>
  );
}

export default App;
