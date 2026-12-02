const express = require('express');
const cors = require('cors');
const pool = require('./db');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/teste-banco', async (req, res) => {
    try {
        const resultado = await pool.query('SELECT NOW() AS hora_servidor, current_database() AS banco');
        res.json({
            conectado: true,
            dados: resultado.rows[0],
        });
    } catch (erro) {
        console.error('Erro ao conectar no banco:', erro);
        res.status(500).json({
            conectado: false,
            erro: erro.message,
        });
    }
});

app.get('/categorias', async (req, res) => {
    try {
        const resultado = await pool.query(
            'SELECT id_categoria, nome FROM categoria ORDER BY nome ASC;'
        );
        res.json(resultado.rows);
    } catch (erro) {
        console.error('Erro ao buscar categorias:', erro);
        res.status(500).json({ erro: 'Erro interno ao buscar categorias', detalhe: erro.message });
    }
});

app.post('/categorias', async (req, res) => {
    try {
        const { nome } = req.body;

        if (!nome || !nome.trim()) {
            return res.status(400).json({ erro: 'Informe o nome da categoria.' });
        }

        const nomeLimpo = nome.trim();

        const resultado = await pool.query(
            `INSERT INTO categoria (nome)
             VALUES ($1)
             RETURNING id_categoria, nome;`,
            [nomeLimpo]
        );

        res.status(201).json(resultado.rows[0]);
    } catch (erro) {
        if (erro.code === '23505') {
            return res.status(409).json({ erro: 'Essa categoria já está cadastrada.' });
        }
        console.error('Erro ao cadastrar categoria:', erro);
        res.status(500).json({ erro: 'Erro interno ao cadastrar categoria', detalhe: erro.message });
    }
});

app.post('/eventos', async (req, res) => {
    try {
        const {
            id_categoria,
            id_usuario_admin,
            titulo,
            descricao,
            data_inicio,
            classificacao,
            acessibilidade
        } = req.body;

        if (!id_categoria || !id_usuario_admin || !titulo || !data_inicio) {
            return res.status(400).json({
                erro: 'Campos obrigatórios: id_categoria, id_usuario_admin, titulo e data_inicio'
            });
        }

        const sql = `
      INSERT INTO evento (
        id_categoria,
        id_usuario_admin,
        titulo,
        descricao,
        data_inicio,
        classificacao,
        acessibilidade
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *;
    `;

        const valores = [
            id_categoria,
            id_usuario_admin,
            titulo,
            descricao || '',
            data_inicio,
            classificacao || 'Livre',
            acessibilidade || ''
        ];

        const resultado = await pool.query(sql, valores);
        res.status(201).json(resultado.rows[0]);
    } catch (erro) {
        console.error('Erro ao cadastrar evento:', erro);
        res.status(500).json({ erro: 'Erro interno ao cadastrar evento', detalhe: erro.message });
    }
});

app.get('/eventos', async (req, res) => {
    try {
        const consulta = `
      SELECT
        e.id_evento,
        e.titulo,
        e.descricao,
        e.data_inicio,
        e.classificacao,
        e.acessibilidade,
        c.nome AS categoria
      FROM evento e
      LEFT JOIN categoria c ON c.id_categoria = e.id_categoria
      ORDER BY e.data_inicio ASC;
    `;
        const resultado = await pool.query(consulta);
        res.json(resultado.rows);
    } catch (erro) {
        console.error('Erro ao buscar eventos:', erro);
        res.status(500).json({ erro: 'Erro interno ao buscar eventos' });
    }
});

