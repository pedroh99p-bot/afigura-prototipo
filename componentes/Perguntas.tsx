import { Icone } from './Icone';
export function Perguntas({ lista }: { lista: { p: string; r: string; icone: string }[] }) {
  return <div className="perguntas">{lista.map((q) => <details key={q.p}><summary><Icone n={q.icone} /><span>{q.p}</span><i aria-hidden="true" /></summary><p>{q.r}</p></details>)}</div>;
}
