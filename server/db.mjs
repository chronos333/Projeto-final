// Pool de conexões PostgreSQL e inicialização automática de schema/seed
import pg from 'pg';
import crypto from 'crypto';
import dotenv from 'dotenv';

dotenv.config();

const { Pool } = pg;

export const pool = new Pool({
  connectionString:
    process.env.DATABASE_URL || 'postgresql://postgres:postgres@127.0.0.1:5432/finance',
});

/** Extrai mensagem legível inclusive de AggregateError do driver pg. */
export function formatPgError(err) {
  if (!err) return 'Erro desconhecido no PostgreSQL';
  if (Array.isArray(err.errors) && err.errors.length > 0) {
    return err.errors.map((e) => e.message || e.code || String(e)).join(' | ');
  }
  return err.message || err.code || String(err);
}

/** Garante colunas de autenticação, tabela de estado compartilhado e conta demo. */
export async function ensureDatabaseSetup() {
  await pool.query(`
    ALTER TABLE public.usuario
      ADD COLUMN IF NOT EXISTS senha_hash varchar(128),
      ADD COLUMN IF NOT EXISTS senha_salt varchar(64);
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS public.empresa_estado (
      empresa_id uuid PRIMARY KEY REFERENCES public.empresa(id) ON DELETE CASCADE,
      estado jsonb NOT NULL DEFAULT '{}'::jsonb,
      atualizado_em timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
    );
  `);

  await ensureDemoAccount();
}

/** Insere a conta demo padrão no PostgreSQL caso ainda não exista. */
async function ensureDemoAccount() {
  const existing = await pool.query(
    'SELECT id FROM public.usuario WHERE lower(email) = lower($1) LIMIT 1',
    ['filipe@gmail.com']
  );
  if (existing.rows.length > 0) return;

  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.pbkdf2Sync('123456', Buffer.from(salt, 'hex'), 100000, 32, 'sha256').toString('hex');

  const emp = await pool.query(
    `INSERT INTO public.empresa (nome, cnpj, regime_tributario)
     VALUES ('Finance Demo LTDA', '00.000.000/0001-00', 'SIMPLES_NACIONAL')
     ON CONFLICT (cnpj) DO UPDATE SET nome = EXCLUDED.nome
     RETURNING id`
  );

  await pool.query(
    `INSERT INTO public.usuario (empresa_id, nome, email, senha_hash, senha_salt, papel)
     VALUES ($1, 'Filipe A. Reis', 'filipe@gmail.com', $2, $3, 'ADMIN')
     ON CONFLICT (email) DO NOTHING`,
    [emp.rows[0].id, hash, salt]
  );
}

/** Testa a conectividade com o PostgreSQL. */
export async function checkDatabaseHealth() {
  const result = await pool.query('SELECT 1 AS ok');
  return result.rows[0]?.ok === 1;
}
