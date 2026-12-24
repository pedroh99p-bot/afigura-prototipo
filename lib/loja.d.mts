export type Escolha = { estilo: 'cabecao' | 'realista'; pessoas: number; pets: number; nome: string };
export function preco(produtos: unknown, estilo: string, pessoas: number, pets: number): number | null;
export function quem(pessoas: number, pets: number): string;
export const MENSAGEM_CURTA: string;
export function mensagem(e: Escolha): string;
export function linkWhats(numero: string, texto: string): string;
export function lerEscolha(q: { get(k: string): string | null }): Escolha;
