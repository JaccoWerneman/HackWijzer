import { ogImage, OG_SIZE } from '@/lib/og';

export const alt = 'Hackwijzer: is mijn website veilig?';
export const size = OG_SIZE;
export const contentType = 'image/png';

export default function Image() {
  return ogImage('Is mijn website veilig? Zie het in één minuut.');
}
