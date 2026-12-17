import { useCallback, useEffect, useState } from 'react';
import {
  AppSettings,
  DEFAULT_SETTINGS,
  WaterLog,
  addWater,
  deleteLog,
  fetchSettings,
  fetchTodayLogs,
  resetToday,
} from '@/lib/water';

export function useWaterData() {
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [todayLogs, setTodayLogs] = useState<WaterLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      setError(null);
      const [logs, s] = await Promise.all([fetchTodayLogs(), fetchSettings()]);
      setTodayLogs(logs);
      setSettings(s);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'حدث خطأ غير متوقع');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const logWater = useCallback(async (amountMl: number) => {
    try {
      setError(null);
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
      await addWater(amountMl, id);
      setTodayLogs((prev) => [
        { id, amount_ml: amountMl, log_date: new Date().toISOString().slice(0, 10), created_at: new Date().toISOString() },
        ...prev,
      ]);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'تعذر تسجيل الكمية');
    }
  }, []);

  const removeLog = useCallback(async (id: string) => {
    try {
      setError(null);
      await deleteLog(id);
      setTodayLogs((prev) => prev.filter((log) => log.id !== id));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'تعذر حذف السجل');
    }
  }, []);

  const clearToday = useCallback(async () => {
    try {
      setError(null);
      await resetToday();
      setTodayLogs([]);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'تعذر التصفير');
    }
  }, []);

  const todayTotal = todayLogs.reduce((sum, log) => sum + log.amount_ml, 0);
  const goal = settings.daily_goal_ml;

  return { settings, todayLogs, todayTotal, goal, loading, error, refresh, logWater, removeLog, clearToday };
}
