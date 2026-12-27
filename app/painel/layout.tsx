import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import './painel.css';
export const metadata: Metadata = { title: 'Painel | a.figura', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';
export default ({ children }: { children: ReactNode }) => children;
