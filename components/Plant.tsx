import { useEffect } from 'react';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

interface PlantProps {
  progress: number;
}

const STEM_COLORS = ['#E3B23C', '#B7BF4E', '#6FBF63', '#2FB457', '#16A34A'];
const LEAF_COLORS = ['#EFCB5A', '#C8CC5E', '#7FCB6E', '#3EC46A', '#22B55A'];
const TOP_Y = [162, 132, 102, 74, 62];

type LeafSpec = { y: number; side: 1 | -1; droop: boolean };

const LEAVES: LeafSpec[][] = [
  [{ y: 160, side: -1, droop: true }],
  [
    { y: 152, side: -1, droop: true },
    { y: 148, side: 1, droop: true },
  ],
  [
    { y: 150, side: -1, droop: false },
    { y: 142, side: 1, droop: true },
  ],
  [
    { y: 150, side: -1, droop: false },
    { y: 140, side: 1, droop: false },
    { y: 124, side: -1, droop: false },
    { y: 114, side: 1, droop: true },
  ],
  [
    { y: 150, side: -1, droop: false },
    { y: 140, side: 1, droop: false },
    { y: 122, side: -1, droop: false },
    { y: 112, side: 1, droop: false },
    { y: 96, side: -1, droop: false },
    { y: 88, side: 1, droop: false },
  ],
];

export function stageOf(progress: number): number {
  if (progress >= 1) return 4;
  if (progress >= 0.67) return 3;
  if (progress >= 0.34) return 2;
  if (progress > 0) return 1;
  return 0;
}

export function Plant({ progress }: PlantProps) {
  const stage = stageOf(progress);
  const scale = useSharedValue(1);

  useEffect(() => {
    scale.value = 0.9;
    scale.value = withSpring(1, { damping: 10, stiffness: 120 });
  }, [stage, scale]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const stemColor = STEM_COLORS[stage];
  const leafColor = LEAF_COLORS[stage];
  const topY = TOP_Y[stage];
  const happy = stage >= 2;

  const leafRotation = (leaf: LeafSpec) =>
    leaf.droop ? leaf.side * 40 : -leaf.side * 28;

  return (
    <Animated.View style={[animatedStyle, { width: '100%', alignItems: 'center' }]}>
      <Svg width="100%" height={260} viewBox="0 0 200 220">
        {/* pot */}
        <Path d="M62,174 L138,174 L128,210 L72,210 Z" fill="#0EA5E9" />
        <Rect x={58} y={160} width={84} height={14} rx={6} fill="#0284C7" />
        <Ellipse cx={100} cy={161} rx={40} ry={5} fill="#7C4A21" />

        {/* stem */}
        {stage > 0 && (
          <Path
            d={`M100,166 Q ${stage <= 1 ? 112 : 90}, ${(166 + topY) / 2} 100 ${topY}`}
            stroke={stemColor}
            strokeWidth={5}
            strokeLinecap="round"
            fill="none"
          />
        )}

        {/* leaves */}
        {LEAVES[stage].map((leaf, i) => (
          <G
            key={`${stage}-${i}`}
            transform={`translate(100 ${leaf.y}) rotate(${leafRotation(leaf)})`}
          >
            <Ellipse cx={leaf.side * 13} cy={0} rx={13} ry={6} fill={leafColor} />
          </G>
        ))}

        {/* flower */}
        {stage === 3 && <Circle cx={100} cy={topY - 4} r={6} fill="#86EFAC" />}
        {stage === 4 && (
          <>
            <Circle cx={100} cy={50} r={11} fill="#EF4444" />
            <Circle cx={92} cy={56} r={9} fill="#DC2626" />
            <Circle cx={108} cy={56} r={9} fill="#DC2626" />
            <Circle cx={100} cy={61} r={8} fill="#B91C1C" />
            <Circle cx={100} cy={55} r={5} fill="#F87171" />
          </>
        )}

        {/* face */}
        <Circle cx={86} cy={188} r={3} fill="#0C4A6E" />
        <Circle cx={114} cy={188} r={3} fill="#0C4A6E" />
        {stage <= 1 ? (
          <Path
            d="M90,198 Q100,190 110,198"
            stroke="#0C4A6E"
            strokeWidth={2.5}
            strokeLinecap="round"
            fill="none"
          />
        ) : stage === 2 ? (
          <Path
            d="M91,195 L109,195"
            stroke="#0C4A6E"
            strokeWidth={2.5}
            strokeLinecap="round"
          />
        ) : (
          <Path
            d="M90,192 Q100,201 110,192"
            stroke="#0C4A6E"
            strokeWidth={2.5}
            strokeLinecap="round"
            fill="none"
          />
        )}
      </Svg>
    </Animated.View>
  );
}
