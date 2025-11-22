import { useState, useEffect } from 'react';
import { TodoProvider } from './context/TodoContext';
import { PomodoroProvider } from './context/PomodoroContext';
import { Navigation } from './components/navigation/Navigation';
import { TodoList } from './components/todos/TodoList';
import { notificationService } from './services/notificationService';
import './styles/globals.css';

type ViewType = 'todos' | 'calendar' | 'pomodoro';

function App() {
  const [currentView, setCurrentView] = useState<ViewType>('todos');
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    const initializeApp = async () => {
      try {
        // Request notification permission
        await notificationService.requestPermission();
        
        // Register service worker for PWA
        await notificationService.registerServiceWorker();
        
        setIsInitialized(true);
      } catch (error) {
        console.error('Failed to initialize app:', error);
        setIsInitialized(true); // Continue anyway
      }
    };

    initializeApp();
  }, []);

  const renderCurrentView = () => {
    switch (currentView) {
      case 'todos':
        return <TodoList />;
      case 'calendar':
        return (
          <div className="view-placeholder">
            <h2>📅 Calendar View</h2>
            <p>Calendar view coming soon! This will show your todos organized by date with monthly and weekly views.</p>
          </div>
        );
      case 'pomodoro':
        return (
          <div className="view-placeholder">
            <h2>🍅 Pomodoro Timer</h2>
            <p>Pomodoro timer coming soon! This will help you focus on your todos with timed work sessions.</p>
          </div>
        );
      default:
        return <TodoList />;
    }
  };

  if (!isInitialized) {
    return (
      <div className="app-loading">
        <div className="loading-spinner"></div>
        <p>Initializing TodoFocus...</p>
      </div>
    );
  }

  return (
    <TodoProvider>
      <PomodoroProvider>
        <div className="app">
          <Navigation currentView={currentView} onViewChange={setCurrentView} />
          <main className="main-content">
            {renderCurrentView()}
          </main>
        </div>
      </PomodoroProvider>
    </TodoProvider>
  );
}

export default App;
