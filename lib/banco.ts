// Clientes, pedidos e visitas num arquivo só, no próprio servidor (pasta DADOS_DIR). Só roda no servidor.
// Sem a pasta (Vercel, computador de casa) devolve null: o site vende igual, só não anota.
import { chmodSync, mkdirSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';

const TABELAS = `
CREATE TABLE IF NOT EXISTS clientes (id INTEGER PRIMARY KEY, chave TEXT NOT NULL UNIQUE, criado INTEGER NOT NULL, nome TEXT NOT NULL, email TEXT NOT NULL DEFAULT '', fone TEXT NOT NULL DEFAULT '', cidade TEXT NOT NULL DEFAULT '', uf TEXT NOT NULL DEFAULT '', novidades INTEGER, visitante TEXT, nota TEXT NOT NULL DEFAULT '');
CREATE TABLE IF NOT EXISTS pedidos (ref TEXT PRIMARY KEY, cliente INTEGER REFERENCES clientes(id), criado INTEGER NOT NULL, atualizado INTEGER NOT NULL, pago_em INTEGER, estado TEXT NOT NULL, fase TEXT NOT NULL DEFAULT 'novo', canal TEXT NOT NULL DEFAULT 'site', nome TEXT NOT NULL DEFAULT '', fone TEXT NOT NULL DEFAULT '',
  estilo TEXT NOT NULL DEFAULT '', descricao TEXT NOT NULL DEFAULT '', dia TEXT NOT NULL DEFAULT '', boneco REAL NOT NULL DEFAULT 0, frete REAL, envio TEXT, total REAL NOT NULL DEFAULT 0, forma TEXT NOT NULL DEFAULT '', parcelas INTEGER NOT NULL DEFAULT 1,
  cep TEXT NOT NULL DEFAULT '', endereco TEXT NOT NULL DEFAULT '', cidade TEXT NOT NULL DEFAULT '', uf TEXT NOT NULL DEFAULT '', fonte TEXT NOT NULL DEFAULT '', campanha TEXT NOT NULL DEFAULT '', rastreio TEXT NOT NULL DEFAULT '', nota TEXT NOT NULL DEFAULT '');
CREATE INDEX IF NOT EXISTS pedidos_criado ON pedidos(criado);
CREATE INDEX IF NOT EXISTS pedidos_cliente ON pedidos(cliente);
CREATE TABLE IF NOT EXISTS visitas (id TEXT PRIMARY KEY, quando INTEGER NOT NULL, visitante TEXT, fonte TEXT NOT NULL, meio TEXT NOT NULL, campanha TEXT NOT NULL, conteudo TEXT NOT NULL, clique TEXT NOT NULL, entrada TEXT NOT NULL, aparelho TEXT NOT NULL, etapa INTEGER NOT NULL DEFAULT 1, whats INTEGER NOT NULL DEFAULT 0, paginas INTEGER NOT NULL DEFAULT 0);
CREATE INDEX IF NOT EXISTS visitas_quando ON visitas(quando);
CREATE INDEX IF NOT EXISTS visitas_visitante ON visitas(visitante);
CREATE TABLE IF NOT EXISTS vistas (visita TEXT NOT NULL REFERENCES visitas(id) ON DELETE CASCADE, quando INTEGER NOT NULL, pagina TEXT NOT NULL);
CREATE INDEX IF NOT EXISTS vistas_visita ON vistas(visita);
CREATE TABLE IF NOT EXISTS sessoes (hash TEXT PRIMARY KEY, ate INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS contatos (id INTEGER PRIMARY KEY, fone TEXT NOT NULL UNIQUE, criado INTEGER NOT NULL, atualizado INTEGER NOT NULL, nome TEXT NOT NULL, onde TEXT NOT NULL, estilo TEXT NOT NULL DEFAULT '', resumo TEXT NOT NULL DEFAULT '', valor REAL, estado TEXT NOT NULL DEFAULT 'novo', chamado INTEGER, visita TEXT, fonte TEXT NOT NULL DEFAULT '', campanha TEXT NOT NULL DEFAULT '', conteudo TEXT NOT NULL DEFAULT '', nota TEXT NOT NULL DEFAULT '');
CREATE TABLE IF NOT EXISTS imagens (id TEXT PRIMARY KEY, contato INTEGER NOT NULL REFERENCES contatos(id) ON DELETE CASCADE, quando INTEGER NOT NULL, tipo TEXT NOT NULL, estilo TEXT NOT NULL DEFAULT '');
CREATE INDEX IF NOT EXISTS imagens_contato ON imagens(contato);
CREATE TABLE IF NOT EXISTS geradas (dia TEXT PRIMARY KEY, n INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS avisos (id TEXT PRIMARY KEY, quando INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS fila (id INTEGER PRIMARY KEY, chave TEXT NOT NULL UNIQUE, para TEXT NOT NULL, corpo TEXT NOT NULL, criado INTEGER NOT NULL, tentar INTEGER NOT NULL, vezes INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS enviados (chave TEXT PRIMARY KEY, quando INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS cupons (marca TEXT PRIMARY KEY, ref TEXT NOT NULL, ate INTEGER);
CREATE TABLE IF NOT EXISTS gastos (id INTEGER PRIMARY KEY, dia INTEGER NOT NULL, fonte TEXT NOT NULL, campanha TEXT NOT NULL, conteudo TEXT NOT NULL DEFAULT '', valor REAL NOT NULL);
CREATE TABLE IF NOT EXISTS midias (id TEXT PRIMARY KEY, quando INTEGER NOT NULL, tipo TEXT NOT NULL, legenda TEXT NOT NULL DEFAULT '', ordem INTEGER NOT NULL, mostra INTEGER NOT NULL DEFAULT 1, largura INTEGER NOT NULL DEFAULT 0, altura INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS ajustes (chave TEXT PRIMARY KEY, valor TEXT NOT NULL);`;
/** Colunas que vieram depois: o banco do servidor já existe e não pode ser refeito. */
const COLUNAS: [tabela: string, coluna: string, tipo: string][] = [['pedidos', 'desconto', 'REAL NOT NULL DEFAULT 0'], ['pedidos', 'urgencia', 'REAL NOT NULL DEFAULT 0'], ['pedidos', 'visita', 'TEXT'], ['pedidos', 'conteudo', "TEXT NOT NULL DEFAULT ''"], ['visitas', 'marcas', "TEXT NOT NULL DEFAULT ''"]];

let aberto: DatabaseSync | undefined;
export function banco() {
  const pasta = process.env.DADOS_DIR;
  if (aberto || !pasta) return aberto ?? null;
  try {
    mkdirSync(pasta, { recursive: true });
    const b = new DatabaseSync(`${pasta}/afigura.db`);
    b.exec('PRAGMA journal_mode=WAL; PRAGMA busy_timeout=3000; PRAGMA foreign_keys=ON; PRAGMA secure_delete=ON;'); b.exec(TABELAS);
    for (const [t, c, tipo] of COLUNAS) if (!(b.prepare(`SELECT 1 FROM pragma_table_info('${t}') WHERE name=?`).get(c))) b.exec(`ALTER TABLE ${t} ADD COLUMN ${c} ${tipo}`);
    try { chmodSync(`${pasta}/afigura.db`, 0o600); } catch { /* Windows */ }
    return aberto = b;
  } catch (e) { registraBanco('abrir', e); return null; }
}
/** Só o nome do erro vai para o log, nunca o dado do cliente. */
export const registraBanco = (onde: string, e: unknown) => console.error('[banco]', onde, e instanceof Error ? (e as { code?: string }).code ?? e.name : 'erro');
type Valor = string | number | null;
export const linhas = <T>(sql: string, ...v: Valor[]) => (banco()?.prepare(sql).all(...v) ?? []) as T[];
export const linha = <T>(sql: string, ...v: Valor[]) => banco()?.prepare(sql).get(...v) as T | undefined;
export const ajuste = (chave: string) => linha<{ valor: string }>('SELECT valor FROM ajustes WHERE chave=?', chave)?.valor ?? '';
export const ajusta = (chave: string, valor: string) => grava('INSERT INTO ajustes VALUES (?,?) ON CONFLICT(chave) DO UPDATE SET valor=excluded.valor', chave, valor);
export const grava = (sql: string, ...v: Valor[]) => Number(banco()?.prepare(sql).run(...v).changes ?? 0);