app.get('/eventos/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const sql = `
      SELECT
        e.id_evento,
        e.id_categoria,
        c.nome AS categoria,
        e.id_usuario_admin,
        e.titulo,
        e.descricao,
        e.data_inicio,
        e.classificacao,
        e.acessibilidade
      FROM evento e
      LEFT JOIN categoria c ON c.id_categoria = e.id_categoria
      WHERE e.id_evento = $1;
    `;

        const resultado = await pool.query(sql, [id]);

        if (resultado.rowCount === 0) {
            return res.status(404).json({ erro: 'Evento não encontrado' });
        }

        res.json(resultado.rows[0]);
    } catch (erro) {
        console.error('Erro ao buscar detalhe do evento:', erro);
        res.status(500).json({ erro: 'Erro interno ao buscar detalhe do evento', detalhe: erro.message });
    }
});

app.patch('/eventos/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const {
            id_categoria,
            id_usuario_admin,
            titulo,
            descricao,
            data_inicio,
            classificacao,
            acessibilidade
        } = req.body;

        const sql = `
      UPDATE evento
      SET
        id_categoria = COALESCE($1, id_categoria),
        id_usuario_admin = COALESCE($2, id_usuario_admin),
        titulo = COALESCE($3, titulo),
        descricao = COALESCE($4, descricao),
        data_inicio = COALESCE($5, data_inicio),
        classificacao = COALESCE($6, classificacao),
        acessibilidade = COALESCE($7, acessibilidade)
      WHERE id_evento = $8
      RETURNING *;
    `;

        const valores = [
            id_categoria ?? null,
            id_usuario_admin ?? null,
            titulo ?? null,
            descricao ?? null,
            data_inicio ?? null,
            classificacao ?? null,
            acessibilidade ?? null,
            id
        ];

        const resultado = await pool.query(sql, valores);

        if (resultado.rowCount === 0) {
            return res.status(404).json({ erro: 'Evento não encontrado' });
        }

        res.json({
            mensagem: 'Evento atualizado com sucesso',
            evento: resultado.rows[0]
        });
    } catch (erro) {
        console.error('Erro ao atualizar evento:', erro);
        res.status(500).json({ erro: 'Erro interno ao atualizar evento', detalhe: erro.message });
    }
});

app.delete('/eventos/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const resultado = await pool.query(
            'DELETE FROM evento WHERE id_evento = $1 RETURNING *;',
            [id]
        );

        if (resultado.rowCount === 0) {
            return res.status(404).json({ erro: 'Evento não encontrado' });
        }

        res.json({
            mensagem: 'Evento removido com sucesso',
            evento: resultado.rows[0]
        });
    } catch (erro) {
        console.error('Erro ao excluir evento:', erro);
        res.status(500).json({ erro: 'Erro interno ao excluir evento', detalhe: erro.message });
    }
});

app.get('/info-teatro', async (req, res) => {
    try {
        const resultado = await pool.query('SELECT * FROM info_teatro LIMIT 1');
        res.json(resultado.rows[0] || {});
    } catch (erro) {
        console.error('Erro ao buscar informações do teatro:', erro);
        res.status(500).json({ erro: 'Erro interno ao buscar informações do teatro' });
    }
});

app.post('/usuarios', async (req, res) => {
    try {
        const { nome, email, senha_hash, telefone, tipo_usuario } = req.body;

        if (!nome || !email || !senha_hash) {
            return res.status(400).json({
                erro: 'Campos obrigatórios: nome, email e senha_hash'
            });
        }

        const sql = `
      INSERT INTO usuario (nome, email, senha_hash, telefone, tipo_usuario)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING id_usuario, nome, email, telefone, tipo_usuario;
    `;

        const valores = [
            nome,
            email,
            senha_hash,
            telefone || null,
            tipo_usuario || 'USUARIO'
        ];

        const resultado = await pool.query(sql, valores);
        res.status(201).json(resultado.rows[0]);
    } catch (erro) {
        console.error('Erro ao cadastrar utilizador:', erro);
        res.status(500).json({ erro: 'Erro interno ao cadastrar utilizador', detalhe: erro.message });
    }
});

app.get('/usuarios', async (req, res) => {
    try {
        const resultado = await pool.query(
            'SELECT id_usuario, nome, email, telefone, tipo_usuario FROM usuario ORDER BY id_usuario;'
        );
        res.json(resultado.rows);
    } catch (erro) {
        console.error('Erro ao listar utilizadores:', erro);
        res.status(500).json({ erro: 'Erro interno ao listar utilizadores' });
    }
});

app.patch('/usuarios/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { nome, email, senha_hash, telefone, tipo_usuario } = req.body;

        const sql = `
      UPDATE usuario
      SET
        nome = COALESCE($1, nome),
        email = COALESCE($2, email),
        senha_hash = COALESCE($3, senha_hash),
        telefone = COALESCE($4, telefone),
        tipo_usuario = COALESCE($5, tipo_usuario)
      WHERE id_usuario = $6
      RETURNING id_usuario, nome, email, telefone, tipo_usuario;
    `;

        const valores = [
            nome ?? null,
            email ?? null,
            senha_hash ?? null,
            telefone ?? null,
            tipo_usuario ?? null,
            id
        ];

        const resultado = await pool.query(sql, valores);

        if (resultado.rowCount === 0) {
            return res.status(404).json({ erro: 'Utilizador não encontrado' });
        }

        res.json({
            mensagem: 'Utilizador atualizado com sucesso',
            usuario: resultado.rows[0]
        });
    } catch (erro) {
        console.error('Erro ao atualizar utilizador:', erro);
        res.status(500).json({ erro: 'Erro interno ao atualizar utilizador', detalhe: erro.message });
    }
});

app.delete('/usuarios/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const resultado = await pool.query(
            'DELETE FROM usuario WHERE id_usuario = $1 RETURNING id_usuario, nome, email, tipo_usuario;',
            [id]
        );

        if (resultado.rowCount === 0) {
            return res.status(404).json({ erro: 'Utilizador não encontrado' });
        }

        res.json({
            mensagem: 'Utilizador removido com sucesso',
            usuario: resultado.rows[0]
        });
    } catch (erro) {
        console.error('Erro ao excluir utilizador:', erro);
        res.status(500).json({ erro: 'Erro interno ao excluir utilizador', detalhe: erro.message });
    }
});

app.post('/cadastro', async (req, res) => {
    try {
        const { nome, email, senha, telefone } = req.body;

        if (!nome || !email || !senha) {
            return res.status(400).json({
                erro: 'Campos obrigatórios: nome, email e senha'
            });
        }

        const emailLimpo = email.trim().toLowerCase();
        const tipoUsuarioPadrao = 'USUARIO'; // Nunca vem do req.body em cadastro público

        const existe = await pool.query(
            'SELECT id_usuario FROM usuario WHERE email = $1',
            [emailLimpo]
        );

        if (existe.rows.length > 0) {
            return res.status(409).json({
                erro: 'Este e-mail já está cadastrado.'
            });
        }

        const resultado = await pool.query(
            `INSERT INTO usuario (nome, email, senha_hash, telefone, tipo_usuario)
             VALUES ($1, $2, $3, $4, $5)
             RETURNING id_usuario, nome, email, telefone, tipo_usuario;`,
            [
                nome.trim(),
                emailLimpo,
                senha,
                telefone || null,
                tipoUsuarioPadrao
            ]
        );

        res.status(201).json({
            mensagem: 'Cadastro realizado com sucesso!',
            usuario: resultado.rows[0]
        });
    } catch (erro) {
        console.error('Erro ao cadastrar:', erro);
        res.status(500).json({ erro: 'Erro interno ao cadastrar', detalhe: erro.message });
    }
});

app.post('/login', async (req, res) => {
    try {
        const { email, senha } = req.body;

        if (!email || !senha) {
            return res.status(400).json({
                erro: 'Informe e-mail e senha.'
            });
        }

        const emailLimpo = email.trim().toLowerCase();

        const resultado = await pool.query(
            `SELECT id_usuario, nome, email, telefone, tipo_usuario
             FROM usuario
             WHERE email = $1 AND senha_hash = $2`,
            [emailLimpo, senha]
        );

        if (resultado.rowCount === 0) {
            return res.status(401).json({
                erro: 'E-mail ou senha inválidos.'
            });
        }

        res.json({
            mensagem: 'Login realizado com sucesso!',
            usuario: resultado.rows[0]
        });
    } catch (erro) {
        console.error('Erro ao fazer login:', erro);
        res.status(500).json({ erro: 'Erro interno ao fazer login', detalhe: erro.message });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Servidor rodando em http://localhost:${PORT}`);
});