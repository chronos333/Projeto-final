import { describe, it, expect, afterAll } from 'vitest';
// @ts-expect-error módulo ESM JavaScript do servidor
import { checkDatabaseHealth, ensureDatabaseSetup, pool } from '../../server/db.mjs';

describe('Servidor Backend + PostgreSQL (finance)', () => {
  afterAll(async () => {
    await pool.end();
  });

  it('inicializa schema, conta demo e conecta ao PostgreSQL finance', async () => {
    await ensureDatabaseSetup();
    const ok = await checkDatabaseHealth();
    expect(ok).toBe(true);

    const res = await pool.query('SELECT email, papel FROM public.usuario WHERE email = $1', ['filipe@gmail.com']);
    expect(res.rows).toHaveLength(1);
    expect(res.rows[0].papel).toBe('ADMIN');
  });
});
