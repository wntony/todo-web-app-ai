import React, { useState } from 'react';

type ViewType = 'todos' | 'calendar' | 'pomodoro';

interface NavigationProps {
  currentView?: ViewType;
  onViewChange?: (view: ViewType) => void;
}

export const Navigation: React.FC<NavigationProps> = ({ 
  currentView = 'todos', 
  onViewChange 
}) => {
  const [activeView, setActiveView] = useState<ViewType>(currentView);

  const handleViewChange = (view: ViewType) => {
    setActiveView(view);
    onViewChange?.(view);
  };

  return (
    <nav className="navigation">
      <div className="nav-container">
        <div className="nav-brand">
          <h1 className="nav-title">
            <span className="nav-icon">✓</span>
            TodoFocus
          </h1>
        </div>
        
        <div className="nav-links">
          <button
            className={`nav-link ${activeView === 'todos' ? 'active' : ''}`}
            onClick={() => handleViewChange('todos')}
            aria-label="View todos"
          >
            <span className="nav-link-icon">📝</span>
            <span className="nav-link-text">Todos</span>
          </button>
          
          <button
            className={`nav-link ${activeView === 'calendar' ? 'active' : ''}`}
            onClick={() => handleViewChange('calendar')}
            aria-label="View calendar"
          >
            <span className="nav-link-icon">📅</span>
            <span className="nav-link-text">Calendar</span>
          </button>
          
          <button
            className={`nav-link ${activeView === 'pomodoro' ? 'active' : ''}`}
            onClick={() => handleViewChange('pomodoro')}
            aria-label="View Pomodoro timer"
          >
            <span className="nav-link-icon">🍅</span>
            <span className="nav-link-text">Focus</span>
          </button>
        </div>

        <div className="nav-actions">
          <button 
            className="btn btn-ghost btn-sm"
            onClick={() => {/* TODO: Add settings modal */}}
            aria-label="Settings"
          >
            ⚙️
          </button>
        </div>
      </div>
    </nav>
  );
};

// Add styles for the navigation
const navigationStyles = `
.navigation {
  background-color: var(--color-surface);
  border-bottom: 1px solid var(--color-border);
  box-shadow: var(--shadow-sm);
  position: sticky;
  top: 0;
  z-index: var(--z-sticky);
}

.nav-container {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 var(--spacing-lg);
  height: var(--header-height);
  max-width: 1200px;
  margin: 0 auto;
}

.nav-brand {
  display: flex;
  align-items: center;
}

.nav-title {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  font-size: var(--font-size-xl);
  font-weight: var(--font-weight-bold);
  color: var(--color-primary);
  margin: 0;
}

.nav-icon {
  font-size: var(--font-size-2xl);
}

.nav-links {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
}

.nav-link {
  display: flex;
  align-items: center;
  gap: var(--spacing-xs);
  padding: var(--spacing-sm) var(--spacing-md);
  border: none;
  background: none;
  color: var(--color-text-secondary);
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-medium);
  border-radius: var(--radius-md);
  cursor: pointer;
  transition: all var(--transition-fast);
  text-decoration: none;
}

.nav-link:hover {
  background-color: var(--color-bg-secondary);
  color: var(--color-text);
}

.nav-link.active {
  background-color: rgba(255, 106, 0, 0.1);
  color: var(--color-primary);
}

.nav-link-icon {
  font-size: var(--font-size-base);
}

.nav-link-text {
  white-space: nowrap;
}

.nav-actions {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
}

/* Mobile responsive */
@media (max-width: 768px) {
  .nav-container {
    padding: 0 var(--spacing-md);
  }
  
  .nav-title {
    font-size: var(--font-size-lg);
  }
  
  .nav-link-text {
    display: none;
  }
  
  .nav-link {
    padding: var(--spacing-sm);
    min-width: 2.5rem;
    justify-content: center;
  }
  
  .nav-links {
    gap: var(--spacing-xs);
  }
}

@media (max-width: 480px) {
  .nav-brand .nav-title span:last-child {
    display: none;
  }
}
`;

// Inject styles
if (typeof document !== 'undefined') {
  const styleElement = document.createElement('style');
  styleElement.textContent = navigationStyles;
  document.head.appendChild(styleElement);
}

