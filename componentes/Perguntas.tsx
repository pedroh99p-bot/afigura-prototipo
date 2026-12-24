export function Perguntas({ lista }: { lista: { p: string; r: string }[] }) {
  return <div className="perguntas">{lista.map((q) => <details key={q.p}><summary>{q.p}<i aria-hidden="true" /></summary><p>{q.r}</p></details>)}</div>;
}
