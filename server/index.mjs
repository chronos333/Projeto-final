// Servidor Express conectado ao PostgreSQL para uso simultâneo por múltiplos usuários
import express from 'express';
import cors from 'cors';
import crypto from 'crypto';
import path from 'path';
import { fileURLToPath } from 'url';
import { pool, checkDatabaseHealth } from './db.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = Number(process.env.PORT || 3000);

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

/** Cadastra empresa + usuário ADMIN no PostgreSQL com hash PBKDF2-SHA256. */
app.post('/api/auth/register', async (req, res) => {
  const { nome, email, senha, empresaNome, cnpj } = req.body;
  if (!nome || !email || !senha || !empresaNome || !cnpj) {
    return res.status(400).json({ error: 'Preencha todos os campos obrigatórios.' });
  }

  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.pbkdf2Sync(senha, Buffer.from(salt, 'hex'), 100000, 32, 'sha256').toString('hex');

  try {
    const emp = await pool.query(
      'INSERT INTO public.empresa (nome, cnpj) VALUES ($1, $2) RETURNING *',
      [empresaNome.trim(), cnpj.trim()]
    );
    const usr = await pool.query(
      `INSERT INTO public.usuario (empresa_id, nome, email, senha_hash, senha_salt, papel)
       VALUES ($1, $2, $3, $4, $5, 'ADMIN')
       RETURNING id, empresa_id, nome, email, papel`,
      [emp.rows[0].id, nome.trim(), email.trim().toLowerCase(), hash, salt]
    );
    return res.status(201).json({ usuario: usr.rows[0], empresa: emp.rows[0] });
  } catch (err) {
    return res.status(400).json({ error: err instanceof Error ? err.message : 'Erro ao cadastrar' });
  }
});

/** Autentica usuário no PostgreSQL comparando hash PBKDF2-SHA256. */
app.post('/api/auth/login', async (req, res) => {
  const { email, senha } = req.body;
  if (!email || !senha) {
    return res.status(400).json({ error: 'E-mail e senha são obrigatórios.' });
  }

  try {
    const { rows } = await pool.query(
      `SELECT u.*, e.nome AS empresa_nome, e.cnpj AS empresa_cnpj
       FROM public.usuario u
       JOIN public.empresa e ON e.id = u.empresa_id
       WHERE lower(u.email) = lower($1) LIMIT 1`,
      [email.trim()]
    );
    const user = rows[0];
    if (!user || !user.senha_hash || !user.senha_salt) {
      return res.status(401).json({ error: 'E-mail ou senha incorretos.' });
    }

    const actual = crypto.pbkdf2Sync(senha, Buffer.from(user.senha_salt, 'hex'), 100000, 32, 'sha256');
    const expected = Buffer.from(user.senha_hash, 'hex');
    if (actual.length !== expected.length || !crypto.timingSafeEqual(actual, expected)) {
      return res.status(401).json({ error: 'E-mail ou senha incorretos.' });
    }

    return res.json({
      usuario: {
        id: user.id,
        empresaId: user.empresa_id,
        nome: user.nome,
        email: user.email,
        papel: user.papel,
      },
      empresa: {
        id: user.empresa_id,
        nome: user.empresa_nome,
        cnpj: user.empresa_cnpj,
      },
    });
  } catch (err) {
    return res.status(500).json({ error: err instanceof Error ? err.message : 'Erro no login' });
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
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Servidor Finance rodando na porta ${PORT} (0.0.0.0)`);
  });
}

export { app };
