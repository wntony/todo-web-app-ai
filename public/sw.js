// Service Worker for TodoFocus PWA
const CACHE_NAME = 'todofocus-v1';
const urlsToCache = [
  '/',
  '/static/js/bundle.js',
  '/static/css/main.css',
  '/manifest.json'
];

// Install event - cache resources
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('Opened cache');
        return cache.addAll(urlsToCache);
      })
      .catch((error) => {
        console.error('Cache install failed:', error);
      })
  );
});

// Fetch event - serve from cache when offline
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        // Return cached version or fetch from network
        return response || fetch(event.request);
      })
      .catch(() => {
        // If both cache and network fail, return offline page
        if (event.request.destination === 'document') {
          return caches.match('/');
        }
      })
  );
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            console.log('Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});

// Handle background sync for reminders
self.addEventListener('sync', (event) => {
  if (event.tag === 'background-sync-reminders') {
    event.waitUntil(processBackgroundReminders());
  }
});

// Handle messages from main thread
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SCHEDULE_REMINDERS') {
    scheduleReminders(event.data.reminders);
  }
});

// Schedule reminders (limited by browser capabilities)
function scheduleReminders(reminders) {
  reminders.forEach(reminder => {
    const now = new Date();
    const reminderTime = new Date(reminder.scheduledTime);
    const delay = reminderTime.getTime() - now.getTime();

    if (delay > 0 && delay <= 24 * 60 * 60 * 1000) { // Within 24 hours
      setTimeout(() => {
        showNotification(reminder);
      }, delay);
    }
  });
}

// Show notification
function showNotification(reminder) {
  const options = {
    body: reminder.message,
    icon: '/favicon.ico',
    badge: '/favicon.ico',
    tag: `reminder-${reminder.todoId}`,
    requireInteraction: true,
    data: {
      todoId: reminder.todoId,
      reminderId: reminder.id,
    },
  };

  self.registration.showNotification(reminder.title, options);

  // Send message to main thread
  self.clients.matchAll().then(clients => {
    clients.forEach(client => {
      client.postMessage({
        type: 'REMINDER_FIRED',
        reminder: reminder
      });
    });
  });
}

// Process background reminders
async function processBackgroundReminders() {
  try {
    // This would typically sync with a server
    // For local-only app, we have limited capabilities
    console.log('Processing background reminders...');
  } catch (error) {
    console.error('Background reminder processing failed:', error);
  }
}

// Handle notification clicks
self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  const todoId = event.notification.data?.todoId;
  
  event.waitUntil(
    self.clients.matchAll().then(clients => {
      // If app is already open, focus it
      for (const client of clients) {
        if (client.url.includes(self.location.origin)) {
          client.focus();
          client.postMessage({
            type: 'NOTIFICATION_CLICKED',
            todoId: todoId
          });
          return;
        }
      }
      
      // If app is not open, open it
      return self.clients.openWindow('/');
    })
  );
});

