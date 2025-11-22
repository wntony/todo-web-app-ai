import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import { Todo, TodoFilters, TodoFormData } from '../types/todo';
import { storageService } from '../services/storage';
import { generateNextTodo, shouldCreateNextOccurrence } from '../utils/repeatRules';
import { notificationService } from '../services/notificationService';
import { v4 as uuidv4 } from 'uuid';

interface TodoState {
  todos: Todo[];
  loading: boolean;
  error: string | null;
  filters: TodoFilters;
}

type TodoAction =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'SET_TODOS'; payload: Todo[] }
  | { type: 'ADD_TODO'; payload: Todo }
  | { type: 'UPDATE_TODO'; payload: { id: string; updates: Partial<Todo> } }
  | { type: 'DELETE_TODO'; payload: string }
  | { type: 'SET_FILTERS'; payload: TodoFilters }
  | { type: 'TOGGLE_TODO'; payload: string };

interface TodoContextType {
  state: TodoState;
  actions: {
    loadTodos: () => Promise<void>;
    createTodo: (todoData: TodoFormData) => Promise<Todo | null>;
    updateTodo: (id: string, updates: Partial<Todo>) => Promise<Todo | null>;
    deleteTodo: (id: string) => Promise<boolean>;
    toggleTodo: (id: string) => Promise<void>;
    setFilters: (filters: TodoFilters) => void;
    getTodoById: (id: string) => Todo | undefined;
    getTodosForDate: (date: string) => Todo[];
    getOverdueTodos: () => Todo[];
    getTodaysTodos: () => Todo[];
  };
}

const initialState: TodoState = {
  todos: [],
  loading: false,
  error: null,
  filters: {},
};

const todoReducer = (state: TodoState, action: TodoAction): TodoState => {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    
    case 'SET_TODOS':
      return { ...state, todos: action.payload, loading: false };
    
    case 'ADD_TODO':
      return { 
        ...state, 
        todos: [...state.todos, action.payload].sort((a, b) => {
          if (a.dueDateTime && b.dueDateTime) {
            return new Date(a.dueDateTime).getTime() - new Date(b.dueDateTime).getTime();
          }
          if (a.dueDateTime && !b.dueDateTime) return -1;
          if (!a.dueDateTime && b.dueDateTime) return 1;
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        })
      };
    
    case 'UPDATE_TODO':
      return {
        ...state,
        todos: state.todos.map(todo =>
          todo.id === action.payload.id
            ? { ...todo, ...action.payload.updates }
            : todo
        ),
      };
    
    case 'DELETE_TODO':
      return {
        ...state,
        todos: state.todos.filter(todo => todo.id !== action.payload),
      };
    
    case 'SET_FILTERS':
      return { ...state, filters: action.payload };
    
    case 'TOGGLE_TODO':
      return {
        ...state,
        todos: state.todos.map(todo =>
          todo.id === action.payload
            ? { 
                ...todo, 
                completed: !todo.completed,
                completedAt: !todo.completed ? new Date().toISOString() : undefined,
                updatedAt: new Date().toISOString()
              }
            : todo
        ),
      };
    
    default:
      return state;
  }
};

const TodoContext = createContext<TodoContextType | undefined>(undefined);

export const useTodos = (): TodoContextType => {
  const context = useContext(TodoContext);
  if (!context) {
    throw new Error('useTodos must be used within a TodoProvider');
  }
  return context;
};

interface TodoProviderProps {
  children: ReactNode;
}

