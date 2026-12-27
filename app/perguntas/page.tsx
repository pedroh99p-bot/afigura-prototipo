import { BotaoAjuda } from '@/componentes/Ajudante';
import { Borda } from '@/componentes/Borda';
import { Fecho } from '@/componentes/Fecho';
import { PERGUNTAS } from '@/lib/dados';
import { meta } from '@/lib/meta';
import { Perguntas } from '@/componentes/Perguntas';
export const metadata = meta('/perguntas');
export default () => <><section className="abre so-texto"><div className="larg"><div className="entra"><h1>Perguntas</h1><div className="acoes"><BotaoAjuda /></div></div></div></section><section className="sec"><Borda t="balao" /><div className="larg" style={{ maxWidth: '52rem' }}><Perguntas lista={PERGUNTAS} /></div></section><Fecho fila /></>;
