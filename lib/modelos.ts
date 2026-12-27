import { preco } from './loja.mjs';
import produtos from '@/dados/produtos.json';
import medidas from '@/dados/medidas.json';
export const MEDIDAS = medidas as unknown as Record<string, [number, number]>;
export type Modelo = { id: string; nome: string; cor: string; figura: string; foto: string; href: string };
export const MODELOS: Modelo[] = [
  { id: 'toyart', nome: 'Toy Art', cor: 'tijolo', figura: 'bia-toyart', foto: 'bia-rosto', href: '/boneco-toy-art-personalizado' },
  { id: 'caricatura', nome: 'Caricatura', cor: 'mostarda', figura: 'bia-caricatura', foto: 'bia-rosto', href: '/boneco-caricatura-personalizado' },
  { id: 'realista', nome: 'Realista', cor: 'barro', figura: 'bia-realista', foto: 'bia-rosto', href: '/boneco-realista-personalizado' },
  { id: 'pet', nome: 'Pet', cor: 'oliva', figura: 'pipoca', foto: 'pipoca-rosto', href: '/boneco-pet-personalizado' },
];
/** O que cada página já sabe sobre o pedido. Vai junto em qualquer botão de WhatsApp daquela página. */
export const PEDIDOS: Record<string, string[]> = {
  '/boneco-toy-art-personalizado': ['Modelo: Toy Art'], '/boneco-caricatura-personalizado': ['Modelo: Caricatura'], '/boneco-realista-personalizado': ['Modelo: Realista'],
  '/boneco-pet-personalizado': ['Modelo: Pet'], '/boneco-casal-personalizado': ['Quem vai: casal'], '/boneco-familia-personalizado': ['Quem vai: família'],
  '/topo-de-bolo-personalizado': ['Ocasião: Casamento', 'Quem vai: casal'], '/boneco-formatura-personalizado': ['Ocasião: Formatura'],
  '/presente-personalizado-com-foto': ['Ocasião: Presente'], '/presente-para-namorado': ['Ocasião: Namorados', 'Quem vai: casal'], '/presente-para-mae': ['Ocasião: Para a mãe'], '/presente-para-pai': ['Ocasião: Para o pai'], '/presente-de-casamento': ['Ocasião: Casamento', 'Quem vai: casal'], '/homenagem-pet': ['Ocasião: Homenagem ao pet', 'Modelo: Pet'],
};
/** A foto do modelo com a turma que a pessoa escolheu: pet com pet, casal com casal. */
export function retrato(estilo: string, pessoas: number, pets: number, bicho = '') {
  const b = bicho.split(',')[0], um = b === 'gato' ? 'gato' : b && b !== 'cachorro' ? 'outro' : '';
  if (!pessoas) return um ? `/img/g-${estilo}-${um}.webp` : `/img/r-pipoca${estilo === 'toyart' ? '' : '-caricatura'}-480.webp`;
  if (pessoas === 1 && pets && um) return `/img/g-${estilo}-pessoa${um}.webp`;
  return pessoas === 1 && !pets ? `/img/r-bia-${estilo}-480.webp` : `/img/g-${estilo}-${pessoas === 1 ? 'pessoapet' : pessoas === 2 ? 'casal' : 'familia'}.webp`;
}
export const reais = (n: number) => `R$ ${n.toLocaleString('pt-BR')}`;
export const precoDe = (estilo: string, pessoas = 1, pets = 0) => preco(produtos, estilo, pessoas, pets);
export const ALTURAS: Record<string, string> = { toyart: '12 cm', caricatura: '12 cm', realista: '20 cm+', pet: '12 cm' };
/** Preço de partida já escrito, ou null quando não existe. */
export const desde = (estilo: string, pessoas = 1, pets = 0) => { const n = preco(produtos, estilo, pessoas, pets); return n === null ? null : reais(n); };
