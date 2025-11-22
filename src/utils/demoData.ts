import { Todo, TodoFormData } from '../types/todo';
import { PomodoroSession } from '../types/pomodoro';
import { AppData } from '../types/storage';

export const createDemoTodos = (): TodoFormData[] => {
  const now = new Date();
  const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
  const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);

  return [
    {
      title: "Review project proposal",
      notes: "Go through the Q4 project proposal and provide feedback on the technical requirements and timeline estimates.",
      dueDateTime: tomorrow.toISOString().split('T')[0] + 'T14:00:00',
      durationMinutes: 60,
      repeat: 'none',
      reminderOffsetMinutes: 30,
      pomodoroEnabled: true,
      tags: ['work', 'review', 'important'],
    },
    {
      title: "Buy groceries",
      notes: "Milk, bread, eggs, vegetables for the week. Don't forget the organic apples!",
      dueDateTime: now.toISOString().split('T')[0] + 'T18:00:00',
      durationMinutes: 45,
      repeat: 'weekly',
      reminderOffsetMinutes: 15,
      pomodoroEnabled: false,
      tags: ['personal', 'shopping'],
    },
    {
      title: "Daily standup meeting",
      notes: "Team standup at 9 AM. Prepare updates on current sprint progress.",
      dueDateTime: tomorrow.toISOString().split('T')[0] + 'T09:00:00',
      durationMinutes: 15,
      repeat: 'daily',
      reminderOffsetMinutes: 10,
      pomodoroEnabled: false,
      tags: ['work', 'meeting', 'daily'],
    },
    {
      title: "Finish TodoFocus app",
      notes: "Complete the remaining features: calendar view, advanced Pomodoro settings, and notification improvements.",
      dueDateTime: nextWeek.toISOString().split('T')[0] + 'T17:00:00',
      durationMinutes: 240,
      repeat: 'none',
      reminderOffsetMinutes: 60,
      pomodoroEnabled: true,
      tags: ['work', 'development', 'project'],
    },
    {
      title: "Exercise - Morning run",
      notes: "30-minute run around the neighborhood. Track progress in fitness app.",
      dueDateTime: tomorrow.toISOString().split('T')[0] + 'T07:00:00',
      durationMinutes: 30,
      repeat: 'daily',
      reminderOffsetMinutes: 0,
      pomodoroEnabled: false,
      tags: ['health', 'exercise', 'morning'],
    },
    {
      title: "Call mom",
      notes: "Weekly check-in call with mom. Ask about her garden and the new book she's reading.",
      dueDateTime: yesterday.toISOString().split('T')[0] + 'T19:00:00',
      durationMinutes: 30,
      repeat: 'weekly',
      reminderOffsetMinutes: 15,
      pomodoroEnabled: false,
      tags: ['personal', 'family'],
    },
    {
      title: "Read 'Atomic Habits' chapter",
      notes: "Continue reading chapter 4 about the habit loop. Take notes on key insights.",
      dueDateTime: now.toISOString().split('T')[0] + 'T21:00:00',
      durationMinutes: 45,
      repeat: 'daily',
      reminderOffsetMinutes: 5,
      pomodoroEnabled: true,
      tags: ['personal', 'reading', 'self-improvement'],
    },
    {
      title: "Backup computer files",
      notes: "Monthly backup of important documents, photos, and project files to external drive.",
      dueDateTime: nextWeek.toISOString().split('T')[0] + 'T20:00:00',
      durationMinutes: 60,
      repeat: 'monthly',
      reminderOffsetMinutes: 120,
      pomodoroEnabled: false,
      tags: ['tech', 'maintenance', 'backup'],
    }
  ];
};

export const createDemoPomodoroSessions = (): Omit<PomodoroSession, 'id'>[] => {
  const now = new Date();
  const today = now.toISOString().split('T')[0];
  
  return [
    {
      type: 'work',
      duration: 25,
      startTime: `${today}T09:00:00.000Z`,
      endTime: `${today}T09:25:00.000Z`,
      completed: true,
      interrupted: false,
    },
    {
      type: 'shortBreak',
      duration: 5,
      startTime: `${today}T09:25:00.000Z`,
      endTime: `${today}T09:30:00.000Z`,
      completed: true,
      interrupted: false,
    },
    {
      type: 'work',
      duration: 25,
      startTime: `${today}T09:30:00.000Z`,
      endTime: `${today}T09:55:00.000Z`,
      completed: true,
      interrupted: false,
    },
    {
      type: 'work',
      duration: 25,
      startTime: `${today}T14:00:00.000Z`,
      endTime: `${today}T14:20:00.000Z`,
      completed: false,
      interrupted: true,
    }
  ];
};

export const loadDemoData = async (): Promise<void> => {
  // Check if data already exists
  const existingData = localStorage.getItem('todoapp_v1');
  if (existingData) {
    const parsed = JSON.parse(existingData);
    if (parsed.todos && parsed.todos.length > 0) {
      console.log('Demo data already exists, skipping...');
      return;
    }
  }

  // Import storage service dynamically to avoid circular dependencies
  const { storageService } = await import('../services/storage');
  
  const demoTodos = createDemoTodos();
  const demoPomodoroSessions = createDemoPomodoroSessions();

  // Create todos
  for (const todoData of demoTodos) {
    await storageService.saveTodo({
      ...todoData,
      completed: false,
    });
  }

  // Create pomodoro sessions
  for (const sessionData of demoPomodoroSessions) {
    await storageService.savePomodoroSession(sessionData);
  }

  console.log('Demo data loaded successfully!');
};

export const clearAllData = async (): Promise<void> => {
  const { storageService } = await import('../services/storage');
  await storageService.clearAllData();
  console.log('All data cleared!');
};

// Utility to check if we should load demo data
export const shouldLoadDemoData = (): boolean => {
  const urlParams = new URLSearchParams(window.location.search);
  return urlParams.get('demo') === 'true' || urlParams.get('loadDemo') === 'true';
};

// Export demo data as JSON for backup/testing
export const exportDemoDataAsJSON = (): string => {
  const demoData: Partial<AppData> = {
    version: '1.0.0',
    todos: [], // Would be populated by storage service
    pomodoroSessions: [], // Would be populated by storage service
    reminders: [],
    nextId: 1,
  };

  return JSON.stringify(demoData, null, 2);
};
