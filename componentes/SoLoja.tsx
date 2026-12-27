'use client';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
/** Menu, rodapé e botões da loja não entram no painel. */
export const SoLoja = ({ children }: { children: ReactNode }) => usePathname().startsWith('/painel') ? null : children;
