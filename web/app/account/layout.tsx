import type { Metadata } from 'next';
import './account.css';

export const metadata: Metadata = { title: 'Mijn account', robots: { index: false, follow: false } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
