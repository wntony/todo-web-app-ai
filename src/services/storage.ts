import { v4 as uuidv4 } from 'uuid';
import type { AppData, StorageResult, BackupData } from '../types/storage';
import type { Todo, TodoFilters } from '../types/todo';
import type { PomodoroSession } from '../types/pomodoro';
import type { ScheduledReminder } from '../types/notification';

const STORAGE_KEY = 'todoapp_v1';
const CURRENT_VERSION = '1.0.0';

class StorageService {
  private getDefaultData(): AppData {
    return {
      version: CURRENT_VERSION,
      todos: [],
      pomodoroSessions: [],
      settings: {
        pomodoro: {
          workDuration: 25,
          shortBreakDuration: 5,
          longBreakDuration: 15,
          longBreakInterval: 4,
          autoStartBreaks: false,
          autoStartWork: false,
          soundEnabled: true,
          notificationsEnabled: true,
        },
        notifications: {
          enabled: true,
          soundEnabled: true,
          permission: 'default' as NotificationPermission,
        },
        theme: {
          primaryColor: '#ff6a00',
          backgroundColor: '#ffffff',
          textColor: '#333333',
          fontSize: 'medium' as const,
          compactMode: false,
        },
        calendar: {
          defaultView: 'month' as const,
          weekStartsOn: 1, // Monday
          showWeekNumbers: false,
          timeFormat: '24h' as const,
        },
        general: {
          autoSave: true,
          confirmDelete: true,
          showCompletedTodos: true,
          defaultDuration: 30,
          quickAddEnabled: true,
        },
      },
      reminders: [],
      nextId: 1,
    };
  }

  private generateId(): string {
    return uuidv4();
  }

  saveData(data: AppData): StorageResult<AppData> {
    try {
      const serialized = JSON.stringify(data);
      localStorage.setItem(STORAGE_KEY, serialized);
      return { success: true, data };
    } catch (error) {
      console.error('Failed to save data to localStorage:', error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown storage error' 
      };
    }
  }

