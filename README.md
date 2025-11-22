# TodoFocus - Todo App with Pomodoro Timer

A clean, minimal, ultra-lightweight Todo app with integrated Pomodoro timer for enhanced productivity. Built with React + TypeScript and designed to work entirely offline using browser LocalStorage.

## ✨ Features

### Core Todo Management
- ✅ Create, edit, delete, and complete todos
- 📝 Rich todo details: title, notes, due date/time, duration, tags
- 🔄 Repeat rules: daily, weekly, monthly, or custom intervals
- 🔔 Browser notifications with customizable reminder offsets
- 🏷️ Tag system for organization
- 📊 Todo statistics and status tracking

### Calendar Integration
- 📅 Monthly and weekly calendar views
- 📍 Visual todo indicators on calendar dates
- 🗓️ Click dates to view/edit todos for specific days
- 📱 Responsive calendar design for mobile

### Pomodoro Timer
- 🍅 Integrated Pomodoro technique support
- ⏱️ Customizable work/break intervals (default: 25/5/15 minutes)
- 🔗 Link Pomodoro sessions to specific todos
- 📈 Session tracking and productivity statistics
- 🔄 Auto-cycle between work and break sessions
- 🔊 Audio notifications for session completion

### Browser Notifications & Reminders
- 🔔 Native browser notifications with permission handling
- 🔊 Audible alerts using Web Audio API
- ⏰ Scheduled reminders based on due dates and offsets
- 🌐 PWA support for enhanced notification capabilities
- ⚠️ **Important**: See [Browser Limitations](#browser-limitations) below

### Progressive Web App (PWA)
- 📱 Install as a native app on mobile/desktop
- 🔄 Offline functionality with service worker caching
- 🎨 App manifest with custom icons and shortcuts
- 💾 Background sync capabilities (where supported)

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ and npm/yarn
- Modern web browser with ES2020+ support
- HTTPS connection (required for notifications and PWA features)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd todo-web-app-ai
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start development server**
   ```bash
   npm run dev
   ```

4. **Open in browser**
   - Navigate to `http://localhost:5173`
   - Grant notification permissions when prompted
   - Start creating todos!

### Production Build

```bash
# Build for production
npm run build

# Preview production build
npm run preview

# Serve from any static file server
npx serve dist
```

## 🎨 Design & Styling

### Color Scheme
- **Primary Color**: `#ff6a00` (bright vivid orange)
- **Background**: `#ffffff` (clean white)
- **Text**: `#333333` (dark gray)
- **Accents**: Light grays and orange variations

### Typography
- **Font Family**: System fonts (-apple-system, BlinkMacSystemFont, Segoe UI, Roboto)
- **Responsive**: Scales appropriately on mobile devices
- **Accessibility**: High contrast ratios and clear hierarchy

### Responsive Design
- **Mobile-first**: Optimized for touch interfaces
- **Breakpoints**: 768px (tablet), 1024px (desktop)
- **Flexible layouts**: Grid and flexbox for adaptive content

## 📱 Browser Limitations

### Notification Scheduling
**Important**: Browser notification scheduling has inherent limitations when the app is not actively running:

#### ✅ What Works Reliably
- **App Open**: Notifications work perfectly when the app is open in a browser tab
- **PWA Installed**: Better notification support when installed as a PWA
- **Foreground Reminders**: Immediate notifications for overdue items

#### ⚠️ What Has Limitations
- **Background Notifications**: Limited when browser is completely closed
- **Long-term Scheduling**: Browsers may throttle or cancel long-running timers
- **Cross-platform Differences**: iOS Safari vs Chrome vs Firefox behavior varies

#### 🔧 Workarounds Implemented
1. **Service Worker**: Attempts background notifications where supported
2. **Immediate Scheduling**: Reschedules reminders when app reopens
3. **Visual Indicators**: Clear overdue/due-today highlighting in UI
4. **PWA Installation**: Encourages installation for better notification support

#### 💡 For Reliable Background Reminders
If you need guaranteed background reminders, consider:
- Installing the app as a PWA on your device
- Keeping a browser tab open during work hours
- Using system calendar integration (future feature)
- Server-based push notifications (requires backend)

### Audio Limitations
- **User Interaction Required**: Browsers require user interaction before playing audio
- **Autoplay Policies**: Notification sounds may be blocked until user grants permission
- **Volume Control**: System volume settings affect notification audio

### Storage Limitations
- **LocalStorage Quota**: Typically 5-10MB per origin
- **Data Persistence**: May be cleared if storage quota is exceeded
- **Backup Recommended**: Export data regularly using the backup feature

## 🛠️ Technical Architecture

### Tech Stack
- **Frontend**: React 18 + TypeScript
- **Build Tool**: Vite 5
- **Styling**: CSS Variables + Custom CSS (no framework dependencies)
- **State Management**: React Context + useReducer
- **Storage**: Browser LocalStorage
- **PWA**: Vite PWA Plugin + Custom Service Worker
- **Notifications**: Web Notifications API + Web Audio API

### Project Structure
```
src/
├── components/          # React components
│   ├── todos/          # Todo-related components
│   ├── calendar/       # Calendar view components
│   ├── pomodoro/       # Pomodoro timer components
│   ├── navigation/     # Navigation and layout
│   └── layout/         # App layout components
├── context/            # React Context providers
├── services/           # Business logic services
├── types/              # TypeScript type definitions
├── utils/              # Utility functions
└── styles/             # CSS files and variables
```

### Data Model
```typescript
interface Todo {
  id: string;
  title: string;
  notes: string;
  dueDateTime?: string;
  durationMinutes?: number;
  repeat: RepeatType;
  reminderOffsetMinutes: number;
  pomodoroEnabled: boolean;
  tags: string[];
  completed: boolean;
  createdAt: string;
  updatedAt: string;
}
```

### LocalStorage Schema
```json
{
  "version": "1.0.0",
  "todos": [...],
  "pomodoroSessions": [...],
  "settings": {...},
  "reminders": [...],
  "nextId": 1
}
```

## 🔧 Configuration

### Pomodoro Settings
- **Work Duration**: Default 25 minutes
- **Short Break**: Default 5 minutes  
- **Long Break**: Default 15 minutes
- **Long Break Interval**: After 4 work sessions
- **Auto-start**: Configurable for breaks and work sessions

### Notification Settings
- **Default Reminder Offset**: 15 minutes before due time
- **Sound Enabled**: Toggle audio alerts
- **Permission Handling**: Automatic permission requests

### Calendar Settings
- **Default View**: Month or week view
- **Week Start**: Sunday or Monday
- **Time Format**: 12-hour or 24-hour

## 📊 Data Management

### Backup & Restore
```javascript
// Export data
const backup = await storageService.exportData();
const blob = new Blob([JSON.stringify(backup)], { type: 'application/json' });

// Import data
const importedData = JSON.parse(fileContent);
await storageService.importData(importedData);
```

### Data Migration
The app includes automatic schema migration for future updates:
```javascript
// Automatic migration on app load
const result = storageService.loadData();
if (result.data.version !== CURRENT_VERSION) {
  await migrationService.migrate(result.data);
}
```

## 🧪 Testing

### Manual Testing Checklist
- [ ] Create, edit, delete todos
- [ ] Set due dates and reminders
- [ ] Test notification permissions and alerts
- [ ] Verify repeat rule functionality
- [ ] Test Pomodoro timer integration
- [ ] Check calendar view and navigation
- [ ] Test PWA installation
- [ ] Verify offline functionality
- [ ] Test data persistence across browser sessions

### Browser Testing
- ✅ Chrome 90+ (full feature support)
- ✅ Firefox 88+ (full feature support)
- ✅ Safari 14+ (limited notification support)
- ✅ Edge 90+ (full feature support)
- ⚠️ Mobile browsers (varying notification support)

## 🤝 Contributing

### Development Setup
1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Make your changes and test thoroughly
4. Commit with clear messages: `git commit -m 'Add amazing feature'`
5. Push to your branch: `git push origin feature/amazing-feature`
6. Open a Pull Request

### Code Style
- Use TypeScript for all new code
- Follow existing naming conventions
- Add JSDoc comments for complex functions
- Ensure responsive design for all UI changes
- Test notification functionality across browsers

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Pomodoro Technique**: Created by Francesco Cirillo
- **React Team**: For the excellent React framework
- **Vite Team**: For the fast build tool
- **Web Standards**: For Notifications API and Service Workers

## 🐛 Known Issues

1. **iOS Safari**: Limited background notification support
2. **Firefox**: Service worker notifications may require manual permission
3. **Chrome Mobile**: Background sync limitations on battery optimization
4. **Edge**: Occasional service worker registration delays

## 🔮 Future Enhancements

- [ ] Calendar integration (Google Calendar, Outlook)
- [ ] Advanced repeat rules (nth weekday of month)
- [ ] Todo templates and quick actions
- [ ] Productivity analytics and insights
- [ ] Team collaboration features
- [ ] Dark mode support
- [ ] Keyboard shortcuts
- [ ] Drag & drop todo reordering
- [ ] Advanced filtering and search
- [ ] Export to various formats (CSV, PDF)

---

**Happy productivity! 🚀**

For questions or support, please open an issue on GitHub.

