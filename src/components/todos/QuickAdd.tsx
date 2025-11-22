import React, { useState } from 'react';
import { useTodos } from '../../context/TodoContext';
import { TodoFormData } from '../../types/todo';

export const QuickAdd: React.FC = () => {
  const { actions } = useTodos();
  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [isExpanded, setIsExpanded] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!title.trim()) return;

    setIsSubmitting(true);

    const todoData: TodoFormData = {
      title: title.trim(),
      notes: '',
      dueDateTime: dueDate ? `${dueDate}T09:00:00` : undefined,
      repeat: 'none',
      reminderOffsetMinutes: 15, // Default 15 minutes before
      pomodoroEnabled: false,
      tags: [],
    };

    try {
      await actions.createTodo(todoData);
      setTitle('');
      setDueDate('');
      setIsExpanded(false);
    } catch (error) {
      console.error('Failed to create todo:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleKeyDown = (e: React.KeyEvent) => {
    if (e.key === 'Escape') {
      setIsExpanded(false);
      setTitle('');
      setDueDate('');
    }
  };

  return (
    <div className="quick-add">
      <form onSubmit={handleSubmit} className="quick-add-form">
        <div className="quick-add-main">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onFocus={() => setIsExpanded(true)}
            onKeyDown={handleKeyDown}
            placeholder="Add a new todo..."
            className="quick-add-input"
            disabled={isSubmitting}
          />
          
          {isExpanded && (
            <div className="quick-add-expanded">
              <div className="form-group">
                <label htmlFor="quick-due-date" className="form-label">
                  Due Date
                </label>
                <input
                  id="quick-due-date"
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="quick-add-date"
                />
              </div>
              
              <div className="quick-add-actions">
                <button
                  type="button"
                  onClick={() => {
                    setIsExpanded(false);
                    setTitle('');
                    setDueDate('');
                  }}
                  className="btn btn-ghost btn-sm"
                  disabled={isSubmitting}
                >
                  Cancel
                </button>
                
                <button
                  type="submit"
                  disabled={!title.trim() || isSubmitting}
                  className="btn btn-primary btn-sm"
                >
                  {isSubmitting ? 'Adding...' : 'Add Todo'}
                </button>
              </div>
            </div>
          )}
        </div>
      </form>
    </div>
  );
};

// Add styles for the quick add component
const quickAddStyles = `
.quick-add {
  margin-bottom: var(--spacing-xl);
}

.quick-add-form {
  background-color: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  overflow: hidden;
  box-shadow: var(--shadow-sm);
  transition: box-shadow var(--transition-fast);
}

.quick-add-form:focus-within {
  box-shadow: var(--shadow-md);
  border-color: var(--color-primary);
}

.quick-add-main {
  padding: var(--spacing-md);
}

.quick-add-input {
  width: 100%;
  border: none;
  background: none;
  font-size: var(--font-size-base);
  padding: var(--spacing-sm) 0;
  outline: none;
}

.quick-add-input::placeholder {
  color: var(--color-text-muted);
}

.quick-add-expanded {
  margin-top: var(--spacing-md);
  padding-top: var(--spacing-md);
  border-top: 1px solid var(--color-border-light);
}

.quick-add-expanded .form-group {
  margin-bottom: var(--spacing-md);
}

.quick-add-expanded .form-label {
  font-size: var(--font-size-sm);
  margin-bottom: var(--spacing-xs);
}

.quick-add-date {
  max-width: 200px;
}

.quick-add-actions {
  display: flex;
  justify-content: flex-end;
  gap: var(--spacing-sm);
}

/* Mobile responsive */
@media (max-width: 768px) {
  .quick-add-actions {
    flex-direction: column-reverse;
  }
  
  .quick-add-actions .btn {
    width: 100%;
  }
}
`;

// Inject styles
if (typeof document !== 'undefined') {
  const styleElement = document.createElement('style');
  styleElement.textContent = quickAddStyles;
  document.head.appendChild(styleElement);
}

