import React, { useState } from 'react';
import { useTodos } from '../../context/TodoContext';
import { TodoItem } from './TodoItem';
import { TodoEditModal } from './TodoEditModal';
import { QuickAdd } from './QuickAdd';
import { Todo } from '../../types/todo';

export const TodoList: React.FC = () => {
  const { state, actions } = useTodos();
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null);
  const [showCompleted, setShowCompleted] = useState(true);

  const filteredTodos = state.todos.filter(todo => 
    showCompleted || !todo.completed
  );

  const pendingTodos = filteredTodos.filter(todo => !todo.completed);
  const completedTodos = filteredTodos.filter(todo => todo.completed);
  const overdueTodos = actions.getOverdueTodos();
  const todaysTodos = actions.getTodaysTodos();

  const handleEditTodo = (todo: Todo) => {
    setEditingTodo(todo);
  };

  const handleCloseModal = () => {
    setEditingTodo(null);
  };

  const handleToggleTodo = async (id: string) => {
    await actions.toggleTodo(id);
  };

  const handleDeleteTodo = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this todo?')) {
      await actions.deleteTodo(id);
    }
  };

  if (state.loading) {
    return (
      <div className="todo-list-loading">
        <div className="loading-spinner"></div>
        <p>Loading todos...</p>
      </div>
    );
  }

  return (
    <div className="todo-list-container">
      <div className="todo-list-header">
        <div className="todo-stats">
          <div className="stat-item">
            <span className="stat-number">{pendingTodos.length}</span>
            <span className="stat-label">Pending</span>
          </div>
          <div className="stat-item">
            <span className="stat-number text-error">{overdueTodos.length}</span>
            <span className="stat-label">Overdue</span>
          </div>
          <div className="stat-item">
            <span className="stat-number text-warning">{todaysTodos.length}</span>
            <span className="stat-label">Due Today</span>
          </div>
          <div className="stat-item">
            <span className="stat-number text-success">{completedTodos.length}</span>
            <span className="stat-label">Completed</span>
          </div>
        </div>

        <div className="todo-controls">
          <label className="checkbox">
            <input
              type="checkbox"
              checked={showCompleted}
              onChange={(e) => setShowCompleted(e.target.checked)}
            />
            <span>Show completed</span>
          </label>
          
          <button
            className="btn btn-primary"
            onClick={() => setEditingTodo({} as Todo)}
          >
            <span>+</span>
            Add Todo
          </button>
        </div>
      </div>

      <QuickAdd />

      {state.error && (
        <div className="error-message">
          <p>{state.error}</p>
        </div>
      )}

      <div className="todo-sections">
        {/* Overdue todos */}
        {overdueTodos.length > 0 && (
          <section className="todo-section">
            <h3 className="section-title text-error">
              Overdue ({overdueTodos.length})
            </h3>
            <div className="todo-items">
              {overdueTodos.map(todo => (
                <TodoItem
                  key={todo.id}
                  todo={todo}
                  onEdit={handleEditTodo}
                  onToggle={handleToggleTodo}
                  onDelete={handleDeleteTodo}
                />
              ))}
            </div>
          </section>
        )}

        {/* Today's todos */}
        {todaysTodos.filter(t => !t.completed && !overdueTodos.includes(t)).length > 0 && (
          <section className="todo-section">
            <h3 className="section-title text-warning">
              Due Today ({todaysTodos.filter(t => !t.completed && !overdueTodos.includes(t)).length})
            </h3>
            <div className="todo-items">
              {todaysTodos
                .filter(t => !t.completed && !overdueTodos.includes(t))
                .map(todo => (
                  <TodoItem
                    key={todo.id}
                    todo={todo}
                    onEdit={handleEditTodo}
                    onToggle={handleToggleTodo}
                    onDelete={handleDeleteTodo}
                  />
                ))}
            </div>
          </section>
        )}

        {/* Upcoming todos */}
        {pendingTodos.filter(t => !overdueTodos.includes(t) && !todaysTodos.includes(t)).length > 0 && (
          <section className="todo-section">
            <h3 className="section-title">
              Upcoming ({pendingTodos.filter(t => !overdueTodos.includes(t) && !todaysTodos.includes(t)).length})
            </h3>
            <div className="todo-items">
              {pendingTodos
                .filter(t => !overdueTodos.includes(t) && !todaysTodos.includes(t))
                .map(todo => (
                  <TodoItem
                    key={todo.id}
                    todo={todo}
                    onEdit={handleEditTodo}
                    onToggle={handleToggleTodo}
                    onDelete={handleDeleteTodo}
                  />
                ))}
            </div>
          </section>
        )}

        {/* Completed todos */}
        {showCompleted && completedTodos.length > 0 && (
          <section className="todo-section">
            <h3 className="section-title text-success">
              Completed ({completedTodos.length})
            </h3>
            <div className="todo-items">
              {completedTodos.map(todo => (
                <TodoItem
                  key={todo.id}
                  todo={todo}
                  onEdit={handleEditTodo}
                  onToggle={handleToggleTodo}
                  onDelete={handleDeleteTodo}
                />
              ))}
            </div>
          </section>
        )}

        {/* Empty state */}
        {filteredTodos.length === 0 && (
          <div className="empty-state">
            <div className="empty-icon">📝</div>
            <h3>No todos yet</h3>
            <p>Create your first todo to get started!</p>
            <button
              className="btn btn-primary"
              onClick={() => setEditingTodo({} as Todo)}
            >
              Add Your First Todo
            </button>
          </div>
        )}
      </div>

      {editingTodo && (
        <TodoEditModal
          todo={editingTodo.id ? editingTodo : undefined}
          onClose={handleCloseModal}
        />
      )}
    </div>
  );
};