export const TodoProvider: React.FC<TodoProviderProps> = ({ children }) => {
  const [state, dispatch] = useReducer(todoReducer, initialState);

  const scheduleReminder = (todo: Todo) => {
    if (!todo.dueDateTime || todo.reminderOffsetMinutes < 0) {
      return;
    }

    const dueTime = new Date(todo.dueDateTime);
    const reminderTime = new Date(dueTime.getTime() - todo.reminderOffsetMinutes * 60 * 1000);

    // Only schedule if reminder time is in the future
    if (reminderTime > new Date()) {
      const reminder = {
        id: uuidv4(),
        todoId: todo.id,
        scheduledTime: reminderTime.toISOString(),
        title: 'Todo Reminder',
        message: `"${todo.title}" is due ${todo.reminderOffsetMinutes === 0 ? 'now' : `in ${todo.reminderOffsetMinutes} minutes`}`,
        fired: false,
      };

      notificationService.scheduleReminder(reminder);
    }
  };

  const loadTodos = async (): Promise<void> => {
    dispatch({ type: 'SET_LOADING', payload: true });
    dispatch({ type: 'SET_ERROR', payload: null });

    try {
      const result = storageService.getTodos(state.filters);
      if (result.success && result.data) {
        dispatch({ type: 'SET_TODOS', payload: result.data });
        
        // Schedule reminders for todos with due dates
        result.data.forEach(todo => {
          if (!todo.completed) {
            scheduleReminder(todo);
          }
        });
      } else {
        dispatch({ type: 'SET_ERROR', payload: result.error || 'Failed to load todos' });
      }
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'An unexpected error occurred' });
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const createTodo = async (todoData: TodoFormData): Promise<Todo | null> => {
    dispatch({ type: 'SET_ERROR', payload: null });

    try {
      const result = storageService.saveTodo({
        ...todoData,
        completed: false,
      });

      if (result.success && result.data) {
        dispatch({ type: 'ADD_TODO', payload: result.data });
        
        // Schedule reminder if needed
        scheduleReminder(result.data);
        
        return result.data;
      } else {
        dispatch({ type: 'SET_ERROR', payload: result.error || 'Failed to create todo' });
        return null;
      }
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'An unexpected error occurred' });
      return null;
    }
  };

  const updateTodo = async (id: string, updates: Partial<Todo>): Promise<Todo | null> => {
    dispatch({ type: 'SET_ERROR', payload: null });

    try {
      const result = storageService.updateTodo(id, updates);
      
      if (result.success && result.data) {
        dispatch({ type: 'UPDATE_TODO', payload: { id, updates: result.data } });
        
        // Reschedule reminder if due date or reminder offset changed
        if (updates.dueDateTime !== undefined || updates.reminderOffsetMinutes !== undefined) {
          // Cancel existing reminder
          notificationService.cancelReminder(id);
          
          // Schedule new reminder if not completed
          if (!result.data.completed) {
            scheduleReminder(result.data);
          }
        }
        
        return result.data;
      } else {
        dispatch({ type: 'SET_ERROR', payload: result.error || 'Failed to update todo' });
        return null;
      }
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'An unexpected error occurred' });
      return null;
    }
  };

  const deleteTodo = async (id: string): Promise<boolean> => {
    dispatch({ type: 'SET_ERROR', payload: null });

    try {
      const result = storageService.deleteTodo(id);
      
      if (result.success) {
        dispatch({ type: 'DELETE_TODO', payload: id });
        
        // Cancel any scheduled reminder
        notificationService.cancelReminder(id);
        
        return true;
      } else {
        dispatch({ type: 'SET_ERROR', payload: result.error || 'Failed to delete todo' });
        return false;
      }
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'An unexpected error occurred' });
      return false;
    }
  };

  const toggleTodo = async (id: string): Promise<void> => {
    const todo = state.todos.find(t => t.id === id);
    if (!todo) return;

    const wasCompleted = todo.completed;
    
    // Toggle the todo
    dispatch({ type: 'TOGGLE_TODO', payload: id });
    
    // Update in storage
    const updates: Partial<Todo> = {
      completed: !wasCompleted,
      completedAt: !wasCompleted ? new Date().toISOString() : undefined,
      updatedAt: new Date().toISOString(),
    };
    
    await storageService.updateTodo(id, updates);

    // Handle repeat rules
    if (!wasCompleted && shouldCreateNextOccurrence(todo)) {
      const nextTodo = generateNextTodo(todo);
      if (nextTodo) {
        await createTodo({
          title: nextTodo.title,
          notes: nextTodo.notes,
          dueDateTime: nextTodo.dueDateTime,
          durationMinutes: nextTodo.durationMinutes,
          repeat: nextTodo.repeat,
          reminderOffsetMinutes: nextTodo.reminderOffsetMinutes,
          pomodoroEnabled: nextTodo.pomodoroEnabled,
          tags: nextTodo.tags,
        });
      }
    }

    // Cancel reminder if completed, schedule if uncompleted
    if (!wasCompleted) {
      notificationService.cancelReminder(id);
    } else {
      scheduleReminder({ ...todo, ...updates } as Todo);
    }
  };

  const setFilters = (filters: TodoFilters): void => {
    dispatch({ type: 'SET_FILTERS', payload: filters });
  };

  const getTodoById = (id: string): Todo | undefined => {
    return state.todos.find(todo => todo.id === id);
  };

  const getTodosForDate = (date: string): Todo[] => {
    const targetDate = new Date(date);
    const startOfDay = new Date(targetDate.getFullYear(), targetDate.getMonth(), targetDate.getDate());
    const endOfDay = new Date(startOfDay.getTime() + 24 * 60 * 60 * 1000 - 1);

    return state.todos.filter(todo => {
      if (!todo.dueDateTime) return false;
      const dueDate = new Date(todo.dueDateTime);
      return dueDate >= startOfDay && dueDate <= endOfDay;
    });
  };

  const getOverdueTodos = (): Todo[] => {
    const now = new Date();
    return state.todos.filter(todo => {
      if (todo.completed || !todo.dueDateTime) return false;
      return new Date(todo.dueDateTime) < now;
    });
  };

  const getTodaysTodos = (): Todo[] => {
    const today = new Date().toISOString().split('T')[0];
    return getTodosForDate(today);
  };

  // Load todos on mount
  useEffect(() => {
    loadTodos();
  }, [state.filters]);

  // Listen for reminder fired events
  useEffect(() => {
    const handleReminderFired = (event: CustomEvent) => {
      // You could show a toast notification or update UI here
      console.log('Reminder fired:', event.detail.reminder);
    };

    window.addEventListener('reminderFired', handleReminderFired as EventListener);
    
    return () => {
      window.removeEventListener('reminderFired', handleReminderFired as EventListener);
    };
  }, []);

  const contextValue: TodoContextType = {
    state,
    actions: {
      loadTodos,
      createTodo,
      updateTodo,
      deleteTodo,
      toggleTodo,
      setFilters,
      getTodoById,
      getTodosForDate,
      getOverdueTodos,
      getTodaysTodos,
    },
  };

  return (
    <TodoContext.Provider value={contextValue}>
      {children}
    </TodoContext.Provider>
  );
};

