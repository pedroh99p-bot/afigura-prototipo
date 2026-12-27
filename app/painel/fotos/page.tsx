import { lista } from '@/lib/midias';
import { Cartao, Casca } from '../pecas';
import { Envia } from './Envia';
export default () => Casca({ aqui: '/painel/fotos', titulo: 'Fotos', children: () => {
  const l = lista(), no = l.filter((m) => m.mostra).length;
  return <><Cartao t="Da nossa bancada" largo><p>{no < 3 ? `A parte de fotos aparece no site quando tiver 3 ou mais. Agora tem ${no}.` : `${Math.min(no, 9)} no site. A primeira aparece maior.`}</p><p className="nota-p">Vídeo de até 60 MB. Só ponha rosto de cliente que autorizou.</p><Envia /></Cartao>
    {l.length > 0 && <div className="midias">{l.map((m, i) => <article key={m.id} className={`cartao ${m.mostra ? '' : 'apagada'}`}>{m.tipo === 'video' ? <video src={`/midia/${m.id}.mp4`} poster={`/midia/${m.id}.jpg`} controls playsInline preload="none" /> : <img src={`/midia/${m.id}.jpg`} alt={m.legenda} loading="lazy" />}
      <form method="post" action="/painel/acao"><input type="hidden" name="acao" value="midia" /><input type="hidden" name="ref" value={m.id} />
        <label>Legenda<input name="legenda" defaultValue={m.legenda} maxLength={60} placeholder="Ana e Pedro, no casamento" /></label>
        <p className="botoes"><button className="bt cheio" name="o" value="legenda">Guardar</button><button className="bt" name="o" value="sobe" disabled={!i} aria-label="Mover para antes">←</button><button className="bt" name="o" value="desce" disabled={i === l.length - 1} aria-label="Mover para depois">→</button><button className="bt" name="o" value="mostra">{m.mostra ? 'Esconder' : 'Mostrar'}</button></p>
        <details><summary>Apagar</summary><button className="bt perigo" name="o" value="tira">Apagar de vez</button></details></form></article>)}</div>}</>;
} });
