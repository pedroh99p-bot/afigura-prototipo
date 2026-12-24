/** Preço de partida: o "a partir de" pequeno e o valor grande, sempre do mesmo jeito. */
export const Preco = ({ valor, nota }: { valor: string; nota?: string }) => <p className="preco"><span>a partir de</span> <strong className="t">{valor}</strong>{nota && <small>{nota}</small>}</p>;
