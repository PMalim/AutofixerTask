import Svg, { Path, Rect } from 'react-native-svg';

import { colors } from '@/theme/tokens';

/** Ikony liniowe (siatka 24 × 24). Dekoracyjne: ukryte przed czytnikiem ekranu. */
type IconProps = { size?: number; color?: string; strokeWidth?: number };

function Icon({ size = 24, children }: { size?: number; children: React.ReactNode }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {children}
    </Svg>
  );
}

function stroke(color: string, strokeWidth: number) {
  return { stroke: color, strokeWidth, strokeLinecap: 'round', strokeLinejoin: 'round', fill: 'none' } as const;
}

export function CheckIcon({ size = 20, color = colors.ink, strokeWidth = 2.4 }: IconProps) {
  return (
    <Icon size={size}>
      <Path d="M4.5 12.5l5 5L19.5 7" {...stroke(color, strokeWidth)} />
    </Icon>
  );
}

export function CloseIcon({ size = 24, color = colors.ink, strokeWidth = 2.2 }: IconProps) {
  return (
    <Icon size={size}>
      <Path d="M6 6l12 12M18 6L6 18" {...stroke(color, strokeWidth)} />
    </Icon>
  );
}

export function ChevronUpIcon({ size = 24, color = colors.ink, strokeWidth = 2.2 }: IconProps) {
  return (
    <Icon size={size}>
      <Path d="M5.5 15l6.5-6.5 6.5 6.5" {...stroke(color, strokeWidth)} />
    </Icon>
  );
}

export function WrenchIcon({ size = 20, color = colors.accentInk, strokeWidth = 2 }: IconProps) {
  return (
    <Icon size={size}>
      <Path
        d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"
        {...stroke(color, strokeWidth)}
      />
    </Icon>
  );
}

export function GaugeIcon({ size = 22, color = colors.ink, strokeWidth = 2.2 }: IconProps) {
  return (
    <Icon size={size}>
      <Path d="M12 15l4-4.5" {...stroke(color, strokeWidth)} />
      <Path d="M3.6 18.5a9.5 9.5 0 1 1 16.8 0z" {...stroke(color, strokeWidth)} />
    </Icon>
  );
}

export function LightbulbIcon({ size = 24, color = colors.ink, strokeWidth = 2 }: IconProps) {
  return (
    <Icon size={size}>
      <Path
        d="M15 14.5c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8.5c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"
        {...stroke(color, strokeWidth)}
      />
      <Path d="M9 18h6M10 21.5h4" {...stroke(color, strokeWidth)} />
    </Icon>
  );
}

export function BarsIcon({ size = 24, color = colors.ink }: Omit<IconProps, 'strokeWidth'>) {
  return (
    <Icon size={size}>
      <Rect x={3} y={10} width={4} height={11} rx={1.5} fill={color} />
      <Rect x={10} y={3} width={4} height={18} rx={1.5} fill={color} />
      <Rect x={17} y={7} width={4} height={14} rx={1.5} fill={color} />
    </Icon>
  );
}
