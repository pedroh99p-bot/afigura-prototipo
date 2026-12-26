export type Acao = { t: string; href?: string; whats?: boolean; leva?: boolean };
export type Resposta = { r: string; tabela?: [string, string][]; acoes?: Acao[] };
export type Pergunta = { id: string; icone: string; p: string; r: string; busca: string; so_ajuda?: boolean };
export function limpa(t: string): string;
export function acha(t: string): { estilo: string | null; pessoas: number | null; pets: number | null };
export function responde(t: string, c: { perguntas: Pergunta[]; produtos: unknown; estilo?: string | null }): Resposta[];
