import type { Todo } from './todo';
import type { PomodoroSession, PomodoroSettings } from './pomodoro';
import type { NotificationSettings, ScheduledReminder } from './notification';

export interface AppData {
  version: string;
  todos: Todo[];
  pomodoroSessions: PomodoroSession[];
  settings: AppSettings;
  reminders: ScheduledReminder[];
  nextId: number;
  lastBackup?: string;
}

export interface AppSettings {
  pomodoro: PomodoroSettings;
  notifications: NotificationSettings;
  theme: ThemeSettings;
  calendar: CalendarSettings;
  general: GeneralSettings;
}

export interface ThemeSettings {
  primaryColor: string;
  backgroundColor: string;
  textColor: string;
  fontSize: 'small' | 'medium' | 'large';
  compactMode: boolean;
}

export interface CalendarSettings {
  defaultView: 'month' | 'week';
  weekStartsOn: 0 | 1; // 0 = Sunday, 1 = Monday
  showWeekNumbers: boolean;
  timeFormat: '12h' | '24h';
}

export interface GeneralSettings {
  autoSave: boolean;
  confirmDelete: boolean;
  showCompletedTodos: boolean;
  defaultDuration: number; // minutes
  quickAddEnabled: boolean;
}

export interface StorageResult<T> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface BackupData {
  timestamp: string;
  version: string;
  data: AppData;
  checksum: string;
}

export interface MigrationResult {
  success: boolean;
  fromVersion: string;
  toVersion: string;
  migratedItems: number;
  errors: string[];
}
