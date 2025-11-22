import { format, startOfWeek, endOfWeek, startOfMonth, endOfMonth, addDays, addWeeks, addMonths, isSameDay, isToday, isPast, isFuture } from 'date-fns';

export const formatDate = (date: Date | string, formatStr: string = 'yyyy-MM-dd'): string => {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  return format(dateObj, formatStr);
};

export const formatDateTime = (date: Date | string): string => {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  return format(dateObj, 'yyyy-MM-dd HH:mm');
};

export const formatTime = (date: Date | string, use24Hour: boolean = true): string => {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  return format(dateObj, use24Hour ? 'HH:mm' : 'h:mm a');
};

export const formatRelativeDate = (date: Date | string): string => {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  const now = new Date();
  
  if (isToday(dateObj)) {
    return 'Today';
  }
  
  if (isSameDay(dateObj, addDays(now, 1))) {
    return 'Tomorrow';
  }
  
  if (isSameDay(dateObj, addDays(now, -1))) {
    return 'Yesterday';
  }
  
  const diffDays = Math.abs(Math.floor((dateObj.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)));
  
  if (diffDays <= 7) {
    if (isFuture(dateObj)) {
      return `In ${diffDays} days`;
    } else {
      return `${diffDays} days ago`;
    }
  }
  
  return formatDate(dateObj, 'MMM d, yyyy');
};

export const getWeekDates = (date: Date, weekStartsOn: 0 | 1 = 1): Date[] => {
  const start = startOfWeek(date, { weekStartsOn });
  const dates: Date[] = [];
  
  for (let i = 0; i < 7; i++) {
    dates.push(addDays(start, i));
  }
  
  return dates;
};

export const getMonthDates = (date: Date, weekStartsOn: 0 | 1 = 1): Date[] => {
  const start = startOfMonth(date);
  const end = endOfMonth(date);
  const startWeek = startOfWeek(start, { weekStartsOn });
  const endWeek = endOfWeek(end, { weekStartsOn });
  
  const dates: Date[] = [];
  let current = startWeek;
  
  while (current <= endWeek) {
    dates.push(new Date(current));
    current = addDays(current, 1);
  }
  
  return dates;
};

export const isOverdue = (dueDateTime: string): boolean => {
  return isPast(new Date(dueDateTime));
};

export const isDueToday = (dueDateTime: string): boolean => {
  return isToday(new Date(dueDateTime));
};

export const isDueSoon = (dueDateTime: string, hours: number = 24): boolean => {
  const due = new Date(dueDateTime);
  const now = new Date();
  const soonThreshold = new Date(now.getTime() + hours * 60 * 60 * 1000);
  
  return due >= now && due <= soonThreshold;
};

export const getTimeUntilDue = (dueDateTime: string): string => {
  const due = new Date(dueDateTime);
  const now = new Date();
  const diffMs = due.getTime() - now.getTime();
  
  if (diffMs < 0) {
    return 'Overdue';
  }
  
  const diffMinutes = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMinutes / 60);
  const diffDays = Math.floor(diffHours / 24);
  
  if (diffDays > 0) {
    return `${diffDays} day${diffDays > 1 ? 's' : ''}`;
  }
  
  if (diffHours > 0) {
    return `${diffHours} hour${diffHours > 1 ? 's' : ''}`;
  }
  
  return `${diffMinutes} minute${diffMinutes > 1 ? 's' : ''}`;
};

export const createDateTimeString = (date: string, time: string): string => {
  return `${date}T${time}:00`;
};

export const parseDateTimeString = (dateTime: string): { date: string; time: string } => {
  const dt = new Date(dateTime);
  return {
    date: formatDate(dt),
    time: formatTime(dt, true),
  };
};

export const addMinutesToDate = (date: Date | string, minutes: number): Date => {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  return new Date(dateObj.getTime() + minutes * 60 * 1000);
};

export const subtractMinutesFromDate = (date: Date | string, minutes: number): Date => {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  return new Date(dateObj.getTime() - minutes * 60 * 1000);
};

export const getNextOccurrence = (
  baseDate: Date | string,
  repeatType: 'daily' | 'weekly' | 'monthly' | 'custom',
  interval: number = 1,
  weekdays?: number[],
  monthDay?: number
): Date => {
  const base = typeof baseDate === 'string' ? new Date(baseDate) : baseDate;
  
  switch (repeatType) {
    case 'daily':
      return addDays(base, interval);
      
    case 'weekly':
      if (weekdays && weekdays.length > 0) {
        // Find next occurrence on specified weekdays
        let next = addDays(base, 1);
        while (!weekdays.includes(next.getDay())) {
          next = addDays(next, 1);
        }
        return next;
      }
      return addWeeks(base, interval);
      
    case 'monthly':
      if (monthDay) {
        const nextMonth = addMonths(base, interval);
        nextMonth.setDate(Math.min(monthDay, new Date(nextMonth.getFullYear(), nextMonth.getMonth() + 1, 0).getDate()));
        return nextMonth;
      }
      return addMonths(base, interval);
      
    case 'custom':
      return addDays(base, interval);
      
    default:
      return base;
  }
};

export const getWeekdayName = (dayIndex: number, short: boolean = false): string => {
  const days = short 
    ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
    : ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return days[dayIndex] || '';
};

export const getMonthName = (monthIndex: number, short: boolean = false): string => {
  const months = short
    ? ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    : ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  return months[monthIndex] || '';
};

