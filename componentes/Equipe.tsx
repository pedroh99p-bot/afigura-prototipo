import { MEDIDAS } from '@/lib/modelos';
const NOMES = ['Davi', 'Renata', 'Igor', 'Sonia'];
/** A equipe de uma empresa inventada, de uniforme e com o nome na base. */
export const Equipe = () => <div className="equipe">{NOMES.map((n, i) => { const [w, h] = MEDIDAS[`e-${i}`]; return <img key={n} src={`/img/e-${i}.webp`} width={w} height={h} alt={`${n} em Toy Art, de uniforme e com o nome na base`} loading="lazy" decoding="async" />; })}</div>;
