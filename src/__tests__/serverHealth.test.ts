import { describe, it, expect, afterAll } from 'vitest';
// @ts-expect-error módulo ESM JavaScript do servidor
import { checkDatabaseHealth, pool } from '../../server/db.mjs';

describe('Servidor Backend + PostgreSQL (finance)', () => {
  afterAll(async () => {
    await pool.end();
  });

  it('conecta ao banco de dados PostgreSQL finance com sucesso', async () => {
    const ok = await checkDatabaseHealth();
    expect(ok).toBe(true);
  });
});
