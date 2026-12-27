import type { CSSProperties } from 'react';
import { Figura } from './Figura';

const CORPO = 'M28 17h18v12c0 11 23 17 23 40v148c0 8-5 13-12 13H17c-7 0-12-5-12-13V69c0-23 23-29 23-40z';
const Altura = ({ h, cm, leve, children }: { h: number; cm: string; leve?: boolean; children: React.ReactNode }) => <figure className={leve ? 'leve' : ''} data-cm={cm} style={{ '--h': `${h}px` } as CSSProperties}>{children}</figure>;
/** Os dois tamanhos ao lado de uma garrafinha de água, que todo mundo já segurou na mão. */
export const Tamanho = ({ titulo = true }: { titulo?: boolean }) => <div className="larg">{titulo && <h2 data-surge>12 ou 20 cm?</h2>}
  <div className="regua" data-entra>
    <Altura h={146} cm="12 cm"><Figura nome="bia-toyart" alt="Boneca Toy Art de 12 cm" sizes="110px" /></Altura>
    <Altura h={220} cm="uns 20 cm" leve><svg className="garrafa" viewBox="0 0 74 231" role="img" aria-label="Garrafinha de água de 500 ml, com uns 20 cm"><defs><clipPath id="garrafa-c"><path d={CORPO} /></clipPath></defs><g clipPath="url(#garrafa-c)"><rect className="agua" y="62" width="74" height="175" /></g><path className="g-corpo" d={CORPO} /><rect className="g-corpo" x="26" y="1" width="22" height="16" rx="3.5" /><path className="g-anel" d="M5 104h64M5 158h64M8 178h58M8 192h58M8 206h58" /><path className="g-brilho" d="M15 74v24M15 112v38" /></svg></Altura>
    <Altura h={238} cm="20 cm ou mais"><Figura nome="bia-realista" alt="Boneca realista de 20 cm ou mais" sizes="110px" /></Altura>
  </div>
  <div className="nomes"><span>Toy Art<small>e Caricatura</small></span><span className="leve">Garrafinha<small>500 ml</small></span><span>Realista</span></div>
  <p className="nota nomes-n">Altura sem a base. A garrafinha muda um pouco conforme a marca.</p></div>;
