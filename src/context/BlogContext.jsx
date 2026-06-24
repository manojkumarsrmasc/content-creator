import React, { createContext, useState, useEffect } from 'react';

export const BlogContext = createContext();

const DEFAULT_POSTS = [
  {
    id: 'post-1',
    title: 'Unlocking the Power of CSS Custom Properties (Variables)',
    content: `# Unlocking the Power of CSS Custom Properties

CSS Custom Properties (often referred to as **CSS Variables**) have revolutionized how we design and build interfaces. Unlike preprocessor variables (like Sass or Less), CSS variables exist in the browser and can change dynamically in real-time.

Here is why they are awesome:
1. **Dynamic Theme Switching**: You can swap color palettes instantly with a single line of JavaScript.
2. **Scoping**: Variables can be scoped globally to \`:root\` or restricted to specific elements.
3. **No Compilation Required**: Change a value in developer tools and see the update immediately.

## Quick Example

\`\`\`css
:root {
  --primary-color: #8b5cf6;
}

.button {
  background-color: var(--primary-color);
}
\`\`\`

Using them with JavaScript is extremely simple:
\`\`\`javascript
document.documentElement.style.setProperty('--primary-color', '#7c3aed');
\`\`\`

Give it a try in your next layout! It makes code clean and maintainable.`,
    category: 'Design',
    status: 'Published',
    tags: 'CSS, Web Design, Theme',
    wordCount: 165,
    readTime: 1,
    coverUrl: 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&q=80&w=800',
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 days ago
    updatedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'post-2',
    title: 'Designing a Cozy and Productive Writing Corner',
    content: `# Designing a Cozy and Productive Writing Corner

Creating a space dedicated to writing changes everything. Your physical environment directly impacts your cognitive load, focus, and creativity. 

Here are three key elements to consider when building your writing sanctuary:

### 1. Light Management
Natural light is best, but avoid direct glare on your monitor. Place your desk perpendicular to a window. For late-night sessions, use warm ambient lighting (2700K) to keep your brain relaxed.

### 2. Ergonomics & Comfort
Invest in a chair that supports your lumbar curve. Keep your feet flat on the floor. Your keyboard height should let your elbows rest at a 90-degree angle.

### 3. Visual Declutter
A clean desk leads to a focused mind. Keep only your essentials within reach:
* Your notebook or draft pad
* A beverage (coffee/tea/water)
* A high-quality pen
* Your laptop/tablet

> "Clear your space, clear your mind."

Spend 10 minutes decluttering your desk before you start. You will notice the difference immediately!`,
    category: 'Life',
    status: 'Draft',
    tags: 'Writing, Ergonomics, Workspace',
    wordCount: 172,
    readTime: 1,
    coverUrl: 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&q=80&w=800',
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), // 1 day ago
    updatedAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'post-3',
    title: 'Creating an Interactive Read-Aloud Feature in React',
    content: `# Creating an Interactive Read-Aloud Feature in React

Adding accessibility features to a blog is a great way to improve user engagement. In this post, we will walk through how to build a voice reader in React using the browser's built-in **Web Speech API**.

## The Web Speech API

The Web Speech API provides speech synthesis capabilities that let your web page "speak" text content. The core class we use is \`window.speechSynthesis\`, along with instances of \`SpeechSynthesisUtterance\`.

Let's look at the basic setup:

\`\`\`javascript
const speakText = (text) => {
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = 1.0; // speed
  utterance.pitch = 1.0;
  window.speechSynthesis.speak(utterance);
};
\`\`\`

## React Implementation

We can manage the speech playing status using React state variables for \`isPlaying\` and \`isPaused\`. We also need to handle pausing, resuming, and stopping correctly:

* **Play/Speak**: \`window.speechSynthesis.speak(utterance)\`
* **Pause**: \`window.speechSynthesis.pause()\`
* **Resume**: \`window.speechSynthesis.resume()\`
* **Cancel/Stop**: \`window.speechSynthesis.cancel()\`

This adds a beautiful, premium touch to any content-focused website and showcases excellent student initiative in accessibility engineering!`,
    category: 'Tech',
    status: 'Published',
    tags: 'React, Accessibility, WebAPI',
    wordCount: 198,
    readTime: 1,
    coverUrl: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&q=80&w=800',
    createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(), // 10 days ago
    updatedAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString()
  }
];

