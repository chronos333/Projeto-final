// Servidor Express conectado ao PostgreSQL para uso simultâneo por múltiplos usuários
import express from 'express';
import cors from 'cors';
import crypto from 'crypto';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';
import { pool, checkDatabaseHealth, ensureDatabaseSetup, formatPgError } from './db.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = Number(process.env.PORT || 3000);

app.use(cors());
app.use(express.json({ limit: '5mb' }));

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Resolve IDs legados (ex: emp_001) para o UUID real no PostgreSQL. */
async function resolveEmpresaUuid(empresaId) {
  if (!empresaId) return null;
  if (UUID_RE.test(empresaId)) return empresaId;
  if (empresaId === 'emp_001') {
    const { rows } = await pool.query(
      "SELECT id FROM public.empresa WHERE cnpj = '00.000.000/0001-00' LIMIT 1"
    );
    return rows[0]?.id || null;
  }
  return null;
}

/** Resolve IDs legados de usuário (ex: usr_demo_001) para UUID real. */
async function resolveUserUuid(userId) {
  if (!userId) return null;
  if (UUID_RE.test(userId)) return userId;
  if (userId === 'usr_demo_001' || userId === 'usr_001') {
    const { rows } = await pool.query(
      "SELECT id FROM public.usuario WHERE lower(email) = 'filipe@gmail.com' LIMIT 1"
    );
    return rows[0]?.id || null;
  }
  return null;
}

/** Gera salt e hash PBKDF2-SHA256 compatível com o frontend. */
function hashPassword(senha) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.pbkdf2Sync(senha, Buffer.from(salt, 'hex'), 100000, 32, 'sha256').toString('hex');
  return { salt, hash };
}

/** Verifica saúde da API e conexão com o PostgreSQL. */
app.get('/api/health', async (_req, res) => {
  try {
    await ensureDatabaseSetup();
    const dbOk = await checkDatabaseHealth();
    res.json({ status: 'ok', database: dbOk ? 'connected' : 'error' });
  } catch (err) {
    res.status(500).json({ status: 'error', message: formatPgError(err) });
  }
});

