USUARIOS
-------------------------
id (PK)
nome
usuario
senha
situacao

CLIENTES
-------------------------
id (PK)
nome
cpf_cnpj
telefone
email
endereco

PRODUTOS
-------------------------
id (PK)
codigo
nome
descricao
valor
quantidade_estoque
estoque_minimo

VENDAS
-------------------------
id (PK)
cliente_id (FK)
usuario_id (FK)
data_venda
valor_total
status

ITENS_VENDA
-------------------------
id (PK)
venda_id (FK)
produto_id (FK)
quantidade
valor_unitario
subtotal

RECEBIMENTOS
-------------------------
id (PK)
venda_id (FK)
valor
forma_pagamento
situacao
data_recebimento


RELACIONAMENTOS

CLIENTES 1 ---- N VENDAS

USUARIOS 1 ---- N VENDAS

VENDAS 1 ---- N ITENS_VENDA

PRODUTOS 1 ---- N ITENS_VENDA

VENDAS 1 ---- 1 RECEBIMENTOS

*Modelo Relacional


**Usuarios
| Campo    | Tipo    |
| -------- | ------- |
| id       | INTEGER |
| nome     | TEXT    |
| usuario  | TEXT    |
| senha    | TEXT    |
| situacao | TEXT    |

**Clientes
| Campo    | Tipo    |
| -------- | ------- |
| id       | INTEGER |
| nome     | TEXT    |
| cpf_cnpj | TEXT    |
| telefone | TEXT    |
| email    | TEXT    |
| endereco | TEXT    |
| situacao | TEXT    |

**Produtos
| Campo              | Tipo    |
| ------------------ | ------- |
| id                 | INTEGER |
| codigo             | TEXT    |
| nome               | TEXT    |
| descricao          | TEXT    |
| valor              | REAL    |
| quantidade_estoque | INTEGER |
| estoque_minimo     | INTEGER |
| situacao | TEXT    |

**Vendas
| Campo       | Tipo    |
| ----------- | ------- |
| id          | INTEGER |
| cliente_id  | INTEGER |
| usuario_id  | INTEGER |
| data_venda  | TEXT    |
| valor_total | REAL    |
| status      | TEXT    |


**ItensVenda
| Campo          | Tipo    |
| -------------- | ------- |
| id             | INTEGER |
| venda_id       | INTEGER |
| produto_id     | INTEGER |
| quantidade     | INTEGER |
| valor_unitario | REAL    |
| subtotal       | REAL    |


**Recebimentos
| Campo            | Tipo    |
| ---------------- | ------- |
| id               | INTEGER |
| venda_id         | INTEGER |
| valor            | REAL    |
| forma_pagamento  | TEXT    |
| situacao         | TEXT    |
| data_recebimento | TEXT    |

*DDL SQLite

**Tabela Usuarios

CREATE TABLE usuarios (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    usuario TEXT NOT NULL UNIQUE,
    senha TEXT NOT NULL,
    situacao TEXT NOT NULL DEFAULT 'ATIVO'
);

**Tabela Clientes

CREATE TABLE clientes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    cpf_cnpj TEXT,
    telefone TEXT NOT NULL,
    email TEXT,
    endereco TEXT,
    situacao TEXT NOT NULL DEFAULT 'ATIVO'
);

**Tabela Produtos
CREATE TABLE produtos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    codigo TEXT,
    nome TEXT NOT NULL,
    descricao TEXT,
    valor REAL NOT NULL,
    situacao TEXT NOT NULL DEFAULT 'ATIVO'
    quantidade_estoque INTEGER NOT NULL DEFAULT 0,
    estoque_minimo INTEGER NOT NULL DEFAULT 0
);

**Tabela Vendas
CREATE TABLE vendas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    cliente_id INTEGER NOT NULL,
    usuario_id INTEGER NOT NULL,
    data_venda TEXT NOT NULL,
    valor_total REAL NOT NULL DEFAULT 0,
    status TEXT NOT NULL,

    FOREIGN KEY (cliente_id)
        REFERENCES clientes(id),

    FOREIGN KEY (usuario_id)
        REFERENCES usuarios(id)
);

***Valores possíveis para Status
ABERTA
CONCLUIDA
CANCELADA

**Tabela ItensVenda

CREATE TABLE itens_venda (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    venda_id INTEGER NOT NULL,
    produto_id INTEGER NOT NULL,
    quantidade INTEGER NOT NULL,
    valor_unitario REAL NOT NULL,
    subtotal REAL NOT NULL,

    FOREIGN KEY (venda_id)
        REFERENCES vendas(id),

    FOREIGN KEY (produto_id)
        REFERENCES produtos(id)
);


**Tabela Recebimentos
CREATE TABLE recebimentos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    venda_id INTEGER NOT NULL UNIQUE,
    valor REAL NOT NULL,
    forma_pagamento TEXT,
    situacao TEXT NOT NULL DEFAULT 'PENDENTE',
    data_recebimento TEXT,

    FOREIGN KEY (venda_id)
        REFERENCES vendas(id)
);

***Situaçao
PENDENTE
RECEBIDO
CANCELADO

***Formas de Pagamento
PIX
CREDITO
DEBITO

**Índices Recomendados
Melhoram a velocidade das consultas e relatórios.
CREATE INDEX idx_vendas_cliente
ON vendas(cliente_id);

CREATE INDEX idx_vendas_status
ON vendas(status);

CREATE INDEX idx_recebimentos_situacao
ON recebimentos(situacao);

CREATE INDEX idx_produtos_nome
ON produtos(nome);

CREATE INDEX idx_clientes_nome
ON clientes(nome);

*Consultas para os Relatórios

**Produtos Faltantes
SELECT *
FROM produtos
WHERE quantidade_estoque < estoque_minimo;

**Produtos Próximos do Fim
SELECT *
FROM produtos
WHERE quantidade_estoque <= estoque_minimo + 5;

**Total de Vendas do Mês
SELECT
COUNT(*) AS quantidade_vendas,
SUM(valor_total) AS valor_total
FROM vendas
WHERE status = 'CONCLUIDA'
AND strftime('%m', data_venda) = '06'
AND strftime('%Y', data_venda) = '2026';


**Valores Pendentes
SELECT
SUM(valor) AS total_pendente
FROM recebimentos
WHERE situacao = 'PENDENTE';


**Contas a Receber
SELECT
c.nome,
r.valor,
r.situacao
FROM recebimentos r
INNER JOIN vendas v
    ON v.id = r.venda_id
INNER JOIN clientes c
    ON c.id = v.cliente_id;

