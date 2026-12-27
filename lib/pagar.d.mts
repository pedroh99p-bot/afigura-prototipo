import type { Escolha, Prazo } from './loja.mjs';
export type Compra = Escolha & { prazo: Prazo; dia: string; boneco: number; urgencia: number; desconto: number; frete: number | null; envio: string | null; total: number; parcelas: number };
export type Envio = { id: number; nome: string; preco: number; dias: number };
export type Campos = Record<string, [(t: unknown) => boolean, string]>;
export type Dados = Record<'nome' | 'cpf' | 'email' | 'fone' | 'cep' | 'rua' | 'numero' | 'complemento' | 'bairro' | 'cidade', string>;
export type Cartao = Record<'numero' | 'validade' | 'ccv' | 'nome' | 'cpf', string>;
/** pago | analise | aguarda (Pix na tela) | nada (nenhuma cobrança) */
/** antiga: a cobrança já existia, e o pedido que veio agora não vale: o que foi pago é o anterior */
export type Situacao = { antiga?: true; estado: 'pago' | 'analise' | 'aguarda' | 'nada'; pix?: { imagem: string; codigo: string; vence?: string } };
export type Falha = { erro: 'dados' | 'recusado' | 'incerto' | 'limite' | 'fora' | 'frete' | 'cupom'; frase: string };
export function digitos(t: unknown): string;
export function cpfValido(t: unknown): boolean;
export function cartaoValido(t: unknown): boolean;
export function validadeBoa(t: unknown, hoje?: Date): boolean;
export const MASCARA: Record<string, (t: string) => string>;
export const CAMPOS: Campos;
export const CAMPOS_CARTAO: Campos;
export function erros(campos: Campos, dados: unknown): Record<string, string>;
export function compra(produtos: unknown, loja: { frete?: number | null; envio?: string | null; cupom?: number; taxa_urgente?: number | null; parcelas_sem_juros?: number | null }, pedido: Record<string, unknown>, hoje?: Date): Compra | null;
export const CUPOM: number;
export function comCupom(n: number): number;
export function dinheiro(n: number): string;
export function pixVenceu(vence?: string, agora?: Date): boolean;
export const REF: RegExp;
export function codigo(ref: string): string;
export function descricao(c: Compra, ref: string, cep?: string): string;
export function mensagemPago(c: Compra, ref: string): string;
export function dadosLimpos(d: Dados): Dados;
