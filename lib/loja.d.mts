export type Escolha = { estilo: 'toyart' | 'caricatura' | 'realista'; pessoas: number; pets: number; nome: string; quando?: string };
export const ESTILOS: Record<Escolha['estilo'], string>;
export function preco(produtos: unknown, estilo: string, pessoas: number, pets: number): number | null;
export function quem(pessoas: number, pets: number): string;
export const MENSAGEM_CURTA: string;
export function pedido(linhas?: string[], onde?: string): string;
export function mensagem(e: Escolha): string;
export function linkWhats(numero: string, texto: string): string;
export function lerEscolha(q: { get(k: string): string | null }): Escolha;
