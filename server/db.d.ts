import type { Pool } from 'pg';

export const pool: Pool;
export function checkDatabaseHealth(): Promise<boolean>;