/** Cadastra empresa + usuário ADMIN no PostgreSQL. */
app.post('/api/auth/register', async (req, res) => {
  const { nome, email, senha, empresaNome, cnpj, regimeTributario } = req.body;
  if (!nome || !email || !senha || !empresaNome || !cnpj) {
    return res.status(400).json({ error: 'Preencha todos os campos obrigatórios.' });
  }

  const emailNorm = email.trim().toLowerCase();
  const cnpjNorm = cnpj.trim();
  const { salt, hash } = hashPassword(senha);

  try {
    const dupEmail = await pool.query('SELECT id FROM public.usuario WHERE lower(email) = $1', [emailNorm]);
    if (dupEmail.rows.length > 0) {
      return res.status(409).json({ error: 'Já existe uma conta cadastrada com este e-mail.' });
    }

    const dupCnpj = await pool.query('SELECT id FROM public.empresa WHERE cnpj = $1', [cnpjNorm]);
    if (dupCnpj.rows.length > 0) {
      return res.status(409).json({ error: 'Já existe uma empresa cadastrada com este CNPJ.' });
    }

    const emp = await pool.query(
      `INSERT INTO public.empresa (nome, cnpj, regime_tributario)
       VALUES ($1, $2, $3) RETURNING *`,
      [empresaNome.trim(), cnpjNorm, regimeTributario || 'SIMPLES_NACIONAL']
    );
    const usr = await pool.query(
      `INSERT INTO public.usuario (empresa_id, nome, email, senha_hash, senha_salt, papel)
       VALUES ($1, $2, $3, $4, $5, 'ADMIN')
       RETURNING id, empresa_id, nome, email, papel`,
      [emp.rows[0].id, nome.trim(), emailNorm, hash, salt]
    );
    return res.status(201).json({ usuario: usr.rows[0], empresa: emp.rows[0] });
  } catch (err) {
    return res.status(500).json({ error: formatPgError(err) });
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
      `SELECT u.*, e.nome AS empresa_nome, e.cnpj AS empresa_cnpj, e.regime_tributario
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
        regimeTributario: user.regime_tributario || 'SIMPLES_NACIONAL',
      },
    });
  } catch (err) {
    return res.status(500).json({ error: formatPgError(err) });
  }
});

/** Lista funcionários de uma empresa no PostgreSQL. */
app.get('/api/users', async (req, res) => {
  try {
    const empresaId = await resolveEmpresaUuid(String(req.query.empresaId || ''));
    if (!empresaId) return res.json([]);
    const { rows } = await pool.query(
      `SELECT id, empresa_id AS "empresaId", nome, email, papel
       FROM public.usuario WHERE empresa_id = $1 ORDER BY criado_em ASC`,
      [empresaId]
    );
    return res.json(rows);
  } catch (err) {
    return res.status(500).json({ error: formatPgError(err) });
  }
});

/** Cria funcionário vinculado à empresa no PostgreSQL. */
app.post('/api/users', async (req, res) => {
  const { empresaId: rawEmpresaId, nome, email, senha, papel } = req.body;
  if (!rawEmpresaId || !nome || !email || !senha || !papel) {
    return res.status(400).json({ error: 'Campos obrigatórios ausentes.' });
  }

  const emailNorm = email.trim().toLowerCase();
  const { salt, hash } = hashPassword(senha);

  try {
    const empresaId = await resolveEmpresaUuid(rawEmpresaId);
    if (!empresaId) {
      return res.status(400).json({ error: 'Sessão local antiga detectada. Saia da conta e entre novamente.' });
    }

    const dup = await pool.query('SELECT id FROM public.usuario WHERE lower(email) = $1', [emailNorm]);
    if (dup.rows.length > 0) {
      return res.status(409).json({ error: 'Já existe um usuário com este e-mail.' });
    }

    const { rows } = await pool.query(
      `INSERT INTO public.usuario (empresa_id, nome, email, senha_hash, senha_salt, papel)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, empresa_id AS "empresaId", nome, email, papel`,
      [empresaId, nome.trim(), emailNorm, hash, salt, papel]
    );
    return res.status(201).json(rows[0]);
  } catch (err) {
    return res.status(500).json({ error: formatPgError(err) });
  }
});

/** Atualiza dados ou senha de um usuário da empresa no PostgreSQL. */
app.put('/api/users/:id', async (req, res) => {
  const id = await resolveUserUuid(req.params.id);
  if (!id) return res.status(404).json({ error: 'Usuário não encontrado.' });
  const { nome, email, papel, senha } = req.body;

  try {
    const current = await pool.query('SELECT * FROM public.usuario WHERE id = $1', [id]);
    if (current.rows.length === 0) return res.status(404).json({ error: 'Usuário não encontrado.' });

    const prev = current.rows[0];
    let senhaHash = prev.senha_hash;
    let senhaSalt = prev.senha_salt;
    if (senha) {
      const creds = hashPassword(senha);
      senhaHash = creds.hash;
      senhaSalt = creds.salt;
    }

    const { rows } = await pool.query(
      `UPDATE public.usuario
       SET nome = $1, email = $2, papel = $3, senha_hash = $4, senha_salt = $5
       WHERE id = $6
       RETURNING id, empresa_id AS "empresaId", nome, email, papel`,
      [nome?.trim() || prev.nome, email?.trim().toLowerCase() || prev.email, papel || prev.papel, senhaHash, senhaSalt, id]
    );
    return res.json(rows[0]);
  } catch (err) {
    return res.status(500).json({ error: formatPgError(err) });
  }
});

/** Remove usuário do PostgreSQL. */
app.delete('/api/users/:id', async (req, res) => {
  try {
    const id = await resolveUserUuid(req.params.id);
    if (!id) return res.status(204).end();
    await pool.query('DELETE FROM public.usuario WHERE id = $1', [id]);
    return res.status(204).end();
  } catch (err) {
    return res.status(500).json({ error: formatPgError(err) });
  }
});

/** Lê o estado financeiro compartilhado da empresa no PostgreSQL. */
app.get('/api/state/:empresaId', async (req, res) => {
  try {
    const empresaId = await resolveEmpresaUuid(req.params.empresaId);
    if (!empresaId) return res.json({ estado: null });
    const { rows } = await pool.query(
      'SELECT estado, atualizado_em FROM public.empresa_estado WHERE empresa_id = $1',
      [empresaId]
    );
    return res.json(rows[0] || { estado: null });
  } catch (err) {
    return res.status(500).json({ error: formatPgError(err) });
  }
});

/** Salva o estado financeiro compartilhado da empresa no PostgreSQL. */
app.put('/api/state/:empresaId', async (req, res) => {
  const { estado } = req.body;
  if (!estado || typeof estado !== 'object') {
    return res.status(400).json({ error: 'Estado inválido.' });
  }

  try {
    const empresaId = await resolveEmpresaUuid(req.params.empresaId);
    if (!empresaId) return res.json({ ok: false });
    await pool.query(
      `INSERT INTO public.empresa_estado (empresa_id, estado, atualizado_em)
       VALUES ($1, $2::jsonb, now())
       ON CONFLICT (empresa_id)
       DO UPDATE SET estado = EXCLUDED.estado, atualizado_em = now()`,
      [empresaId, JSON.stringify(estado)]
    );
    return res.json({ ok: true });
  } catch (err) {
    return res.status(500).json({ error: formatPgError(err) });
  }
});

/** Lista solicitações de acesso a dados sensíveis da empresa no PostgreSQL. */
app.get('/api/acesso-sensivel', async (req, res) => {
  try {
    const empresaId = await resolveEmpresaUuid(String(req.query.empresaId || ''));
    if (!empresaId) return res.json([]);
    const { rows } = await pool.query(
      `SELECT s.usuario_id AS "userId", u.nome, u.email, u.papel, s.status,
              s.solicitado_em AS "solicitadoEm", s.decidido_em AS "decididoEm",
              s.decidido_por AS "decididoPor"
       FROM public.solicitacao_acesso_sensivel s
       JOIN public.usuario u ON u.id = s.usuario_id
       WHERE s.empresa_id = $1
       ORDER BY s.solicitado_em DESC`,
      [empresaId]
    );
    return res.json(rows);
  } catch (err) {
    return res.status(500).json({ error: formatPgError(err) });
  }
});

/** Registra ou reabre solicitação de acesso a dados sensíveis no PostgreSQL. */
app.post('/api/acesso-sensivel/solicitar', async (req, res) => {
  const { empresaId: rawEmpresaId, userId: rawUserId } = req.body;
  if (!rawEmpresaId || !rawUserId) return res.status(400).json({ error: 'empresaId e userId são obrigatórios' });

  try {
    const empresaId = await resolveEmpresaUuid(rawEmpresaId);
    const userId = await resolveUserUuid(rawUserId);
    if (!empresaId || !userId) return res.status(400).json({ error: 'Identificador inválido. Entre novamente na conta.' });

    const existing = await pool.query(
      'SELECT id FROM public.solicitacao_acesso_sensivel WHERE empresa_id = $1 AND usuario_id = $2 LIMIT 1',
      [empresaId, userId]
    );
    if (existing.rows.length > 0) {
      await pool.query(
        `UPDATE public.solicitacao_acesso_sensivel
         SET status = 'PENDENTE', solicitado_em = now(), decidido_em = null, decidido_por = null
         WHERE id = $1`,
        [existing.rows[0].id]
      );
    } else {
      await pool.query(
        `INSERT INTO public.solicitacao_acesso_sensivel (empresa_id, usuario_id, status)
         VALUES ($1, $2, 'PENDENTE')`,
        [empresaId, userId]
      );
    }
    return res.status(201).json({ ok: true });
  } catch (err) {
    return res.status(500).json({ error: formatPgError(err) });
  }
});

/** Aprova ou nega solicitação de acesso a dados sensíveis no PostgreSQL. */
app.post('/api/acesso-sensivel/decidir', async (req, res) => {
  const { empresaId: rawEmpresaId, userId: rawUserId, approved, decididoPor: rawDecididoPor } = req.body;
  if (!rawEmpresaId || !rawUserId || typeof approved !== 'boolean') {
    return res.status(400).json({ error: 'Parâmetros inválidos.' });
  }

  const novoStatus = approved ? 'APROVADO' : 'NEGADO';
  try {
    const empresaId = await resolveEmpresaUuid(rawEmpresaId);
    const userId = await resolveUserUuid(rawUserId);
    const decididoPor = await resolveUserUuid(rawDecididoPor);
    if (!empresaId || !userId) return res.status(400).json({ error: 'Identificador inválido.' });

    const existing = await pool.query(
      'SELECT id FROM public.solicitacao_acesso_sensivel WHERE empresa_id = $1 AND usuario_id = $2 LIMIT 1',
      [empresaId, userId]
    );
    if (existing.rows.length > 0) {
      await pool.query(
        `UPDATE public.solicitacao_acesso_sensivel
         SET status = $1, decidido_em = now(), decidido_por = $2
         WHERE id = $3`,
        [novoStatus, decididoPor || null, existing.rows[0].id]
      );
    } else {
      await pool.query(
        `INSERT INTO public.solicitacao_acesso_sensivel
         (empresa_id, usuario_id, status, decidido_em, decidido_por)
         VALUES ($1, $2, $3, now(), $4)`,
        [empresaId, userId, novoStatus, decididoPor || null]
      );
    }
    return res.json({ ok: true, status: novoStatus });
  } catch (err) {
    return res.status(500).json({ error: formatPgError(err) });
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
    return res.status(500).json({ error: formatPgError(err) });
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
    return res.status(500).json({ error: formatPgError(err) });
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
    return res.status(500).json({ error: formatPgError(err) });
  }
});

/** Serve o frontend compilado (dist/) quando em produção. */
const distPath = path.resolve(__dirname, '..', 'dist');
app.use(express.static(distPath));
app.use((req, res, next) => {
  if (req.method !== 'GET' || req.path.startsWith('/api')) return next();
  const indexFile = path.join(distPath, 'index.html');
  if (fs.existsSync(indexFile)) {
    return res.sendFile(indexFile);
  }
  return res.status(404).send('Build do frontend não encontrado. Execute npm run build.');
});

if (process.env.NODE_ENV !== 'test') {
  ensureDatabaseSetup()
    .then(() => console.log('PostgreSQL sincronizado com sucesso.'))
    .catch((err) => console.error('Aviso ao inicializar PostgreSQL:', formatPgError(err)));

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Servidor Finance rodando na porta ${PORT} (0.0.0.0)`);
    const nets = os.networkInterfaces();
    for (const ifaces of Object.values(nets)) {
      for (const info of ifaces || []) {
        if (info.family === 'IPv4' && !info.internal) {
          console.log(`Acesse na rede pelo seu IP: http://${info.address}:${PORT}`);
        }
      }
    }
  });
}

export { app };
