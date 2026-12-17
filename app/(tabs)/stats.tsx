import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Award, Droplet, Flame, TrendingUp } from 'lucide-react-native';
import { fetchLastNDays, fetchSettings } from '@/lib/water';
import { stageOf } from '@/components/Plant';

const DAYS = 7;
const DAY_NAMES = ['أحد', 'إثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'];

export default function StatsScreen() {
  const [totals, setTotals] = useState<Record<string, number>>({});
  const [goal, setGoal] = useState(2000);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setError(null);
      const [t, s] = await Promise.all([fetchLastNDays(DAYS), fetchSettings()]);
      setTotals(t);
      setGoal(s.daily_goal_ml);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'حدث خطأ غير متوقع');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const days = Array.from({ length: DAYS }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (DAYS - 1 - i));
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    return { key, name: DAY_NAMES[d.getDay()], total: totals[key] ?? 0, isToday: i === DAYS - 1 };
  });

  const maxTotal = Math.max(goal, ...days.map((d) => d.total));
  const goalDays = days.filter((d) => d.total >= goal).length;
  const avg = Math.round(days.reduce((sum, d) => sum + d.total, 0) / DAYS);
  const bestDay = days.reduce((best, d) => (d.total > best.total ? d : best), days[0]);

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
      <Text style={styles.title}>الإحصائيات</Text>
      <Text style={styles.subtitle}>آخر {DAYS} أيام — حالتك صحية</Text>

      {error ? (
        <View style={styles.errorBanner}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : null}

      {loading ? (
        <ActivityIndicator color="#0284C7" style={styles.spinner} />
      ) : (
        <>
          <View style={styles.statsRow}>
            <StatCard icon={<Flame size={20} color="#F97316" />} value={`${goalDays}`} label="أيام حققت الهدف" />
            <StatCard icon={<TrendingUp size={20} color="#34D399" />} value={`${(avg / 1000).toFixed(1)} ل`} label="المعدل اليومي" />
            <StatCard icon={<Award size={20} color="#FBBF24" />} value={`${(bestDay.total / 1000).toFixed(1)} ل`} label={`أفضل يوم (${bestDay.name})`} />
          </View>

          <View style={styles.chartCard}>
            <Text style={styles.chartTitle}>الشرب اليومي</Text>
            <View style={styles.chart}>
              {days.map((d) => {
                const ratio = maxTotal > 0 ? d.total / maxTotal : 0;
                const metGoal = d.total >= goal;
                return (
                  <View key={d.key} style={styles.barColumn}>
                    <Text style={styles.barValue}>{d.total > 0 ? Math.round(d.total / 100) / 10 : ''}</Text>
                    <View style={styles.barTrack}>
                      <View
                        style={[
                          styles.bar,
                          { height: `${Math.max(ratio * 100, d.total > 0 ? 6 : 2)}%` },
                          metGoal ? styles.barMet : null,
                          d.isToday ? styles.barToday : null,
                        ]}
                      />
                    </View>
                    <Text style={[styles.barLabel, d.isToday && styles.barLabelToday]}>{d.name}</Text>
                  </View>
                );
              })}
            </View>
            <View style={styles.goalLine}>
              <Droplet size={14} color="#0369A1" />
              <Text style={styles.goalLineText}>الهدف اليومي: {(goal / 1000).toFixed(1)} لتر — النبتة تزهر عند {stageOf(1) === 4 ? 'الهدف' : 'الهدف'}</Text>
            </View>
          </View>
        </>
      )}
    </ScrollView>
  );
}

function StatCard({ icon, value, label }: { icon: React.ReactNode; value: string; label: string }) {
  return (
    <View style={styles.statCard}>
      {icon}
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: '#F0F9FF' },
  content: { padding: 20, paddingTop: 50, paddingBottom: 40 },
  title: { color: '#0C4A6E', fontSize: 26, fontWeight: '800' },
  subtitle: { color: '#64748B', fontSize: 14, marginTop: 4, marginBottom: 20 },
  errorBanner: { backgroundColor: '#FEE2E2', borderRadius: 12, padding: 12, marginBottom: 16 },
  errorText: { color: '#B91C1C', textAlign: 'center', fontSize: 14 },
  spinner: { marginVertical: 40 },
  statsRow: { flexDirection: 'row', gap: 10, marginBottom: 16 },
  statCard: { flex: 1, backgroundColor: '#fff', borderRadius: 16, padding: 14, alignItems: 'center' },
  statValue: { color: '#0C4A6E', fontSize: 20, fontWeight: '800', marginTop: 6 },
  statLabel: { color: '#64748B', fontSize: 11, textAlign: 'center', marginTop: 2 },
  chartCard: { backgroundColor: '#fff', borderRadius: 20, padding: 16 },
  chartTitle: { color: '#0C4A6E', fontSize: 16, fontWeight: '700', marginBottom: 16 },
  chart: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, height: 180 },
  barColumn: { flex: 1, alignItems: 'center', height: '100%', justifyContent: 'flex-end' },
  barValue: { color: '#0369A1', fontSize: 10, fontWeight: '700', marginBottom: 4, height: 14 },
  barTrack: { flex: 1, width: '100%', justifyContent: 'flex-end', backgroundColor: '#E0F2FE', borderRadius: 8, overflow: 'hidden' },
  bar: { backgroundColor: '#7DD3FC', borderRadius: 8, width: '100%' },
  barMet: { backgroundColor: '#16A34A' },
  barToday: { borderWidth: 2, borderColor: '#0369A1' },
  barLabel: { color: '#64748B', fontSize: 12, marginTop: 6 },
  barLabelToday: { color: '#0369A1', fontWeight: '800' },
  goalLine: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: 14 },
  goalLineText: { color: '#0369A1', fontSize: 13, fontWeight: '600' },
});