export const BlogProvider = ({ children }) => {
  // Post state loaded from LocalStorage
  const [posts, setPosts] = useState(() => {
    const saved = localStorage.getItem('scribblepad_posts');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Error parsing posts from local storage', e);
      }
    }
    return DEFAULT_POSTS;
  });

  // State persistence in LocalStorage
  useEffect(() => {
    localStorage.setItem('scribblepad_posts', JSON.stringify(posts));
  }, [posts]);

  // Writing goal state
  const [weeklyGoal, setWeeklyGoal] = useState(() => {
    const saved = localStorage.getItem('scribblepad_weekly_goal');
    return saved ? parseInt(saved, 10) : 3000;
  });

  useEffect(() => {
    localStorage.setItem('scribblepad_weekly_goal', weeklyGoal.toString());
  }, [weeklyGoal]);

  // App routing/navigation state (State-based routing for Vercel static deployment reliability)
  const [currentView, setCurrentView] = useState('dashboard'); // 'dashboard', 'editor', 'reader'
  const [activePostId, setActivePostId] = useState(null);
  const [navigationHistory, setNavigationHistory] = useState(['dashboard']);

  // Filters & Sorting state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [sortBy, setSortBy] = useState('newest');
  const [layoutView, setLayoutView] = useState('grid'); // 'grid' or 'list'

  // Theme state
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('scribblepad_theme');
    return saved || 'dark'; // Dark mode default as per specs
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('scribblepad_theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  // State-based router navigation helpers
  const navigateTo = (view, postId = null) => {
    setCurrentView(view);
    setActivePostId(postId);
    setNavigationHistory(prev => [...prev, view]);
  };

  const navigateBack = () => {
    if (navigationHistory.length > 1) {
      const history = [...navigationHistory];
      history.pop(); // Remove current view
      const prevView = history[history.length - 1];
      setNavigationHistory(history);
      setCurrentView(prevView);
      if (prevView === 'dashboard') {
        setActivePostId(null);
      }
    } else {
      setCurrentView('dashboard');
      setActivePostId(null);
      setNavigationHistory(['dashboard']);
    }
  };

  // CRUD Operations
  const addPost = (newPost) => {
    const postWithId = {
      ...newPost,
      id: `post-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    setPosts(prev => [postWithId, ...prev]);
    return postWithId.id;
  };

  const updatePost = (id, updatedFields) => {
    setPosts(prev => prev.map(post => {
      if (post.id === id) {
        return {
          ...post,
          ...updatedFields,
          updatedAt: new Date().toISOString()
        };
      }
      return post;
    }));
  };

  const deletePost = (id) => {
    setPosts(prev => prev.filter(post => post.id !== id));
    if (activePostId === id) {
      navigateTo('dashboard');
    }
  };

  const togglePostStatus = (id) => {
    setPosts(prev => prev.map(post => {
      if (post.id === id) {
        const nextStatus = post.status === 'Published' ? 'Draft' : 'Published';
        return {
          ...post,
          status: nextStatus,
          updatedAt: new Date().toISOString()
        };
      }
      return post;
    }));
  };

  // Data import/export operations
  const importPosts = (importedArray) => {
    if (!Array.isArray(importedArray)) return false;
    
    // Quick validation
    const validPosts = importedArray.filter(post => {
      return post && post.title && post.content && typeof post.title === 'string';
    }).map(post => ({
      ...post,
      id: post.id || `post-imported-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      status: post.status || 'Draft',
      category: post.category || 'Life',
      tags: post.tags || '',
      wordCount: post.wordCount || post.content.split(/\s+/).filter(Boolean).length || 0,
      readTime: post.readTime || Math.max(1, Math.round((post.content.split(/\s+/).filter(Boolean).length || 0) / 200)),
      coverUrl: post.coverUrl || '',
      createdAt: post.createdAt || new Date().toISOString(),
      updatedAt: post.updatedAt || new Date().toISOString()
    }));

    if (validPosts.length === 0) return false;

    setPosts(prev => {
      // Avoid exact ID collisions
      const existingIds = new Set(prev.map(p => p.id));
      const filteredImported = validPosts.map(p => {
        if (existingIds.has(p.id)) {
          return { ...p, id: `post-${Date.now()}-${Math.random().toString(36).substr(2, 5)}` };
        }
        return p;
      });
      return [...filteredImported, ...prev];
    });
    return true;
  };

  // Aggregate Analytics calculations
  const getAnalytics = () => {
    const publishedCount = posts.filter(p => p.status === 'Published').length;
    const draftCount = posts.filter(p => p.status === 'Draft').length;
    const totalWords = posts.reduce((sum, p) => sum + (p.wordCount || 0), 0);
    const totalReadTime = posts.reduce((sum, p) => sum + (p.readTime || 0), 0);

    return {
      totalCount: posts.length,
      publishedCount,
      draftCount,
      totalWords,
      totalReadTime,
      goalProgressPercent: Math.min(100, Math.round((totalWords / weeklyGoal) * 100))
    };
  };

  return (
    <BlogContext.Provider value={{
      posts,
      weeklyGoal,
      setWeeklyGoal,
      currentView,
      activePostId,
      theme,
      searchQuery,
      selectedCategory,
      selectedStatus,
      sortBy,
      layoutView,
      setSearchQuery,
      setSelectedCategory,
      setSelectedStatus,
      setSortBy,
      setLayoutView,
      toggleTheme,
      navigateTo,
      navigateBack,
      addPost,
      updatePost,
      deletePost,
      togglePostStatus,
      importPosts,
      getAnalytics
    }}>
      {children}
    </BlogContext.Provider>
  );
};
