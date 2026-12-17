import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Bell, Save, Target } from 'lucide-react-native';
import { AppSettings, fetchSettings, saveSettings } from '@/lib/water';

const GOAL_OPTIONS = [1500, 2000, 2500, 3000];
const REMINDER_OPTIONS = [30, 60, 90, 120];

export default function SettingsScreen() {
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [goalInput, setGoalInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const load = useCallback(async () => {
    try {
      setError(null);
      const s = await fetchSettings();
      setSettings(s);
      setGoalInput(String(s.daily_goal_ml));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'حدث خطأ غير متوقع');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const update = (patch: Partial<AppSettings>) => {
    setSaved(false);
    setSettings((prev) => (prev ? { ...prev, ...patch } : prev));
  };

  const handleSave = async () => {
    if (!settings) return;
    const parsed = parseInt(goalInput, 10);
    if (isNaN(parsed) || parsed < 500 || parsed > 10000) {
      setError('أدخل هدفاً بين ٥٠٠ و ١٠٠٠٠ مل');
      return;
    }
    try {
      setSaving(true);
      setError(null);
      const next = { ...settings, daily_goal_ml: parsed };
      await saveSettings(next);
      setSettings(next);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'تعذر حفظ الإعدادات');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color="#0284C7" />
      </View>
    );
  }

  if (!settings) {
    return (
      <View style={styles.center}>
        <Text style={styles.loadError}>{error ?? 'تعذر تحميل الإعدادات'}</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Target size={20} color="#0369A1" />
          <Text style={styles.cardTitle}>الهدف اليومي (مل)</Text>
        </View>
        <TextInput
          style={styles.input}
          value={goalInput}
          onChangeText={(t) => { setSaved(false); setGoalInput(t.replace(/[^0-9]/g, '')); }}
          keyboardType="number-pad"
          placeholder="2000"
        />
        <View style={styles.optionsRow}>
          {GOAL_OPTIONS.map((ml) => (
            <Pressable key={ml} onPress={() => { setSaved(false); setGoalInput(String(ml)); }} style={[styles.chip, goalInput === String(ml) && styles.chipSelected]}>
              <Text style={[styles.chipText, goalInput === String(ml) && styles.chipTextSelected]}>{ml}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Bell size={20} color="#0369A1" />
          <Text style={styles.cardTitle}>التذكير كل</Text>
        </View>
        <View style={styles.optionsRow}>
          {REMINDER_OPTIONS.map((min) => (
            <Pressable key={min} onPress={() => update({ reminder_minutes: min })} style={[styles.chip, settings.reminder_minutes === min && styles.chipSelected]}>
              <Text style={[styles.chipText, settings.reminder_minutes === min && styles.chipTextSelected]}>{min} دقيقة</Text>
            </Pressable>
          ))}
        </View>
      </View>

      {error ? (
        <View style={styles.errorBanner}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : null}

      <Pressable style={({ pressed }) => [styles.saveButton, pressed && { opacity: 0.9 }]} onPress={handleSave} disabled={saving}>
        {saving ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <>
            <Save size={20} color="#fff" />
            <Text style={styles.saveText}>{saved ? 'تم الحفظ' : 'حفظ الإعدادات'}</Text>
          </>
        )}
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: '#F0F9FF' },
  content: { padding: 20, paddingTop: 50, paddingBottom: 40, gap: 14 },
  center: { flex: 1, backgroundColor: '#F0F9FF', alignItems: 'center', justifyContent: 'center' },
  loadError: { color: '#B91C1C', fontSize: 15, textAlign: 'center' },
  card: { backgroundColor: '#fff', borderRadius: 20, padding: 16 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  cardTitle: { color: '#0C4A6E', fontSize: 16, fontWeight: '700' },
  input: { backgroundColor: '#E0F2FE', borderRadius: 12, padding: 12, fontSize: 18, color: '#0C4A6E', fontWeight: '800', textAlign: 'center', marginBottom: 10 },
  optionsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, backgroundColor: '#E0F2FE' },
  chipSelected: { backgroundColor: '#0284C7' },
  chipText: { color: '#0369A1', fontWeight: '600', fontSize: 13 },
  chipTextSelected: { color: '#fff' },
  errorBanner: { backgroundColor: '#FEE2E2', borderRadius: 12, padding: 12 },
  errorText: { color: '#B91C1C', textAlign: 'center', fontSize: 14 },
  saveButton: { backgroundColor: '#0284C7', borderRadius: 16, paddingVertical: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  saveText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
