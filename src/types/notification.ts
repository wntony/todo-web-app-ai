export interface NotificationSettings {
  enabled: boolean;
  soundEnabled: boolean;
  permission: NotificationPermission;
  testSoundUrl?: string;
}

export interface ScheduledReminder {
  id: string;
  todoId: string;
  scheduledTime: string; // ISO datetime
  title: string;
  message: string;
  fired: boolean;
  timeoutId?: number; // for setTimeout reference
}

export interface NotificationPayload {
  title: string;
  body: string;
  icon?: string;
  badge?: string;
  tag?: string;
  data?: any;
  requireInteraction?: boolean;
  silent?: boolean;
}

export interface AudioSettings {
  enabled: boolean;
  volume: number; // 0-1
  soundFile: string;
  testMode: boolean;
}

export interface ReminderPreferences {
  defaultOffset: number; // minutes before due time
  enableSound: boolean;
  enableNotification: boolean;
  snoozeOptions: number[]; // minutes for snooze options
  maxRetries: number;
}

