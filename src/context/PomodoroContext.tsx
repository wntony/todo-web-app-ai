import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import { PomodoroState, PomodoroSettings, PomodoroSession, PomodoroType } from '../types/pomodoro';
import { storageService } from '../services/storage';
import { notificationService } from '../services/notificationService';
import { v4 as uuidv4 } from 'uuid';

type PomodoroAction =
  | { type: 'SET_SETTINGS'; payload: PomodoroSettings }
  | { type: 'START_SESSION'; payload: { type: PomodoroType; todoId?: string } }
  | { type: 'PAUSE_SESSION' }
  | { type: 'RESUME_SESSION' }
  | { type: 'STOP_SESSION' }
  | { type: 'COMPLETE_SESSION' }
  | { type: 'TICK'; payload: number }
  | { type: 'SET_TIME_REMAINING'; payload: number };

interface PomodoroContextType {
  state: PomodoroState;
  settings: PomodoroSettings;
  actions: {
    startSession: (type: PomodoroType, todoId?: string) => void;
    pauseSession: () => void;
    resumeSession: () => void;
    stopSession: () => void;
    updateSettings: (settings: Partial<PomodoroSettings>) => void;
    getSessionHistory: (todoId?: string) => PomodoroSession[];
    getTodaysStats: () => { sessions: number; focusTime: number };
  };
}

const defaultSettings: PomodoroSettings = {
  workDuration: 25,
  shortBreakDuration: 5,
  longBreakDuration: 15,
  longBreakInterval: 4,
  autoStartBreaks: false,
  autoStartWork: false,
  soundEnabled: true,
  notificationsEnabled: true,
};

const initialState: PomodoroState = {
  isRunning: false,
  isPaused: false,
  timeRemaining: 25 * 60, // 25 minutes in seconds
  currentType: 'work',
  sessionsCompleted: 0,
  workSessionsCompleted: 0,
};

const pomodoroReducer = (state: PomodoroState, action: PomodoroAction): PomodoroState => {
  switch (action.type) {
    case 'START_SESSION':
      return {
        ...state,
        isRunning: true,
        isPaused: false,
        currentType: action.payload.type,
        linkedTodoId: action.payload.todoId,
        currentSession: {
          id: uuidv4(),
          todoId: action.payload.todoId,
          type: action.payload.type,
          duration: getDurationForType(action.payload.type),
          startTime: new Date().toISOString(),
          completed: false,
          interrupted: false,
        },
      };

    case 'PAUSE_SESSION':
      return {
        ...state,
        isPaused: true,
      };

    case 'RESUME_SESSION':
      return {
        ...state,
        isPaused: false,
      };

    case 'STOP_SESSION':
      return {
        ...state,
        isRunning: false,
        isPaused: false,
        currentSession: state.currentSession ? {
          ...state.currentSession,
          endTime: new Date().toISOString(),
          interrupted: true,
        } : undefined,
        linkedTodoId: undefined,
      };

    case 'COMPLETE_SESSION':
      const newWorkSessionsCompleted = state.currentType === 'work' 
        ? state.workSessionsCompleted + 1 
        : state.workSessionsCompleted;

      return {
        ...state,
        isRunning: false,
        isPaused: false,
        sessionsCompleted: state.sessionsCompleted + 1,
        workSessionsCompleted: newWorkSessionsCompleted,
        currentSession: state.currentSession ? {
          ...state.currentSession,
          endTime: new Date().toISOString(),
          completed: true,
        } : undefined,
        linkedTodoId: undefined,
      };

    case 'TICK':
      return {
        ...state,
        timeRemaining: Math.max(0, action.payload),
      };

    case 'SET_TIME_REMAINING':
      return {
        ...state,
        timeRemaining: action.payload,
      };

    default:
      return state;
  }
};

function getDurationForType(type: PomodoroType): number {
  // This will be updated when we have access to settings
  switch (type) {
    case 'work': return 25;
    case 'shortBreak': return 5;
    case 'longBreak': return 15;
    default: return 25;
  }
}

const PomodoroContext = createContext<PomodoroContextType | undefined>(undefined);

export const usePomodoro = (): PomodoroContextType => {
  const context = useContext(PomodoroContext);
  if (!context) {
    throw new Error('usePomodoro must be used within a PomodoroProvider');
  }
  return context;
};

interface PomodoroProviderProps {
  children: ReactNode;
}

