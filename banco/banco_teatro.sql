
CREATE TABLE usuario (
  id_usuario BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nome VARCHAR(150) NOT NULL,
  email VARCHAR(180) NOT NULL UNIQUE,
  senha_hash TEXT NOT NULL,
  telefone VARCHAR(30),
  tipo_usuario VARCHAR(30) NOT NULL DEFAULT 'USUARIO',
  ativo BOOLEAN NOT NULL DEFAULT TRUE,
  criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE estudante (
  id_usuario BIGINT PRIMARY KEY REFERENCES usuario(id_usuario) ON DELETE CASCADE,
  matricula VARCHAR(60) NOT NULL,
  instituicao VARCHAR(150) NOT NULL,
  comprovante TEXT,
  status_validacao VARCHAR(30) NOT NULL DEFAULT 'PENDENTE',
  atualizado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE info_teatro (
  id_informacao BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  id_usuario_admin BIGINT REFERENCES usuario(id_usuario),
  nome VARCHAR(150) NOT NULL,
  endereco TEXT NOT NULL,
  horario_atendimento TEXT,
  telefone VARCHAR(30),
  email VARCHAR(180),
  descricao TEXT
);

CREATE TABLE categoria (
  id_categoria BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nome VARCHAR(100) NOT NULL UNIQUE,
  descricao TEXT
);

CREATE TABLE evento (
  id_evento BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  id_categoria BIGINT NOT NULL REFERENCES categoria(id_categoria),
  id_usuario_admin BIGINT NOT NULL REFERENCES usuario(id_usuario),
  titulo VARCHAR(180) NOT NULL,
  descricao TEXT,
  data_inicio TIMESTAMPTZ NOT NULL,
  data_fim TIMESTAMPTZ,
  classificacao VARCHAR(50),
  acessibilidade TEXT
);

CREATE TABLE sessao (
  id_sessao BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  id_evento BIGINT NOT NULL REFERENCES evento(id_evento) ON DELETE CASCADE,
  data_hora TIMESTAMPTZ NOT NULL,
  local VARCHAR(150) NOT NULL,
  capacidade INTEGER NOT NULL CHECK (capacidade > 0)
);

CREATE TABLE comunicado (
  id_comunicado BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  id_usuario_admin BIGINT NOT NULL REFERENCES usuario(id_usuario),
  titulo VARCHAR(180) NOT NULL,
  conteudo TEXT NOT NULL,
  data_publicacao TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  publicado BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE mensagem_contato (
  id_mensagem BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  id_usuario BIGINT REFERENCES usuario(id_usuario) ON DELETE SET NULL,
  nome VARCHAR(150) NOT NULL,
  email VARCHAR(180) NOT NULL,
  assunto VARCHAR(180) NOT NULL,
  mensagem TEXT NOT NULL,
  data_envio TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  status VARCHAR(30) NOT NULL DEFAULT 'ABERTA'
);

CREATE TABLE reserva (
  id_reserva BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  id_usuario BIGINT NOT NULL REFERENCES usuario(id_usuario),
  codigo VARCHAR(60) NOT NULL UNIQUE,
  data_reserva TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  status VARCHAR(30) NOT NULL DEFAULT 'ABERTA'
);

CREATE TABLE item_reserva (
  id_item_reserva BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  id_reserva BIGINT NOT NULL REFERENCES reserva(id_reserva) ON DELETE CASCADE,
  id_sessao BIGINT NOT NULL REFERENCES sessao(id_sessao),
  quantidade INTEGER NOT NULL CHECK (quantidade > 0),
  valor_unitario NUMERIC(10, 2) NOT NULL CHECK (valor_unitario >= 0)
);

CREATE TABLE compra (
  id_compra BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  id_reserva BIGINT NOT NULL UNIQUE REFERENCES reserva(id_reserva),
  data_compra TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  valor_total NUMERIC(10, 2) NOT NULL CHECK (valor_total >= 0),
  status VARCHAR(30) NOT NULL DEFAULT 'PENDENTE'
);

CREATE TABLE ingresso (
  id_ingresso BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  id_sessao BIGINT NOT NULL REFERENCES sessao(id_sessao),
  id_compra BIGINT NOT NULL REFERENCES compra(id_compra),
  codigo VARCHAR(80) NOT NULL UNIQUE,
  tipo VARCHAR(30) NOT NULL,
  valor NUMERIC(10, 2) NOT NULL CHECK (valor >= 0),
  status VARCHAR(30) NOT NULL DEFAULT 'VALIDO'
);

CREATE TABLE solicitacao_meia (
  id_solicitacao BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  id_usuario BIGINT NOT NULL REFERENCES usuario(id_usuario),
  id_evento BIGINT NOT NULL REFERENCES evento(id_evento),
  comprovante TEXT NOT NULL,
  data_solicitacao TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  status VARCHAR(30) NOT NULL DEFAULT 'PENDENTE',
  observacao TEXT
);

WITH nova_categoria AS (
  INSERT INTO categoria (nome, descricao)
  VALUES ('Teatro', 'Peças teatrais e espetáculos cênicos')
  RETURNING id_categoria
),
novo_admin AS (
  INSERT INTO usuario (nome, email, senha_hash, telefone, tipo_usuario)
  VALUES ('Admin Teatro', 'admin@teatromococa.sp.gov.br', 'hash_teste', '(19) 3656-0000', 'ADMIN')
  RETURNING id_usuario
)
INSERT INTO evento (
  id_categoria,
  id_usuario_admin,
  titulo,
  descricao,
  data_inicio,
  classificacao,
  acessibilidade
)
SELECT
  nova_categoria.id_categoria,
  novo_admin.id_usuario,
  'Mostra Cultural de Mococa',
  'Apresentação artística aberta ao público no palco principal.',
  '2026-12-15 20:00:00-03',
  'Livre',
  'Acesso para cadeirantes e intérprete de Libras'
FROM nova_categoria, novo_admin
RETURNING id_evento, titulo, id_categoria, id_usuario_admin;

SELECT * FROM info_teatro;

INSERT INTO info_teatro (nome, endereco, telefone, horario_atendimento, descricao)
VALUES (
  'Teatro Municipal de Mococa',
  'Praça Marechal Deodoro, 82',
  '(19) 3665-8044',
  'Segunda a sexta, 9h às 17h',
  'Informação, cultura e acesso à programação cultural — Prefeitura Municipal de Mococa - SP'
)
RETURNING *;

SELECT id_categoria, nome FROM categoria ORDER BY id_categoria;

SELECT id_evento, titulo, id_categoria FROM evento ORDER BYid_evento;

UPDATE usuario
SET tipo_usuario = 'admin'
WHERE email = 'admin@teatromococa.sp.gov.br';

SELECT id_usuario, nome, email, tipo_usuario
FROM usuario
WHERE email = 'admin@teatromococa.sp.gov.br';

SELECT id_usuario, nome, email, senha_hash, tipo_usuario
FROM usuario
ORDER BY id_usuario;

UPDATE usuario
SET email = 'admin@teatromococa.sp.gov.br',
    senha_hash = 'Admin@2026',
    tipo_usuario = 'admin'
WHERE id_usuario = 3;

select * from id_categoria;

INSERT INTO categoria (nome)
VALUES ('Dança')
RETURNING id_categoria, nome;

SELECT id_categoria, nome FROM categoria ORDER BY id_categoria;

INSERT INTO categoria (nome)
VALUES
  ('Música'),
  ('Infantil')
RETURNING id_categoria, nome;