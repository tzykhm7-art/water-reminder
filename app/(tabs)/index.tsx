import { useEffect, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { Droplet, RotateCcw, Trash2 } from 'lucide-react-native';
import { Plant, stageOf } from '@/components/Plant';
import { useWaterData } from '@/hooks/useWaterData';

const STAGE_MESSAGES = [
  'أنا عطشانة! اسقني الماء',
  'شكراً! بدايتك طيبة، كمّل',
  'أنا أشعر بتحسن، استمر',
  'رائع! أنا بخير ونعومة',
];

export default function HomeScreen() {
  const { todayLogs, todayTotal, goal, loading, error, refresh, logWater, removeLog, clearToday } =
    useWaterData();
  const [celebrate, setCelebrate] = useState(false);

  const progress = goal > 0 ? todayTotal / goal : 0;
  const stage = stageOf(progress);
  const cups = Math.round((todayTotal / 250) * 10) / 10;
  const goalJustReached = progress >= 1;

  useEffect(() => {
    if (goalJustReached && !celebrate) setCelebrate(true);
  }, [goalJustReached, celebrate]);

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} tintColor="#0284C7" />}
    >
      {error ? (
        <View style={styles.errorBanner}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : null}

      {celebrate && (
        <Animated.View entering={FadeInDown.springify()} style={styles.celebrate}>
          <Text style={styles.celebrateText}>🎉 مبروك! أكملت هدفك اليومي 🎉</Text>
          {[...Array(6)].map((_, i) => (
            <Text key={i} style={[styles.star, { right: `${(i * 18) % 90}%`, top: (i % 3) * 28 - 8 }]}>
              ⭐
            </Text>
          ))}
        </Animated.View>
      )}

      <View style={styles.card}>
        <Plant progress={progress} />
        <Text style={styles.plantMessage}>{STAGE_MESSAGES[stage]}</Text>
      </View>

      <View style={styles.progressCard}>
        <View style={styles.progressHeader}>
          <Text style={styles.totalText}>{todayTotal} مل</Text>
          <Text style={styles.goalText}>من {goal} مل</Text>
        </View>
        <View style={styles.track}>
          <View style={[styles.fill, { width: `${Math.min(progress * 100, 100)}%` }]} />
        </View>
        <Text style={styles.cupsText}>{cups} كوب (٢٥٠ مل)</Text>
      </View>

      <View style={styles.buttonRow}>
        <WaterButton label="نصف كوب" sub="١٢٥ مل" onPress={() => logWater(125)} />
        <WaterButton label="كوب" sub="٢٥٠ مل" primary onPress={() => logWater(250)} />
        <WaterButton label="كوبان" sub="٥٠٠ مل" onPress={() => logWater(500)} />
      </View>‬‏
<Pressable style={{backgroundColor:'#16A34A',padding:16,borderRadius:16,alignItems:'center',marginTop:16}} onPress={() => addWater(250)}>
<Text style={{color:'#fff',fontSize:18,fontWeight:'bold'}}>اشرب ماء لسقي الشجرة 🌳</Text>
</Pressable>
      <Pressable style={({ pressed }) => [styles.resetButton, pressed && { opacity: 0.85 }]} onPress={clearToday}>
        <RotateCcw size={18} color="#0369A1" />
        <Text style={styles.resetText}>تصفير اليوم</Text>
      </Pressable>

      <View style={styles.logCard}>
        <Text style={styles.logTitle}>سجل اليوم ({todayLogs.length})</Text>
        {todayLogs.length === 0 ? (
          <Text style={styles.emptyText}>لم تسجل أي كوب بعد. اسقِ نبتتك!</Text>
        ) : (
          todayLogs.map((log) => (
            <View key={log.id} style={styles.logRow}>
              <Droplet size={16} color="#0284C7" />
              <Text style={styles.logAmount}>{log.amount_ml} مل</Text>
              <Text style={styles.logTime}>{new Date(log.created_at).toLocaleTimeString('ar', { hour: '2-digit', minute: '2-digit' })}</Text>
              <Pressable onPress={() => removeLog(log.id)} hitSlop={8}>
                <Trash2 size={18} color="#EF4444" />
              </Pressable>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}

function WaterButton({ label, sub, primary, onPress }: { label: string; sub: string; primary?: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.waterButton, primary && styles.waterButtonPrimary, pressed && { opacity: 0.85, transform: [{ scale: 0.97 }] }]}
    >
      <Droplet size={20} color={primary ? '#fff' : '#0284C7'} />
      <Text style={[styles.waterButtonLabel, primary && { color: '#fff' }]}>{label}</Text>
      <Text style={[styles.waterButtonSub, primary && { color: 'rgba(255,255,255,0.8)' }]}>{sub}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: '#F0F9FF' },
  content: { padding: 20, paddingTop: 50, paddingBottom: 40, gap: 14 },
  errorBanner: { backgroundColor: '#FEE2E2', borderRadius: 12, padding: 12 },
  errorText: { color: '#B91C1C', textAlign: 'center', fontSize: 14 },
  celebrate: { backgroundColor: '#DCFCE7', borderRadius: 16, padding: 14, alignItems: 'center', overflow: 'hidden' },
  celebrateText: { color: '#15803D', fontSize: 16, fontWeight: '800' },
  star: { position: 'absolute', fontSize: 18 },
  card: { backgroundColor: '#fff', borderRadius: 24, padding: 8, alignItems: 'center', shadowColor: '#0369A1', shadowOpacity: 0.08, shadowRadius: 10, elevation: 3 },
  plantMessage: { color: '#0369A1', fontSize: 15, fontWeight: '700', marginTop: -10, marginBottom: 10 },
  progressCard: { backgroundColor: '#fff', borderRadius: 20, padding: 16, shadowColor: '#0369A1', shadowOpacity: 0.08, shadowRadius: 10, elevation: 3 },
  progressHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 10 },
  totalText: { color: '#0C4A6E', fontSize: 26, fontWeight: '800' },
  goalText: { color: '#64748B', fontSize: 14 },
  track: { height: 14, backgroundColor: '#E0F2FE', borderRadius: 999, overflow: 'hidden' },
  fill: { height: '100%', backgroundColor: '#16A34A', borderRadius: 999 },
  cupsText: { color: '#0369A1', fontSize: 13, marginTop: 8, textAlign: 'center', fontWeight: '600' },
  buttonRow: { flexDirection: 'row', gap: 10 },
  waterButton: { flex: 1, backgroundColor: '#fff', borderRadius: 18, paddingVertical: 14, alignItems: 'center', gap: 2, shadowColor: '#0369A1', shadowOpacity: 0.08, shadowRadius: 8, elevation: 2 },
  waterButtonPrimary: { backgroundColor: '#0284C7' },
  waterButtonLabel: { color: '#0369A1', fontWeight: '800', fontSize: 15 },
  waterButtonSub: { color: '#64748B', fontSize: 12 },
  resetButton: { flexDirection: 'row', alignSelf: 'center', alignItems: 'center', gap: 6, backgroundColor: '#E0F2FE', borderRadius: 999, paddingHorizontal: 18, paddingVertical: 10 },
  resetText: { color: '#0369A1', fontWeight: '700', fontSize: 14 },
  logCard: { backgroundColor: '#fff', borderRadius: 20, padding: 16, shadowColor: '#0369A1', shadowOpacity: 0.08, shadowRadius: 10, elevation: 3 },
  logTitle: { color: '#0C4A6E', fontSize: 16, fontWeight: '700', marginBottom: 12 },
  emptyText: { color: '#64748B', textAlign: 'center', paddingVertical: 10 },
  logRow: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#F0F9FF', borderRadius: 12, padding: 12, marginBottom: 8 },
  logAmount: { flex: 1, color: '#0C4A6E', fontWeight: '700' },
  logTime: { color: '#64748B', fontSize: 13 },
});