// Add styles for the todo list
const todoListStyles = `
.todo-list-container {
  max-width: 800px;
  margin: 0 auto;
}

.todo-list-header {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-lg);
  margin-bottom: var(--spacing-xl);
}

.todo-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: var(--spacing-md);
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: var(--spacing-md);
  background-color: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  text-align: center;
}

.stat-number {
  font-size: var(--font-size-2xl);
  font-weight: var(--font-weight-bold);
  line-height: 1;
}

.stat-label {
  font-size: var(--font-size-sm);
  color: var(--color-text-secondary);
  margin-top: var(--spacing-xs);
}

.todo-controls {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--spacing-md);
}

.todo-sections {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-xl);
}

.todo-section {
  background-color: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  overflow: hidden;
}

.section-title {
  padding: var(--spacing-md) var(--spacing-lg);
  margin: 0;
  background-color: var(--color-bg-secondary);
  border-bottom: 1px solid var(--color-border);
  font-size: var(--font-size-lg);
  font-weight: var(--font-weight-semibold);
}

.todo-items {
  display: flex;
  flex-direction: column;
}

.todo-list-loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: var(--spacing-2xl);
  text-align: center;
}

.loading-spinner {
  width: 2rem;
  height: 2rem;
  border: 2px solid var(--color-border);
  border-top: 2px solid var(--color-primary);
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: var(--spacing-md);
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.error-message {
  padding: var(--spacing-md);
  background-color: var(--color-error-light);
  color: var(--color-error);
  border: 1px solid var(--color-error);
  border-radius: var(--radius-md);
  margin-bottom: var(--spacing-lg);
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: var(--spacing-2xl);
  text-align: center;
  background-color: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
}

.empty-icon {
  font-size: 4rem;
  margin-bottom: var(--spacing-lg);
  opacity: 0.5;
}

.empty-state h3 {
  margin-bottom: var(--spacing-sm);
  color: var(--color-text-secondary);
}

.empty-state p {
  margin-bottom: var(--spacing-lg);
  color: var(--color-text-muted);
}

/* Mobile responsive */
@media (max-width: 768px) {
  .todo-controls {
    flex-direction: column;
    align-items: stretch;
  }
  
  .todo-stats {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .stat-item {
    padding: var(--spacing-sm);
  }
  
  .stat-number {
    font-size: var(--font-size-xl);
  }
}
`;

// Inject styles
if (typeof document !== 'undefined') {
  const styleElement = document.createElement('style');
  styleElement.textContent = todoListStyles;
  document.head.appendChild(styleElement);
}

