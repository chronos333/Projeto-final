// Pool de conexões PostgreSQL para acesso multiusuário simultâneo
import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Pool } = pg;

export const pool = new Pool({
  connectionString:
    process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/finance',
});

/** Testa a conectividade com o PostgreSQL. */
export async function checkDatabaseHealth() {
  const result = await pool.query('SELECT 1 AS ok');
  return result.rows[0]?.ok === 1;
}
