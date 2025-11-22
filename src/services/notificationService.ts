import { NotificationPayload, ScheduledReminder, NotificationSettings } from '../types/notification';
import { storageService } from './storage';

class NotificationService {
  private activeTimeouts: Map<string, number> = new Map();
  private permission: NotificationPermission = 'default';

  constructor() {
    this.permission = Notification.permission;
    this.loadScheduledReminders();
  }

  async requestPermission(): Promise<NotificationPermission> {
    if (!('Notification' in window)) {
      console.warn('This browser does not support notifications');
      return 'denied';
    }

    if (this.permission === 'granted') {
      return 'granted';
    }

    try {
      this.permission = await Notification.requestPermission();
      return this.permission;
    } catch (error) {
      console.error('Error requesting notification permission:', error);
      return 'denied';
    }
  }

  async showNotification(payload: NotificationPayload): Promise<boolean> {
    if (this.permission !== 'granted') {
      console.warn('Notification permission not granted');
      return false;
    }

    try {
      const notification = new Notification(payload.title, {
        body: payload.body,
        icon: payload.icon || '/favicon.ico',
        badge: payload.badge,
        tag: payload.tag,
        data: payload.data,
        requireInteraction: payload.requireInteraction || false,
        silent: payload.silent || false,
      });

      // Auto-close after 10 seconds if not requiring interaction
      if (!payload.requireInteraction) {
        setTimeout(() => {
          notification.close();
        }, 10000);
      }

      return true;
    } catch (error) {
      console.error('Error showing notification:', error);
      return false;
    }
  }

  scheduleReminder(reminder: ScheduledReminder): boolean {
    const now = new Date();
    const scheduledTime = new Date(reminder.scheduledTime);
    const delay = scheduledTime.getTime() - now.getTime();

    if (delay <= 0) {
      // Time has already passed, show immediately
      this.fireReminder(reminder);
      return true;
    }

    // Clear existing timeout if any
    this.clearReminderTimeout(reminder.id);

    // Schedule the reminder
    const timeoutId = window.setTimeout(() => {
      this.fireReminder(reminder);
    }, delay);

    this.activeTimeouts.set(reminder.id, timeoutId);

    // Save to storage
    storageService.saveReminder(reminder);

    return true;
  }

  private async fireReminder(reminder: ScheduledReminder): Promise<void> {
    try {
      // Show notification
      await this.showNotification({
        title: reminder.title,
        body: reminder.message,
        tag: `reminder-${reminder.todoId}`,
        requireInteraction: true,
        data: {
          todoId: reminder.todoId,
          reminderId: reminder.id,
        },
      });

      // Play sound
      await this.playNotificationSound();

      // Mark as fired
      reminder.fired = true;
      storageService.saveReminder(reminder);

      // Clean up timeout
      this.activeTimeouts.delete(reminder.id);

      // Dispatch custom event for UI updates
      window.dispatchEvent(new CustomEvent('reminderFired', {
        detail: { reminder }
      }));

    } catch (error) {
      console.error('Error firing reminder:', error);
    }
  }

  clearReminderTimeout(reminderId: string): void {
    const timeoutId = this.activeTimeouts.get(reminderId);
    if (timeoutId) {
      clearTimeout(timeoutId);
      this.activeTimeouts.delete(reminderId);
    }
  }

  cancelReminder(reminderId: string): void {
    this.clearReminderTimeout(reminderId);
    storageService.deleteReminder(reminderId);
  }

  private loadScheduledReminders(): void {
    const result = storageService.getUpcomingReminders();
    if (result.success && result.data) {
      result.data.forEach(reminder => {
        if (!reminder.fired) {
          this.scheduleReminder(reminder);
        }
      });
    }
  }

  rescheduleAllReminders(): void {
    // Clear all existing timeouts
    this.activeTimeouts.forEach(timeoutId => clearTimeout(timeoutId));
    this.activeTimeouts.clear();

    // Reload and reschedule
    this.loadScheduledReminders();
  }

  async playNotificationSound(): Promise<void> {
    try {
      // Try to play a system notification sound or generate a tone
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      
      // Generate a pleasant notification tone
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      // Create a pleasant two-tone chime
      oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
      oscillator.frequency.setValueAtTime(600, audioContext.currentTime + 0.1);
      
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
      
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.5);
      
    } catch (error) {
      console.warn('Could not play notification sound:', error);
      
      // Fallback: try to play a simple beep
      try {
        const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSuBzvLZiTYIG2m98OScTgwOUarm7blmGgU7k9n1unEiBC13yO/eizEIHWq+8+OWT');
        audio.volume = 0.3;
        await audio.play();
      } catch (fallbackError) {
        console.warn('Could not play fallback sound:', fallbackError);
      }
    }
  }

  async testNotification(): Promise<boolean> {
    const permission = await this.requestPermission();
    if (permission !== 'granted') {
      return false;
    }

    const success = await this.showNotification({
      title: 'Test Notification',
      body: 'This is a test notification from your Todo app.',
      tag: 'test-notification',
    });

    if (success) {
      await this.playNotificationSound();
    }

    return success;
  }

  getPermissionStatus(): NotificationPermission {
    return this.permission;
  }

  isSupported(): boolean {
    return 'Notification' in window;
  }

  // Service Worker related methods for PWA
  async registerServiceWorker(): Promise<boolean> {
    if (!('serviceWorker' in navigator)) {
      console.warn('Service Worker not supported');
      return false;
    }

    try {
      const registration = await navigator.serviceWorker.register('/sw.js');
      console.log('Service Worker registered:', registration);
      
      // Listen for messages from service worker
      navigator.serviceWorker.addEventListener('message', this.handleServiceWorkerMessage.bind(this));
      
      return true;
    } catch (error) {
      console.error('Service Worker registration failed:', error);
      return false;
    }
  }

  private handleServiceWorkerMessage(event: MessageEvent): void {
    if (event.data && event.data.type === 'REMINDER_FIRED') {
      // Handle reminder fired from service worker
      const { reminder } = event.data;
      window.dispatchEvent(new CustomEvent('reminderFired', {
        detail: { reminder }
      }));
    }
  }

  // Send reminder data to service worker for background processing
  async sendRemindersToServiceWorker(reminders: ScheduledReminder[]): Promise<void> {
    if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
      navigator.serviceWorker.controller.postMessage({
        type: 'SCHEDULE_REMINDERS',
        reminders: reminders.filter(r => !r.fired),
      });
    }
  }
}

export const notificationService = new NotificationService();