  loadData(): StorageResult<AppData> {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (!stored) {
        const defaultData = this.getDefaultData();
        this.saveData(defaultData);
        return { success: true, data: defaultData };
      }

      const data: AppData = JSON.parse(stored);
      
      // Basic validation
      if (!data.version || !Array.isArray(data.todos)) {
        throw new Error('Invalid data format');
      }

      return { success: true, data };
    } catch (error) {
      console.error('Failed to load data from localStorage:', error);
      const defaultData = this.getDefaultData();
      this.saveData(defaultData);
      return { 
        success: false, 
        data: defaultData,
        error: error instanceof Error ? error.message : 'Failed to load data' 
      };
    }
  }

  // Todo operations
  saveTodo(todo: Omit<Todo, 'id' | 'createdAt' | 'updatedAt'>): StorageResult<Todo> {
    const result = this.loadData();
    if (!result.success || !result.data) {
      return { success: false, error: 'Failed to load existing data' };
    }

    const now = new Date().toISOString();
    const newTodo: Todo = {
      ...todo,
      id: this.generateId(),
      createdAt: now,
      updatedAt: now,
    };

    result.data.todos.push(newTodo);
    const saveResult = this.saveData(result.data);
    
    return saveResult.success 
      ? { success: true, data: newTodo }
      : { success: false, error: saveResult.error };
  }

  updateTodo(id: string, updates: Partial<Todo>): StorageResult<Todo> {
    const result = this.loadData();
    if (!result.success || !result.data) {
      return { success: false, error: 'Failed to load existing data' };
    }

    const todoIndex = result.data.todos.findIndex(t => t.id === id);
    if (todoIndex === -1) {
      return { success: false, error: 'Todo not found' };
    }

    const updatedTodo = {
      ...result.data.todos[todoIndex],
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    result.data.todos[todoIndex] = updatedTodo;
    const saveResult = this.saveData(result.data);
    
    return saveResult.success 
      ? { success: true, data: updatedTodo }
      : { success: false, error: saveResult.error };
  }

  deleteTodo(id: string): StorageResult<boolean> {
    const result = this.loadData();
    if (!result.success || !result.data) {
      return { success: false, error: 'Failed to load existing data' };
    }

    const initialLength = result.data.todos.length;
    result.data.todos = result.data.todos.filter(t => t.id !== id);
    
    if (result.data.todos.length === initialLength) {
      return { success: false, error: 'Todo not found' };
    }

    const saveResult = this.saveData(result.data);
    return saveResult.success 
      ? { success: true, data: true }
      : { success: false, error: saveResult.error };
  }

  getTodos(filters?: TodoFilters): StorageResult<Todo[]> {
    const result = this.loadData();
    if (!result.success || !result.data) {
      return { success: false, error: 'Failed to load data' };
    }

    let todos = [...result.data.todos];

    if (filters) {
      if (filters.completed !== undefined) {
        todos = todos.filter(t => t.completed === filters.completed);
      }
      
      if (filters.tags && filters.tags.length > 0) {
        todos = todos.filter(t => 
          filters.tags!.some(tag => t.tags.includes(tag))
        );
      }
      
      if (filters.dateRange) {
        todos = todos.filter(t => {
          if (!t.dueDateTime) return false;
          const dueDate = new Date(t.dueDateTime);
          const start = new Date(filters.dateRange!.start);
          const end = new Date(filters.dateRange!.end);
          return dueDate >= start && dueDate <= end;
        });
      }
      
      if (filters.search) {
        const searchLower = filters.search.toLowerCase();
        todos = todos.filter(t => 
          t.title.toLowerCase().includes(searchLower) ||
          t.notes.toLowerCase().includes(searchLower) ||
          t.tags.some(tag => tag.toLowerCase().includes(searchLower))
        );
      }
    }

    // Sort by due date, then by creation date
    todos.sort((a, b) => {
      if (a.dueDateTime && b.dueDateTime) {
        return new Date(a.dueDateTime).getTime() - new Date(b.dueDateTime).getTime();
      }
      if (a.dueDateTime && !b.dueDateTime) return -1;
      if (!a.dueDateTime && b.dueDateTime) return 1;
      return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    });

    return { success: true, data: todos };
  }

  // Pomodoro operations
  savePomodoroSession(session: Omit<PomodoroSession, 'id'>): StorageResult<PomodoroSession> {
    const result = this.loadData();
    if (!result.success || !result.data) {
      return { success: false, error: 'Failed to load existing data' };
    }

    const newSession: PomodoroSession = {
      ...session,
      id: this.generateId(),
    };

    result.data.pomodoroSessions.push(newSession);
    const saveResult = this.saveData(result.data);
    
    return saveResult.success 
      ? { success: true, data: newSession }
      : { success: false, error: saveResult.error };
  }

  getPomodoroSessions(todoId?: string): StorageResult<PomodoroSession[]> {
    const result = this.loadData();
    if (!result.success || !result.data) {
      return { success: false, error: 'Failed to load data' };
    }

    let sessions = [...result.data.pomodoroSessions];
    
    if (todoId) {
      sessions = sessions.filter(s => s.todoId === todoId);
    }

    sessions.sort((a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime());

    return { success: true, data: sessions };
  }

  // Reminder operations
  saveReminder(reminder: ScheduledReminder): StorageResult<ScheduledReminder> {
    const result = this.loadData();
    if (!result.success || !result.data) {
      return { success: false, error: 'Failed to load existing data' };
    }

    const existingIndex = result.data.reminders.findIndex(r => r.id === reminder.id);
    if (existingIndex >= 0) {
      result.data.reminders[existingIndex] = reminder;
    } else {
      result.data.reminders.push(reminder);
    }

    const saveResult = this.saveData(result.data);
    return saveResult.success 
      ? { success: true, data: reminder }
      : { success: false, error: saveResult.error };
  }

  deleteReminder(id: string): StorageResult<boolean> {
    const result = this.loadData();
    if (!result.success || !result.data) {
      return { success: false, error: 'Failed to load existing data' };
    }

    result.data.reminders = result.data.reminders.filter(r => r.id !== id);
    const saveResult = this.saveData(result.data);
    
    return saveResult.success 
      ? { success: true, data: true }
      : { success: false, error: saveResult.error };
  }

  getUpcomingReminders(days: number = 7): StorageResult<ScheduledReminder[]> {
    const result = this.loadData();
    if (!result.success || !result.data) {
      return { success: false, error: 'Failed to load data' };
    }

    const now = new Date();
    const futureDate = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);

    const upcomingReminders = result.data.reminders
      .filter(r => !r.fired)
      .filter(r => {
        const reminderTime = new Date(r.scheduledTime);
        return reminderTime >= now && reminderTime <= futureDate;
      })
      .sort((a, b) => new Date(a.scheduledTime).getTime() - new Date(b.scheduledTime).getTime());

    return { success: true, data: upcomingReminders };
  }

  // Backup and restore
  exportData(): StorageResult<BackupData> {
    const result = this.loadData();
    if (!result.success || !result.data) {
      return { success: false, error: 'Failed to load data for export' };
    }

    const backup: BackupData = {
      timestamp: new Date().toISOString(),
      version: CURRENT_VERSION,
      data: result.data,
      checksum: this.generateChecksum(result.data),
    };

    return { success: true, data: backup };
  }

  importData(backup: BackupData): StorageResult<AppData> {
    try {
      // Validate checksum
      const calculatedChecksum = this.generateChecksum(backup.data);
      if (calculatedChecksum !== backup.checksum) {
        return { success: false, error: 'Invalid backup file - checksum mismatch' };
      }

      // Save the imported data
      const saveResult = this.saveData(backup.data);
      return saveResult;
    } catch (error) {
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Failed to import data' 
      };
    }
  }

  private generateChecksum(data: AppData): string {
    // Simple checksum - in production, use a proper hash function
    const str = JSON.stringify(data);
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return hash.toString(16);
  }

  clearAllData(): StorageResult<boolean> {
    try {
      localStorage.removeItem(STORAGE_KEY);
      return { success: true, data: true };
    } catch (error) {
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Failed to clear data' 
      };
    }
  }
}

export const storageService = new StorageService();
