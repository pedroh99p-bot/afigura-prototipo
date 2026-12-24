import { preco } from './loja.mjs';
import produtos from '@/dados/produtos.json';
import medidas from '@/dados/medidas.json';
export const MEDIDAS = medidas as unknown as Record<string, [number, number]>;
export type Modelo = { id: string; nome: string; texto: string; curto: string; marca: string; cor: string; figura: string; foto: string; quem: string; href: string };
export const MODELOS: Modelo[] = [
  { id: 'toyart', nome: 'Toy Art', marca: 'Mais em conta', curto: 'Colecionável', texto: 'Cabeção, olho redondo e cara de colecionável.', cor: 'tijolo', figura: 'bia-toyart', foto: 'bia-rosto', quem: 'Bia', href: '/boneco-toy-art-personalizado' },
  { id: 'caricatura', nome: 'Caricatura', marca: 'Mais expressão', curto: 'Bem-humorada', texto: 'Os traços da pessoa, exagerados com carinho.', cor: 'mostarda', figura: 'bia-caricatura', foto: 'bia-rosto', quem: 'Bia', href: '/boneco-caricatura-personalizado' },
  { id: 'realista', nome: 'Realista', marca: 'Mais detalhado', curto: '20 cm ou mais', texto: 'Na proporção de verdade, com 20 cm ou mais.', cor: 'barro', figura: 'bia-realista', foto: 'bia-rosto', quem: 'Bia', href: '/boneco-realista-personalizado' },
  { id: 'pet', nome: 'Pet', marca: 'Em Toy Art', curto: 'Cão ou gato', texto: 'Seu cachorro ou gato, com o nome na base.', cor: 'oliva', figura: 'pipoca', foto: 'pipoca-rosto', quem: 'Pipoca', href: '/boneco-pet-personalizado' },
];
/** O que cada página já sabe sobre o pedido. Vai junto em qualquer botão de WhatsApp daquela página. */
export const PEDIDOS: Record<string, string[]> = {
  '/boneco-toy-art-personalizado': ['Modelo: Toy Art'], '/boneco-caricatura-personalizado': ['Modelo: Caricatura'], '/boneco-realista-personalizado': ['Modelo: Realista'],
  '/boneco-pet-personalizado': ['Modelo: Pet'], '/boneco-casal-personalizado': ['Quem vai: casal'], '/boneco-familia-personalizado': ['Quem vai: família'],
};
export const reais = (n: number) => `R$ ${n.toLocaleString('pt-BR')}`;
/** Preço de partida já escrito, ou null quando não existe. */
export const desde = (estilo: string, pessoas = 1, pets = 0) => { const n = preco(produtos, estilo, pessoas, pets); return n === null ? null : reais(n); };
