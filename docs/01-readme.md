# Sistema de Controle de Vendas e Recebimentos

## 1. Objetivo do Projeto

Desenvolver uma aplicação mobile utilizando **Ionic + Angular** para controle de usuários, clientes, produtos, vendas, recebimentos e relatórios.

O sistema deverá permitir o gerenciamento completo das operações comerciais, desde o cadastro de produtos até o controle financeiro dos recebimentos, oferecendo uma interface simples, intuitiva e adequada para dispositivos móveis.

---

# 2. Tecnologias Utilizadas

## Frontend

* Ionic
* Angular
* TypeScript
* HTML
* SCSS

## Formulários

Todos os formulários da aplicação deverão utilizar:

* ngModel
* Two-Way Data Binding

## Banco de Dados

* SQLite

---

# 3. Regras Gerais

* O acesso ao sistema será realizado através de login e senha.
* Todos os dados serão armazenados localmente em banco SQLite.
* O sistema deverá funcionar sem necessidade de conexão com internet.
* Todas as telas deverão possuir navegação intuitiva.
* Todos os módulos deverão possuir operações de:

  * Cadastro
  * Consulta
  * Edição
  * Exclusão
* Os formulários deverão possuir validações obrigatórias.
* O layout deverá ser adaptado para dispositivos móveis.

---

# 4. Inicialização do Sistema

## Objetivo

Garantir que o sistema possa ser acessado na primeira execução da aplicação.

## Regra de Negócio

Ao iniciar o aplicativo pela primeira vez, o sistema deverá verificar a existência de registros na tabela de usuários.

Caso não exista nenhum usuário cadastrado, o sistema deverá criar automaticamente um usuário administrador padrão.

### Usuário Padrão

Usuário: admin

Senha: admin

Situação: ATIVO

## Observações

* Essa verificação deverá ocorrer apenas na inicialização da aplicação.
* O usuário administrador poderá ser alterado ou inativado posteriormente.
* A criação do usuário padrão não deverá ocorrer caso já existam usuários cadastrados.


---

# 5. Controle de Acesso

## Tela de Login

### Campos

| Campo   | Obrigatório |
| ------- | ----------- |
| Usuário | Sim         |
| Senha   | Sim         |

### Regras

* Usuário obrigatório.
* Senha obrigatória.
* Permitir acesso apenas quando os dados forem válidos.

---

# 6. Cadastro de Usuários

## Objetivo

Permitir o gerenciamento dos usuários que terão acesso ao sistema.

### Campos

| Campo    |
| -------- |
| ID       |
| Nome     |
| Usuário  |
| Senha    |
| Situação |

### Situação

* Ativo
* Inativo

### Funcionalidades

* Cadastrar usuário
* Consultar usuário
* Editar usuário
* Excluir usuário

---

# 7. Cadastro de Clientes

## Objetivo

Permitir o gerenciamento dos clientes.

### Campos

| Campo    |
| -------- |
| ID       |
| Nome     |
| CPF/CNPJ |
| Telefone |
| E-mail   |
| Endereço |

### Funcionalidades

* Cadastrar cliente
* Consultar cliente
* Editar cliente
* Excluir cliente

---

# 8. Cadastro de Produtos

## Objetivo

Permitir o gerenciamento dos produtos comercializados.

### Campos

| Campo                 |
| --------------------- |
| ID                    |
| Código                |
| Nome                  |
| Descrição             |
| Valor                 |
| Quantidade em Estoque |
| Estoque Mínimo        |

### Funcionalidades

* Cadastrar produto
* Consultar produto
* Editar produto
* Excluir produto

---

# 9. Controle de Vendas

## Objetivo

Permitir a criação e gerenciamento de vendas.

---

## Cabeçalho da Venda

### Campos

| Campo         |
| ------------- |
| ID            |
| Cliente       |
| Data da Venda |
| Valor Total   |
| Status        |

### Status

* Aberta
* Concluída
* Cancelada

---

## Itens da Venda

Uma venda poderá possuir um ou mais produtos.

### Campos

| Campo          |
| -------------- |
| Produto        |
| Quantidade     |
| Valor Unitário |
| Subtotal       |

### Funcionalidades

* Adicionar produto
* Remover produto
* Alterar quantidade
* Recalcular valores

---

## Regras de Negócio

### Cálculo dos Valores

Subtotal:

Quantidade × Valor Unitário

Valor Total:

Soma de todos os subtotais dos itens da venda.

### Controle de Estoque

Ao concluir a venda:

* Reduzir automaticamente o estoque dos produtos vendidos.
* Validar se existe quantidade disponível em estoque.

---

# 10. Controle de Recebimentos

## Objetivo

Controlar os pagamentos das vendas realizadas.

Ao finalizar uma venda, deverá ser criado automaticamente um registro pendente para recebimento.

---

## Campos

| Campo              |
| ------------------ |
| ID                 |
| Venda              |
| Cliente            |
| Valor              |
| Data               |
| Forma de Pagamento |
| Situação           |

### Formas de Pagamento

* PIX
* Crédito
* Débito

### Situação

* Pendente
* Recebido

---

## Funcionalidades

* Marcar como recebido
* Alterar forma de pagamento
* Consultar recebimentos
* Editar recebimento
* Excluir recebimento

---

# 11. Relatórios

## Relatório de Contas a Receber

Exibir:

* Cliente
* Venda
* Valor
* Data
* Situação

Filtros:

* Pendentes
* Recebidos

---

## Relatório de Vendas Não Concluídas

Exibir:

* Vendas abertas
* Vendas canceladas

---

## Relatório de Vendas do Mês

Exibir:

* Quantidade total de vendas
* Valor total vendido

Filtros:

* Mês
* Ano

---

## Relatório de Valores Pendentes

Exibir:

* Total recebido
* Total pendente
* Saldo em aberto

---

## Relatório de Produtos Faltantes

Exibir produtos com estoque abaixo do mínimo.

Campos:

* Produto
* Estoque Atual
* Estoque Mínimo
* Quantidade Necessária para Reposição

---

## Relatório de Produtos Próximos do Fim

Exibir produtos com estoque próximo do limite mínimo.

Campos:

* Produto
* Estoque Atual
* Estoque Mínimo

---

# 12. Estrutura das Tabelas

## Usuários

* Id
* Nome
* Usuario
* Senha
* Situacao

## Clientes

* Id
* Nome
* CpfCnpj
* Telefone
* Email
* Endereco

## Produtos

* Id
* Codigo
* Nome
* Descricao
* Valor
* QuantidadeEstoque
* EstoqueMinimo

## Vendas

* Id
* ClienteId
* DataVenda
* ValorTotal
* Status

## ItensVenda

* Id
* VendaId
* ProdutoId
* Quantidade
* ValorUnitario
* Subtotal

## Recebimentos

* Id
* VendaId
* Valor
* FormaPagamento
* Situacao
* DataRecebimento

---

# 13. Fluxo do Sistema

Login

↓

Menu Principal

├── Usuários

├── Clientes

├── Produtos

├── Vendas

│ ├── Nova Venda

│ ├── Editar Venda

│ └── Concluir Venda

├── Receber

├── Relatórios

└── Sair

---

# 14. Resultado Esperado

Ao final do projeto o sistema deverá permitir:

* Controle de acesso por login.
* Gerenciamento de usuários.
* Gerenciamento de clientes.
* Gerenciamento de produtos.
* Controle de estoque.
* Registro de vendas.
* Controle de recebimentos.
* Emissão de relatórios gerenciais.
* Persistência local dos dados utilizando SQLite.
* Funcionamento completo em Ionic + Angular utilizando ngModel nos formulários.
