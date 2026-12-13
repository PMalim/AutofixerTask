import { Image } from 'react-native';

/** Render Corolli Sedan (przezroczyste tło, cień w obrazie, proporcje 15:8). */
const sedan = require('../../assets/images/corolla-sedan.png');

/** Szerokości docelowe: 224 × 119,5 dp na ekranie głównym, 169 × 90,1 dp w panelu. */
export const THUMB_WIDTH = { home: 224, drawer: 169 } as const;

/**
 * Miniatura auta. Dekoracyjna, bo obok zawsze stoi nazwa auta,
 * więc czytnik ekranu ją pomija. Ten sam obraz na ekranie głównym i w panelu.
 * Wysokość liczona jawnie: samo aspectRatio na <Image> z lokalnym PNG
 * potrafi przejąć natywną wysokość pliku i rozepchnąć wiersz.
 */
export function CarThumbnail({ inDrawer = false, width }: { inDrawer?: boolean; width?: number }) {
  const w = width ?? (inDrawer ? THUMB_WIDTH.drawer : THUMB_WIDTH.home);
  return (
    <Image
      source={sedan}
      resizeMode="contain"
      accessible={false}
      importantForAccessibility="no"
      style={{ width: w, height: Math.round((w * 8) / 15 * 10) / 10 }}
    />
  );
}
