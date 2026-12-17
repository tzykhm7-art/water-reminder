export interface WaterLog {
  id: string;
  amount_ml: number;
  log_date: string;
  created_at: string;
}

export interface AppSettings {
  daily_goal_ml: number;
  reminder_minutes: number;
  wake_time: string;
  sleep_time: string;
}

export const DEFAULT_SETTINGS: AppSettings = {
  daily_goal_ml: 3000,
  reminder_minutes: 60,
  wake_time: '07:00',
  sleep_time: '23:00',
};

const LOGS_KEY = 'water_logs_v1';
const SETTINGS_KEY = 'water_settings_v1';

export function localDateString(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function readLogs(): WaterLog[] {
  try {
    const raw = window.localStorage.getItem(LOGS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? (parsed as WaterLog[]) : [];
  } catch {
    return [];
  }
}

function writeLogs(logs: WaterLog[]): void {
  window.localStorage.setItem(LOGS_KEY, JSON.stringify(logs));
}

export async function fetchTodayLogs(): Promise<WaterLog[]> {
  const today = localDateString(new Date());
  return readLogs()
    .filter((log) => log.log_date === today)
    .sort((a, b) => (a.created_at < b.created_at ? 1 : -1));
}

export async function fetchLastNDays(days: number): Promise<Record<string, number>> {
  const start = new Date();
  start.setDate(start.getDate() - (days - 1));
  const startKey = localDateString(start);
  const totals: Record<string, number> = {};
  for (const log of readLogs()) {
    if (log.log_date >= startKey) {
      totals[log.log_date] = (totals[log.log_date] ?? 0) + log.amount_ml;
    }
  }
  return totals;
}

export async function addWater(amountMl: number, id: string): Promise<void> {
  const logs = readLogs();
  logs.unshift({
    id,
    amount_ml: amountMl,
    log_date: localDateString(new Date()),
    created_at: new Date().toISOString(),
  });
  writeLogs(logs);
}

export async function deleteLog(id: string): Promise<void> {
  writeLogs(readLogs().filter((log) => log.id !== id));
}

export async function resetToday(): Promise<void> {
  const today = localDateString(new Date());
  writeLogs(readLogs().filter((log) => log.log_date !== today));
}

export async function fetchSettings(): Promise<AppSettings> {
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return { ...DEFAULT_SETTINGS, ...(parsed as Partial<AppSettings>) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}
