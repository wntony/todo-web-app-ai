import React from 'react';
import { Todo } from '../../types/todo';
import { formatRelativeDate, isOverdue, isDueToday, getTimeUntilDue } from '../../utils/dateUtils';
import { getRepeatDescription, getRepeatRuleFromTodo } from '../../utils/repeatRules';

interface TodoItemProps {
  todo: Todo;
  onEdit: (todo: Todo) => void;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}

export const TodoItem: React.FC<TodoItemProps> = ({
  todo,
  onEdit,
  onToggle,
  onDelete,
}) => {
  const handleToggle = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.stopPropagation();
    onToggle(todo.id);
  };

  const handleEdit = () => {
    onEdit(todo);
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDelete(todo.id);
  };

  const getDueDateStatus = () => {
    if (!todo.dueDateTime) return null;
    
    if (isOverdue(todo.dueDateTime) && !todo.completed) {
      return { type: 'overdue', text: 'Overdue' };
    }
    
    if (isDueToday(todo.dueDateTime)) {
      return { type: 'today', text: 'Due today' };
    }
    
    return { type: 'upcoming', text: getTimeUntilDue(todo.dueDateTime) };
  };

  const dueDateStatus = getDueDateStatus();
  const repeatRule = getRepeatRuleFromTodo(todo);

  return (
    <div 
      className={`todo-item ${todo.completed ? 'completed' : ''} ${dueDateStatus?.type || ''}`}
      onClick={handleEdit}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleEdit();
        }
      }}
    >
      <div className="todo-checkbox">
        <input
          type="checkbox"
          checked={todo.completed}
          onChange={handleToggle}
          onClick={(e) => e.stopPropagation()}
          aria-label={`Mark "${todo.title}" as ${todo.completed ? 'incomplete' : 'complete'}`}
        />
      </div>

      <div className="todo-content">
        <div className="todo-header">
          <h4 className="todo-title">{todo.title}</h4>
          
          <div className="todo-badges">
            {todo.pomodoroEnabled && (
              <span className="badge badge-pomodoro" title="Pomodoro enabled">
                🍅
              </span>
            )}
            
            {repeatRule && repeatRule.type !== 'none' && (
              <span className="badge badge-repeat" title={getRepeatDescription(repeatRule)}>
                🔄
              </span>
            )}
            
            {todo.reminderOffsetMinutes >= 0 && todo.dueDateTime && (
              <span className="badge badge-reminder" title="Reminder set">
                🔔
              </span>
            )}
          </div>
        </div>

        {todo.notes && (
          <p className="todo-notes">{todo.notes}</p>
        )}

        <div className="todo-meta">
          {todo.dueDateTime && (
            <div className="todo-due-date">
              <span className="due-date-icon">📅</span>
              <span className="due-date-text">
                {formatRelativeDate(todo.dueDateTime)}
              </span>
              {dueDateStatus && (
                <span className={`due-status ${dueDateStatus.type}`}>
                  {dueDateStatus.text}
                </span>
              )}
            </div>
          )}

          {todo.durationMinutes && (
            <div className="todo-duration">
              <span className="duration-icon">⏱️</span>
              <span className="duration-text">
                {todo.durationMinutes}m
              </span>
            </div>
          )}

          {todo.tags.length > 0 && (
            <div className="todo-tags">
              {todo.tags.map((tag, index) => (
                <span key={index} className="tag tag-primary">
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="todo-actions">
        <button
          className="btn btn-ghost btn-sm"
          onClick={handleEdit}
          aria-label={`Edit "${todo.title}"`}
        >
          ✏️
        </button>
        
        <button
          className="btn btn-ghost btn-sm btn-danger"
          onClick={handleDelete}
          aria-label={`Delete "${todo.title}"`}
        >
          🗑️
        </button>
      </div>
    </div>
  );
};

// Add styles for the todo item
const todoItemStyles = `
.todo-item {
  display: flex;
  align-items: flex-start;
  gap: var(--spacing-md);
  padding: var(--spacing-md) var(--spacing-lg);
  border-bottom: 1px solid var(--color-border-light);
  cursor: pointer;
  transition: background-color var(--transition-fast);
  position: relative;
}

.todo-item:hover {
  background-color: var(--color-bg-secondary);
}

.todo-item:last-child {
  border-bottom: none;
}

.todo-item.completed {
  opacity: 0.7;
}

.todo-item.completed .todo-title {
  text-decoration: line-through;
  color: var(--color-text-muted);
}

.todo-item.overdue:not(.completed) {
  border-left: 4px solid var(--color-error);
  background-color: rgba(220, 53, 69, 0.05);
}

.todo-item.today:not(.completed) {
  border-left: 4px solid var(--color-warning);
  background-color: rgba(255, 193, 7, 0.05);
}

.todo-checkbox {
  margin-top: 0.125rem;
}

.todo-checkbox input[type="checkbox"] {
  width: 1.25rem;
  height: 1.25rem;
  margin: 0;
  cursor: pointer;
}

.todo-content {
  flex: 1;
  min-width: 0;
}

.todo-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--spacing-sm);
  margin-bottom: var(--spacing-xs);
}

.todo-title {
  font-size: var(--font-size-base);
  font-weight: var(--font-weight-medium);
  margin: 0;
  line-height: var(--line-height-tight);
  word-break: break-word;
}

.todo-badges {
  display: flex;
  gap: var(--spacing-xs);
  flex-shrink: 0;
}

.badge {
  display: inline-flex;
  align-items: center;
  font-size: var(--font-size-sm);
  line-height: 1;
}

.badge-pomodoro,
.badge-repeat,
.badge-reminder {
  opacity: 0.7;
}

.todo-notes {
  font-size: var(--font-size-sm);
  color: var(--color-text-secondary);
  margin: 0 0 var(--spacing-sm) 0;
  line-height: var(--line-height-normal);
  word-break: break-word;
}

.todo-meta {
  display: flex;
  flex-wrap: wrap;
  gap: var(--spacing-md);
  align-items: center;
  font-size: var(--font-size-sm);
  color: var(--color-text-secondary);
}

.todo-due-date,
.todo-duration {
  display: flex;
  align-items: center;
  gap: var(--spacing-xs);
}

.due-date-icon,
.duration-icon {
  font-size: var(--font-size-xs);
}

.due-status {
  padding: 0.125rem 0.375rem;
  border-radius: var(--radius-full);
  font-size: var(--font-size-xs);
  font-weight: var(--font-weight-medium);
  margin-left: var(--spacing-xs);
}

.due-status.overdue {
  background-color: var(--color-error-light);
  color: var(--color-error);
}

.due-status.today {
  background-color: var(--color-warning-light);
  color: #856404;
}

.due-status.upcoming {
  background-color: var(--color-info-light);
  color: var(--color-info);
}

.todo-tags {
  display: flex;
  flex-wrap: wrap;
  gap: var(--spacing-xs);
}

.todo-actions {
  display: flex;
  gap: var(--spacing-xs);
  opacity: 0;
  transition: opacity var(--transition-fast);
}

.todo-item:hover .todo-actions {
  opacity: 1;
}

.todo-actions .btn {
  padding: var(--spacing-xs);
  min-width: auto;
  min-height: auto;
  font-size: var(--font-size-sm);
}

.todo-actions .btn-danger:hover {
  background-color: rgba(220, 53, 69, 0.1);
  color: var(--color-error);
}

/* Mobile responsive */
@media (max-width: 768px) {
  .todo-item {
    padding: var(--spacing-sm) var(--spacing-md);
    gap: var(--spacing-sm);
  }
  
  .todo-header {
    flex-direction: column;
    align-items: flex-start;
    gap: var(--spacing-xs);
  }
  
  .todo-badges {
    align-self: flex-end;
  }
  
  .todo-meta {
    flex-direction: column;
    align-items: flex-start;
    gap: var(--spacing-xs);
  }
  
  .todo-actions {
    opacity: 1;
    flex-direction: column;
  }
  
  .todo-actions .btn {
    padding: var(--spacing-xs);
  }
}

@media (max-width: 480px) {
  .todo-item {
    flex-direction: column;
    gap: var(--spacing-sm);
  }
  
  .todo-checkbox {
    align-self: flex-start;
    margin-top: 0;
  }
  
  .todo-actions {
    flex-direction: row;
    align-self: flex-end;
  }
}
`;

// Inject styles
if (typeof document !== 'undefined') {
  const styleElement = document.createElement('style');
  styleElement.textContent = todoItemStyles;
  document.head.appendChild(styleElement);
}