export const PomodoroProvider: React.FC<PomodoroProviderProps> = ({ children }) => {
  const [state, dispatch] = useReducer(pomodoroReducer, initialState);
  const [settings, setSettings] = React.useState<PomodoroSettings>(defaultSettings);

  // Load settings on mount
  useEffect(() => {
    const result = storageService.loadData();
    if (result.success && result.data) {
      setSettings(result.data.settings.pomodoro);
    }
  }, []);

  // Timer effect
  useEffect(() => {
    let interval: number | undefined;

    if (state.isRunning && !state.isPaused) {
      interval = window.setInterval(() => {
        dispatch({ type: 'TICK', payload: state.timeRemaining - 1 });
      }, 1000);
    }

    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [state.isRunning, state.isPaused, state.timeRemaining]);

  // Handle session completion
  useEffect(() => {
    if (state.isRunning && state.timeRemaining === 0) {
      completeCurrentSession();
    }
  }, [state.timeRemaining, state.isRunning]);

  const completeCurrentSession = async () => {
    if (state.currentSession) {
      // Save session to storage
      await storageService.savePomodoroSession(state.currentSession);
      
      // Show notification
      if (settings.notificationsEnabled) {
        const message = state.currentType === 'work' 
          ? 'Work session completed! Time for a break.' 
          : 'Break time is over! Ready to focus?';
        
        await notificationService.showNotification({
          title: 'Pomodoro Timer',
          body: message,
          tag: 'pomodoro-complete',
        });
      }

      // Play sound
      if (settings.soundEnabled) {
        await notificationService.playNotificationSound();
      }

      dispatch({ type: 'COMPLETE_SESSION' });

      // Auto-start next session if enabled
      if (state.currentType === 'work') {
        const shouldStartLongBreak = state.workSessionsCompleted > 0 && 
          (state.workSessionsCompleted % settings.longBreakInterval === 0);
        
        if (settings.autoStartBreaks) {
          const nextType = shouldStartLongBreak ? 'longBreak' : 'shortBreak';
          setTimeout(() => startSession(nextType), 1000);
        }
      } else if (settings.autoStartWork) {
        setTimeout(() => startSession('work', state.linkedTodoId), 1000);
      }
    }
  };

  const startSession = (type: PomodoroType, todoId?: string) => {
    const duration = getDurationForType(type, settings);
    dispatch({ type: 'SET_TIME_REMAINING', payload: duration * 60 });
    dispatch({ type: 'START_SESSION', payload: { type, todoId } });
  };

  const pauseSession = () => {
    dispatch({ type: 'PAUSE_SESSION' });
  };

  const resumeSession = () => {
    dispatch({ type: 'RESUME_SESSION' });
  };

  const stopSession = async () => {
    if (state.currentSession) {
      // Save interrupted session
      const interruptedSession = {
        ...state.currentSession,
        endTime: new Date().toISOString(),
        interrupted: true,
      };
      await storageService.savePomodoroSession(interruptedSession);
    }
    
    dispatch({ type: 'STOP_SESSION' });
  };

  const updateSettings = async (newSettings: Partial<PomodoroSettings>) => {
    const updatedSettings = { ...settings, ...newSettings };
    setSettings(updatedSettings);

    // Save to storage
    const result = storageService.loadData();
    if (result.success && result.data) {
      result.data.settings.pomodoro = updatedSettings;
      await storageService.saveData(result.data);
    }
  };

  const getSessionHistory = (todoId?: string): PomodoroSession[] => {
    const result = storageService.getPomodoroSessions(todoId);
    return result.success && result.data ? result.data : [];
  };

  const getTodaysStats = (): { sessions: number; focusTime: number } => {
    const today = new Date().toISOString().split('T')[0];
    const sessions = getSessionHistory().filter(session => {
      const sessionDate = new Date(session.startTime).toISOString().split('T')[0];
      return sessionDate === today && session.completed && session.type === 'work';
    });

    const focusTime = sessions.reduce((total, session) => total + session.duration, 0);

    return {
      sessions: sessions.length,
      focusTime,
    };
  };

  // Helper function with settings access
  function getDurationForType(type: PomodoroType, currentSettings?: PomodoroSettings): number {
    const s = currentSettings || settings;
    switch (type) {
      case 'work': return s.workDuration;
      case 'shortBreak': return s.shortBreakDuration;
      case 'longBreak': return s.longBreakDuration;
      default: return s.workDuration;
    }
  }

  const contextValue: PomodoroContextType = {
    state,
    settings,
    actions: {
      startSession,
      pauseSession,
      resumeSession,
      stopSession,
      updateSettings,
      getSessionHistory,
      getTodaysStats,
    },
  };

  return (
    <PomodoroContext.Provider value={contextValue}>
      {children}
    </PomodoroContext.Provider>
  );
};

