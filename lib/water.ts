import AsyncStorage from '@react-native-async-storage/async-storage';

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

function todayStr(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

async function readLogs(): Promise<WaterLog[]> {
  try {
    const raw = await AsyncStorage.getItem(LOGS_KEY);
    return raw ? (JSON.parse(raw) as WaterLog[]) : [];
  } catch {
    return [];
  }
}

async function writeLogs(logs: WaterLog[]): Promise<void> {
  try {
    await AsyncStorage.setItem(LOGS_KEY, JSON.stringify(logs));
  } catch {}
}

async function readSettings(): Promise<AppSettings> {
  try {
    const raw = await AsyncStorage.getItem(SETTINGS_KEY);
    return raw ? { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } : DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

async function writeSettings(settings: AppSettings): Promise<void> {
  try {
    await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {}
}

export async function fetchTodayLogs(_userId: string): Promise<WaterLog[]> {
  const today = todayStr();
  const logs = await readLogs();
  return logs
    .filter((l) => l.log_date === today)
    .sort((a, b) => a.created_at.localeCompare(b.created_at));
}

export async function fetchLast7Days(_userId: string) {
  const logs = await readLogs();
  const days: { date: string; total_ml: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const date = `${y}-${m}-${day}`;
    const total_ml = logs
      .filter((l) => l.log_date === date)
      .reduce((sum, l) => sum + l.amount_ml, 0);
    days.push({ date, total_ml });
  }
  return days;
}

export async function addWaterLog(amountMl: number, _userId: string): Promise<WaterLog> {
  const log: WaterLog = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    amount_ml: amountMl,
    log_date: todayStr(),
    created_at: new Date().toISOString(),
  };
  const logs = await readLogs();
  logs.push(log);
  await writeLogs(logs);
  return log;
}

export async function deleteWaterLog(id: string, _userId: string): Promise<void> {
  const logs = await readLogs();
  await writeLogs(logs.filter((l) => l.id !== id));
}

export async function fetchAppSettings(_userId: string): Promise<AppSettings> {
  return readSettings();
}

export async function updateAppSettings(
  partial: Partial<AppSettings>,
  _userId: string
): Promise<AppSettings> {
  const current = await readSettings();
  const merged = { ...current, ...partial };
  await writeSettings(merged);
  return merged;
      }
