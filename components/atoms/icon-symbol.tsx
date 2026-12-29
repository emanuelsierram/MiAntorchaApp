// Fallback for using MaterialIcons on Android and web.
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { SymbolWeight } from 'expo-symbols';
import { ComponentProps } from 'react';
import { OpaqueColorValue, type StyleProp, type TextStyle } from 'react-native';

export type IconSymbolName = keyof typeof MAPPING;

/**
 * Mapeo de íconos: SF Symbols (iOS) -> Material Icons (Android/Web)
 */
const MAPPING = {
  // Íconos por defecto de Expo
  'house.fill': 'home',
  'paperplane.fill': 'send',
  'chevron.left.forwardslash.chevron.right': 'code',
  'chevron.right': 'chevron-right',
  'chevron.left': 'chevron-left',
  'xmark': 'close',

  // ==========================================
  // NUEVOS ÍCONOS PARA MI ANTORCHA APP
  // ==========================================
  // Top Navigation y Bottom Sheet
  'line.3.horizontal': 'menu',
  'info.circle.fill': 'info',
  'info.circle': 'info-outline',
  'chevron.up': 'keyboard-arrow-up',
  'chevron.down': 'keyboard-arrow-down',
  'clock.fill': 'access-time',

  // NUEVOS ÍCONOS PARA EL MENÚ INFERIOR (TABS)
  'book.fill': 'menu-book',
  'flame.fill': 'local-fire-department',
  'list.bullet': 'format-list-bulleted',

  // Organismos y UI
  'checkmark': 'check',
  'pencil': 'edit',
  'calendar': 'calendar-today',
  'history': 'history',
  'briefcase.fill': 'work',
  'magnifyingglass': 'search',
  'target': 'track-changes',

  // Metas y Actividades
  'person.fill.viewfinder': 'person-search',
  'book': 'book',
  'book.circle': 'local-library',
  'person.2.fill': 'people',
  'text.bubble.fill': 'chat',

  // Nuevos íconos del formulario de estudios bíblicos
  'person': 'person',
  'phone': 'phone',
  'mappin': 'place',
  'repeat': 'repeat',
  'plus': 'add',
  'trash': 'delete',
  'globe': 'public',
  'person.circle.fill': 'account-circle',
  'chart.bar.fill': 'bar-chart',
  'smartphone': 'smartphone',
  'shield.fill': 'security',
  'gearshape.fill': 'settings',
  'bell.fill': 'notifications',
  'star.fill': 'star',
  'envelope.fill': 'mail',
  'rectangle.portrait.and.arrow.right': 'logout',
} satisfies Record<string, ComponentProps<typeof MaterialIcons>['name']>;

export function IconSymbol({
  name,
  size = 24,
  color,
  style,
}: {
  name: IconSymbolName;
  size?: number;
  color: string | OpaqueColorValue;
  style?: StyleProp<TextStyle>;
  weight?: SymbolWeight;
}) {
  return <MaterialIcons color={color} size={size} name={MAPPING[name]} style={style} />;
}