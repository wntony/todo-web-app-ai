export interface Todo {
  id: string;
  title: string;
  notes: string;
  dueDateTime?: string; // ISO datetime string
  durationMinutes?: number;
  repeat: RepeatType;
  reminderOffsetMinutes: number; // minutes before due; 0 means at time
  pomodoroEnabled: boolean;
  tags: string[];
  completed: boolean;
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
}

export type RepeatType = 'none' | 'daily' | 'weekly' | 'monthly' | 'custom';

export interface RepeatRule {
  type: RepeatType;
  interval?: number; // for custom: every N days
  weekdays?: number[]; // for weekly: 0=Sunday, 1=Monday, etc.
  monthDay?: number; // for monthly: day of month (1-31)
  endDate?: string; // optional end date for recurrence
}

export interface TodoFormData {
  title: string;
  notes: string;
  dueDateTime?: string;
  durationMinutes?: number;
  repeat: RepeatType;
  repeatRule?: RepeatRule;
  reminderOffsetMinutes: number;
  pomodoroEnabled: boolean;
  tags: string[];
}

export interface TodoFilters {
  completed?: boolean;
  tags?: string[];
  dateRange?: {
    start: string;
    end: string;
  };
  search?: string;
}

export interface TodoStats {
  total: number;
  completed: number;
  pending: number;
  overdue: number;
  dueToday: number;
}

