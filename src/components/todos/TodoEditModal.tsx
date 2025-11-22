import React, { useState, useEffect } from 'react';
import { Todo, TodoFormData, RepeatType } from '../../types/todo';
import { useTodos } from '../../context/TodoContext';
import { parseDateTimeString, createDateTimeString } from '../../utils/dateUtils';
import { getRepeatOptions } from '../../utils/repeatRules';

interface TodoEditModalProps {
  todo?: Todo;
  onClose: () => void;
}

export const TodoEditModal: React.FC<TodoEditModalProps> = ({ todo, onClose }) => {
  const { actions } = useTodos();
  const [formData, setFormData] = useState<TodoFormData>({
    title: '',
    notes: '',
    dueDateTime: undefined,
    durationMinutes: undefined,
    repeat: 'none',
    reminderOffsetMinutes: 15,
    pomodoroEnabled: false,
    tags: [],
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [tagInput, setTagInput] = useState('');

  useEffect(() => {
    if (todo) {
      const { date, time } = todo.dueDateTime 
        ? parseDateTimeString(todo.dueDateTime)
        : { date: '', time: '09:00' };

      setFormData({
        title: todo.title || '',
        notes: todo.notes || '',
        dueDateTime: todo.dueDateTime,
        durationMinutes: todo.durationMinutes,
        repeat: todo.repeat || 'none',
        reminderOffsetMinutes: todo.reminderOffsetMinutes ?? 15,
        pomodoroEnabled: todo.pomodoroEnabled || false,
        tags: todo.tags || [],
      });
    }
  }, [todo]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      if (todo?.id) {
        await actions.updateTodo(todo.id, formData);
      } else {
        await actions.createTodo(formData);
      }
      onClose();
    } catch (error) {
      console.error('Failed to save todo:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDateTimeChange = (date: string, time: string) => {
    if (date && time) {
      setFormData(prev => ({
        ...prev,
        dueDateTime: createDateTimeString(date, time),
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        dueDateTime: undefined,
      }));
    }
  };

  const handleAddTag = () => {
    if (tagInput.trim() && !formData.tags.includes(tagInput.trim())) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, tagInput.trim()],
      }));
      setTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove),
    }));
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      onClose();
    }
  };

  const { date, time } = formData.dueDateTime 
    ? parseDateTimeString(formData.dueDateTime)
    : { date: '', time: '09:00' };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()} onKeyDown={handleKeyDown}>
        <div className="modal-header">
          <h2 className="modal-title">
            {todo?.id ? 'Edit Todo' : 'Create Todo'}
          </h2>
          <button className="modal-close" onClick={onClose} aria-label="Close modal">
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-group">
              <label htmlFor="todo-title" className="form-label">
                Title *
              </label>
              <input
                id="todo-title"
                type="text"
                value={formData.title}
                onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                required
                autoFocus
                placeholder="Enter todo title..."
              />
            </div>

            <div className="form-group">
              <label htmlFor="todo-notes" className="form-label">
                Notes
              </label>
              <textarea
                id="todo-notes"
                value={formData.notes}
                onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                placeholder="Add notes or description..."
                rows={3}
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="todo-date" className="form-label">
                  Due Date
                </label>
                <input
                  id="todo-date"
                  type="date"
                  value={date}
                  onChange={(e) => handleDateTimeChange(e.target.value, time)}
                />
              </div>

              <div className="form-group">
                <label htmlFor="todo-time" className="form-label">
                  Due Time
                </label>
                <input
                  id="todo-time"
                  type="time"
                  value={time}
                  onChange={(e) => handleDateTimeChange(date, e.target.value)}
                  disabled={!date}
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="todo-duration" className="form-label">
                  Duration (minutes)
                </label>
                <input
                  id="todo-duration"
                  type="number"
                  min="1"
                  value={formData.durationMinutes || ''}
                  onChange={(e) => setFormData(prev => ({ 
                    ...prev, 
                    durationMinutes: e.target.value ? parseInt(e.target.value) : undefined 
                  }))}
                  placeholder="30"
                />
              </div>

              <div className="form-group">
                <label htmlFor="todo-reminder" className="form-label">
                  Reminder (minutes before)
                </label>
                <input
                  id="todo-reminder"
                  type="number"
                  min="0"
                  value={formData.reminderOffsetMinutes}
                  onChange={(e) => setFormData(prev => ({ 
                    ...prev, 
                    reminderOffsetMinutes: parseInt(e.target.value) || 0 
                  }))}
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="todo-repeat" className="form-label">
                Repeat
              </label>
              <select
                id="todo-repeat"
                value={formData.repeat}
                onChange={(e) => setFormData(prev => ({ 
                  ...prev, 
                  repeat: e.target.value as RepeatType 
                }))}
              >
                {getRepeatOptions().map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="checkbox">
                <input
                  type="checkbox"
                  checked={formData.pomodoroEnabled}
                  onChange={(e) => setFormData(prev => ({ 
                    ...prev, 
                    pomodoroEnabled: e.target.checked 
                  }))}
                />
                <span>Enable Pomodoro timer for this todo</span>
              </label>
            </div>

            <div className="form-group">
              <label className="form-label">Tags</label>
              <div className="tag-input-container">
                <input
                  type="text"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddTag();
                    }
                  }}
                  placeholder="Add a tag..."
                />
                <button
                  type="button"
                  onClick={handleAddTag}
                  className="btn btn-secondary btn-sm"
                  disabled={!tagInput.trim()}
                >
                  Add
                </button>
              </div>
              
              {formData.tags.length > 0 && (
                <div className="tags-list">
                  {formData.tags.map((tag, index) => (
                    <span key={index} className="tag tag-primary">
                      {tag}
                      <button
                        type="button"
                        onClick={() => handleRemoveTag(tag)}
                        className="tag-remove"
                        aria-label={`Remove ${tag} tag`}
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="modal-footer">
            <button
              type="button"
              onClick={onClose}
              className="btn btn-secondary"
              disabled={isSubmitting}
            >
              Cancel
            </button>
            
            <button
              type="submit"
              className="btn btn-primary"
              disabled={!formData.title.trim() || isSubmitting}
            >
              {isSubmitting ? 'Saving...' : (todo?.id ? 'Update Todo' : 'Create Todo')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Add styles for the todo edit modal
const todoEditModalStyles = `
.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--spacing-md);
}

.tag-input-container {
  display: flex;
  gap: var(--spacing-sm);
  margin-bottom: var(--spacing-sm);
}

.tag-input-container input {
  flex: 1;
}

.tags-list {
  display: flex;
  flex-wrap: wrap;
  gap: var(--spacing-xs);
}

.tag-remove {
  background: none;
  border: none;
  color: inherit;
  cursor: pointer;
  padding: 0;
  margin-left: var(--spacing-xs);
  font-size: var(--font-size-sm);
  line-height: 1;
}

.tag-remove:hover {
  opacity: 0.7;
}

/* Mobile responsive */
@media (max-width: 768px) {
  .form-row {
    grid-template-columns: 1fr;
  }
  
  .modal {
    margin: var(--spacing-sm);
    max-width: calc(100vw - 2 * var(--spacing-sm));
  }
  
  .tag-input-container {
    flex-direction: column;
  }
}
`;

// Inject styles
if (typeof document !== 'undefined') {
  const styleElement = document.createElement('style');
  styleElement.textContent = todoEditModalStyles;
  document.head.appendChild(styleElement);
}

