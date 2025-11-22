export interface PomodoroSession {
  id: string;
  todoId?: string; // linked todo if started from a todo
  type: PomodoroType;
  duration: number; // in minutes
  startTime: string; // ISO datetime
  endTime?: string; // ISO datetime when completed
  completed: boolean;
  interrupted: boolean;
}

export type PomodoroType = 'work' | 'shortBreak' | 'longBreak';

export interface PomodoroSettings {
  workDuration: number; // default 25 minutes
  shortBreakDuration: number; // default 5 minutes
  longBreakDuration: number; // default 15 minutes
  longBreakInterval: number; // after how many work sessions (default 4)
  autoStartBreaks: boolean;
  autoStartWork: boolean;
  soundEnabled: boolean;
  notificationsEnabled: boolean;
}

export interface PomodoroState {
  isRunning: boolean;
  isPaused: boolean;
  currentSession?: PomodoroSession;
  timeRemaining: number; // in seconds
  currentType: PomodoroType;
  sessionsCompleted: number;
  workSessionsCompleted: number;
  linkedTodoId?: string;
}

export interface PomodoroStats {
  totalSessions: number;
  workSessions: number;
  breakSessions: number;
  totalFocusTime: number; // in minutes
  averageSessionLength: number; // in minutes
  streakDays: number;
  todaysSessions: number;
}

