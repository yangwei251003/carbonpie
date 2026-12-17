import { ScreenBody } from '@/components/ScreenBody';
import {
  EF_BIKE_PKM, EF_BUS_PKM, EF_CAR_SINGLE_OCCUPANT_PKM, EF_VERSION,
  TRANSPORT_SINGLE_ENTRY_KM_MAX as limit,
} from '@/constants/carbon';
import { palette } from '@/constants/colors';
import { compareCommute } from '@/features/log/compare';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';
import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

const fmt = (n: number) => String(Number(n.toFixed(4)));

function Choice({ label, active, choose }: { label: string; active: boolean; choose: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ selected: active }}
      onPress={choose} style={({ pressed }) => [s.choice, active && s.active, pressed && { opacity: 0.8 }]}>
      <Text style={[s.strong, active && { color: 'white' }]}>{label}</Text>
    </Pressable>
  );
}

export default function Compare() {
  const [input, setInput] = useState('5');
  const [round, setRound] = useState(false);
  const [spread, setSpread] = useState<10 | 20>(10);
  const result = compareCommute(input, round, spread);

  return (
    <ScreenBody scroll>
      <View testID="commute" style={s.panel}>
        <Text accessibilityRole="header" style={s.title}>同一段路，换个走法</Text>
        <Text style={s.body}>相对单人开汽油车，估算一次出行可少排多少。仅试算，不写入打卡记录。</Text>
        <View style={s.line}>
          <View style={{ flex: 1, gap: 6 }}>
            <Text style={s.strong}>单程公里数</Text>
            <TextInput accessibilityLabel="单程公里数" keyboardType="decimal-pad"
              value={input} onChangeText={setInput} style={s.input} />
          </View>
          <View style={{ flex: 1.3, gap: 6 }}>
            <Text style={s.strong}>行程</Text>
            <View style={s.line}>
              <Choice label="单程" active={!round} choose={() => setRound(false)} />
              <Choice label="往返" active={round} choose={() => setRound(true)} />
            </View>
          </View>
        </View>
        <View style={s.line}>
          <Text style={[s.strong, { flex: 1.5, alignSelf: 'center' }]}>里程浮动</Text>
          {([10, 20] as const).map(pct => (
            <Choice key={pct} label={`±${pct}%`} active={spread === pct} choose={() => setSpread(pct)} />
          ))}
        </View>
        {!result ? (
          <Text accessibilityRole="alert" style={{ color: '#952F18', lineHeight: 22 }}>
            请输入 0.01 至 {limit} 公里的单程距离，最多两位小数。
          </Text>
        ) : (
          <View accessibilityLiveRegion="polite" style={{ gap: 12 }}>
            <View style={s.hero}>
              <Text style={s.overline}>全程 {fmt(result.total)} km　·　计入 {fmt(result.included)} km</Text>
              <Text style={s.overline}>骑行比公交多减约</Text>
              <Text style={s.heroTitle}>{fmt(result.difference)} kg CO₂e</Text>
              <Text style={s.overline}>下方两栏均为相对自驾的估算减排量</Text>
            </View>
            <View style={s.line}>
              {(['bus', 'bike'] as const).map(mode => {
                const bus = mode === 'bus';
                const { low, high, value } = result[mode];
                const color = bus ? '#215779' : palette.primary;
                return (
                  <View key={mode} style={[s.card, { backgroundColor: bus ? '#E4F1FC' : palette.mintLight }]}>
                    <Icon name={mode} size={26} color={color} />
                    <Text style={[s.strong, { color }]}>{bus ? '乘公交' : '骑自行车'}</Text>
                    <Text style={[s.title, { color }]}>{fmt(value)}</Text>
                    <Text style={s.body}>kg CO₂e</Text>
                    <View style={s.track}>
                      <View style={{ height: 10, backgroundColor: color,
                        width: `${100 * value / Math.max(result.bike.value, result.bus.value, .0001)}%` }} />
                    </View>
                    <Text style={s.body}>浮动范围</Text>
                    <Text style={[s.strong, { color }]}>{fmt(low)} – {fmt(high)}</Text>
                  </View>
                );
              })}
            </View>
            {result.highCapped && (
              <Text style={s.notice}>超出 {limit} km 的部分不计入。每个情景单独封顶，浮动范围可能缩短或重合。</Text>
            )}
            <Text style={s.body}>假如两种走法的路程都比输入值短或长 {spread}%，减排估算就落在上面的范围内。这只反映里程变化，不能代表实测误差。</Text>
          </View>
        )}
        <View style={s.method}>
          <Text style={s.strong}>怎么算出来的？</Text>
          <Text style={s.body}>计入里程 ×（自驾因子 − 出行方式因子）</Text>
          <Text style={s.body}>自驾 {EF_CAR_SINGLE_OCCUPANT_PKM}　公交 {EF_BUS_PKM}　骑行 {EF_BIKE_PKM}（kg CO₂e/人·km）</Text>
          <Text style={s.body}>沿用项目教学假设，按当天首笔计算，单次最多计入 {limit} km。骑行只计运行阶段。</Text>
          <Text selectable style={s.body}>项目因子版本 {EF_VERSION}</Text>
        </View>
      </View>
    </ScreenBody>
  );
}

const s = StyleSheet.create({
  panel: { width: '100%', maxWidth: 720, alignSelf: 'center', gap: 14, paddingVertical: 12 },
  title: { fontSize: 24, fontWeight: '800', color: palette.primary },
  strong: { fontSize: 15, fontWeight: '700', color: palette.primary },
  body: { fontSize: 14, lineHeight: 21, color: '#384F47' },
  line: { flexDirection: 'row', gap: 8 },
  input: { backgroundColor: 'white', borderWidth: 1, borderColor: palette.secondary, borderRadius: 12,
    minWidth: 0, height: 46, paddingHorizontal: 12, fontSize: 19, color: palette.primary },
  choice: { flex: 1, minHeight: 46, backgroundColor: palette.surfaceContainer, alignItems: 'center',
    justifyContent: 'center', borderRadius: 12, padding: 5 },
  active: { backgroundColor: palette.primary },
  hero: { backgroundColor: palette.primary, padding: 18, borderRadius: 20, gap: 8 },
  overline: { fontSize: 14, color: '#C8F1D9', lineHeight: 21 },
  heroTitle: { color: 'white', fontSize: 28, fontWeight: '800', lineHeight: 35 },
  card: { flex: 1, gap: 6, padding: 14, borderRadius: 18 },
  track: { backgroundColor: '#FFFFFF', borderRadius: 5, overflow: 'hidden', marginVertical: 6 },
  notice: { color: '#704314', backgroundColor: '#FFECCD', padding: 12, borderRadius: 12, lineHeight: 21 },
  method: { paddingTop: 14, gap: 6, borderTopWidth: 1, borderColor: palette.secondaryContainer },
});
