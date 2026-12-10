// Servidor Express conectado ao PostgreSQL para uso simultâneo por múltiplos usuários
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { pool, checkDatabaseHealth } from './db.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = Number(process.env.PORT || 3001);

app.use(cors());
app.use(express.json());

/** Verifica saúde da API e conexão com o PostgreSQL. */
app.get('/api/health', async (_req, res) => {
  try {
    const dbOk = await checkDatabaseHealth();
    res.json({ status: 'ok', database: dbOk ? 'connected' : 'error' });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err instanceof Error ? err.message : 'Erro DB' });
  }
});

/** Lista lançamentos da empresa no PostgreSQL. */
app.get('/api/lancamentos', async (req, res) => {
  const { empresaId } = req.query;
  if (!empresaId) return res.status(400).json({ error: 'empresaId é obrigatório' });

  try {
    const { rows } = await pool.query(
      'SELECT * FROM public.lancamento WHERE empresa_id = $1 ORDER BY data DESC, criado_em DESC',
      [empresaId]
    );
    return res.json(rows);
  } catch (err) {
    return res.status(500).json({ error: err instanceof Error ? err.message : 'Erro ao listar' });
  }
});

/** Cria um novo lançamento no PostgreSQL. */
app.post('/api/lancamentos', async (req, res) => {
  const { empresaId, contaId, categoriaId, criadoPor, tipo, valor, data, descricao, numeroDocumento } = req.body;
  if (!empresaId || !contaId || !categoriaId || !tipo || !valor || !descricao) {
    return res.status(400).json({ error: 'Campos obrigatórios ausentes' });
  }

  try {
    const { rows } = await pool.query(
      `INSERT INTO public.lancamento
        (empresa_id, conta_id, categoria_id, criado_por, tipo, valor, data, descricao, numero_documento)
       VALUES ($1, $2, $3, $4, $5, $6, COALESCE($7, CURRENT_DATE), $8, $9)
       RETURNING *`,
      [empresaId, contaId, categoriaId, criadoPor || null, tipo, valor, data || null, descricao, numeroDocumento || null]
    );
    return res.status(201).json(rows[0]);
  } catch (err) {
    return res.status(500).json({ error: err instanceof Error ? err.message : 'Erro ao criar lançamento' });
  }
});

/** Lista pedidos de liberação do supervisor por empresa. */
app.get('/api/pedidos-supervisor', async (req, res) => {
  const { empresaId } = req.query;
  if (!empresaId) return res.status(400).json({ error: 'empresaId é obrigatório' });

  try {
    const { rows } = await pool.query(
      'SELECT * FROM public.pedido_liberacao_supervisor WHERE empresa_id = $1 ORDER BY criado_em DESC',
      [empresaId]
    );
    return res.json(rows);
  } catch (err) {
    return res.status(500).json({ error: err instanceof Error ? err.message : 'Erro ao listar pedidos' });
  }
});

/** Serve o frontend compilado (dist/) quando em produção. */
const distPath = path.resolve(__dirname, '..', 'dist');
app.use(express.static(distPath));

if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    console.log(`Servidor Finance rodando em http://localhost:${PORT}`);
  });
}

export { app };
