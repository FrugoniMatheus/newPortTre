# Documento de Casos de Uso

# Sistema de Controle de Vendas e Recebimentos

## Versão

2.0

## Objetivo

Descrever todas as funcionalidades que poderão ser executadas pelos usuários do Sistema de Controle de Vendas e Recebimentos.

---

# Atores

## Usuário

Responsável por utilizar o sistema para:

* Realizar login
* Cadastrar usuários
* Cadastrar clientes
* Cadastrar produtos
* Realizar vendas
* Registrar recebimentos
* Consultar relatórios

---

UC000 - Inicialização do Banco

## Objetivo
Na primeira execução do aplicativo acessar o sistema :
	Caso a tabela usuarios esteja vazia,o sistema deverá criar automaticamente:

 - Usuário: admin
 - Senha: admin
 - Situacao: ATIVO

## Ator
Usuario



## Fluxo Principal
1. Aplicativo inicia.
2. Sistema verifica banco.
3. Tabela usuarios vazia.
4. Sistema cria usuário admin.

---

# UC001 - Realizar Login

## Objetivo

Permitir que o usuário acesse o sistema.

## Ator

Usuário

## Pré-condições

* O usuário deve estar cadastrado.
* O usuário deve estar ativo.

## Fluxo Principal

1. Usuário acessa a tela de login.
2. Informa usuário.
3. Informa senha.
4. Clica em Entrar.
5. Sistema valida as credenciais.
6. Sistema direciona para o Menu Principal.

## Fluxo Alternativo

### Credenciais Inválidas

1. Sistema identifica usuário ou senha incorretos.
2. Exibe mensagem de erro.
3. Permanece na tela de login.

## Pós-condições

* Usuário autenticado.

---

# UC002 - Cadastrar Usuário

## Objetivo

Permitir a criação de novos usuários.

## Ator

Usuário

## Pré-condições

* Usuário autenticado.

## Fluxo Principal

1. Acessar menu Usuários.
2. Selecionar Novo Usuário.
3. Informar dados do usuário.
4. Clicar em Salvar.
5. Sistema valida os dados.
6. Sistema grava as informações no SQLite.
7. Sistema exibe mensagem de sucesso.

## Pós-condições

* Usuário cadastrado.

---

# UC003 - Editar Usuário

## Objetivo

Alterar informações de um usuário existente.

## Ator

Usuário

## Fluxo Principal

1. Acessar lista de usuários.
2. Selecionar usuário.
3. Clicar em Editar.
4. Alterar informações.
5. Salvar alterações.
6. Sistema atualiza os dados.

## Pós-condições

* Usuário atualizado.

---

# UC004 - Inativar Usuário

## Objetivo

Inativar um usuário.

## Ator

Usuário

## Fluxo Principal

1. Selecionar usuário.
2. Clicar em Inativar.
3. Confirmar inativação.
4. Sistema inativa o registro.

## Pós-condições

* Usuário desativado.

---

# UC005 - Cadastrar Cliente

## Objetivo

Permitir cadastro de clientes.

## Ator

Usuário

## Fluxo Principal

1. Acessar Clientes.
2. Selecionar Novo Cliente.
3. Informar dados.
4. Salvar.
5. Sistema grava no SQLite.

## Pós-condições

* Cliente cadastrado.

---

# UC006 - Editar Cliente

## Objetivo

Alterar dados de clientes.

## Ator

Usuário

## Fluxo Principal

1. Selecionar cliente.
2. Editar informações.
3. Salvar.
4. Sistema atualiza cadastro.

---

# UC007 - Inativar Cliente

## Objetivo

Inativar cliente.

## Ator

Usuário

## Fluxo Principal

1. Selecionar cliente.
2. Clicar em Inativar.
3. Confirmar operação.
4. Sistema inativa o registro.

---

# UC008 - Cadastrar Produto

## Objetivo

Cadastrar produtos para venda.

## Ator

Usuário

## Fluxo Principal

1. Acessar Produtos.
2. Selecionar Novo Produto.
3. Informar dados do produto.
4. Salvar.
5. Sistema grava no SQLite.

## Pós-condições

* Produto cadastrado.

---

# UC009 - Editar Produto

## Objetivo

Atualizar dados de produtos.

## Ator

Usuário

## Fluxo Principal

1. Selecionar produto.
2. Editar informações.
3. Salvar.
4. Sistema atualiza o registro.

---

# UC010 - Inativar Produto

## Objetivo

Inativar produto.

## Ator

Usuário

## Fluxo Principal

1. Selecionar produto.
2. Confirmar inativar.
3. Sistema inativar o registro.

---

# UC011 - Criar Venda

## Objetivo

Registrar uma nova venda.

## Ator

Usuário

## Pré-condições

* Cliente cadastrado.
* Produto cadastrado.

## Fluxo Principal

1. Acessar Vendas.
2. Selecionar Nova Venda.
3. Escolher cliente.
4. Adicionar produtos.
5. Informar quantidades.
6. Sistema calcula subtotais.
7. Sistema calcula valor total.
8. Salvar venda.

## Pós-condições

* Venda criada.

---

# UC012 - Adicionar Produto à Venda

## Objetivo

Adicionar item à venda.

## Ator

Usuário

## Fluxo Principal

1. Selecionar produto.
2. Informar quantidade.
3. Sistema calcula subtotal.
4. Produto é incluído na venda.

---

# UC013 - Remover Produto da Venda

## Objetivo

Remover item da venda.

## Ator

Usuário

## Fluxo Principal

1. Selecionar item.
2. Clicar em Remover.
3. Sistema recalcula total.

---

# UC014 - Concluir Venda

## Objetivo

Finalizar uma venda.

## Ator

Usuário

## Fluxo Principal

1. Abrir venda.
2. Clicar em Concluir Venda.
3. Sistema valida estoque.
4. Sistema reduz estoque dos produtos.
5. Sistema altera status para Concluída.
6. Sistema gera registro pendente em Recebimentos.

## Fluxo Alternativo

### Estoque Insuficiente

1. Sistema identifica falta de estoque.
2. Exibe mensagem ao usuário.
3. Venda permanece aberta.

## Pós-condições

* Venda concluída.
* Recebimento gerado.

---

# UC015 - Cancelar Venda

## Objetivo

Cancelar uma venda.

## Ator

Usuário

## Fluxo Principal

1. Selecionar venda.
2. Clicar em Cancelar.
3. Confirmar cancelamento.
4. Sistema altera status para Cancelada.

**Cancelamento de Venda Concluída

Ao cancelar uma venda concluída:

- Devolver estoque dos itens vendidos.
- Alterar status da venda para CANCELADA.
- Cancelar o recebimento associado.
- Registrar data do cancelamento.

---

# UC016 - Consultar Vendas

## Objetivo

Visualizar vendas cadastradas.

## Ator

Usuário

## Fluxo Principal

1. Acessar tela de vendas.
2. Sistema exibe lista de vendas.

---

# UC017 - Registrar Recebimento

## Objetivo

Registrar o pagamento de uma venda.

## Ator

Usuário

## Fluxo Principal

1. Acessar Receber.
2. Selecionar recebimento pendente.
3. Informar forma de pagamento.
4. Marcar como recebido.
5. Sistema atualiza situação para Recebido.

## Formas de Pagamento

* PIX
* Crédito
* Débito

## Pós-condições

* Recebimento concluído.

---

# UC018 - Editar Recebimento

## Objetivo

Alterar informações de um recebimento.

## Ator

Usuário

## Fluxo Principal

1. Selecionar recebimento.
2. Alterar dados.
3. Salvar.
4. Sistema atualiza registro.

---

# UC019 - Cancelar Recebimento

## Objetivo

Cancelar um recebimento inválido.

## Ator

Usuário

## Critérios
Só permitir cancelamento se:

- Venda estiver cancelada
OU
- Venda for reaberta.




---

# UC020 - Consultar Contas a Receber

## Objetivo

Visualizar valores pendentes e recebidos.

## Ator

Usuário

## Fluxo Principal

1. Acessar Relatórios.
2. Selecionar Contas a Receber.
3. Sistema apresenta os dados.

---

# UC021 - Consultar Vendas Não Concluídas

## Objetivo

Visualizar vendas abertas ou canceladas.

## Ator

Usuário

## Fluxo Principal

1. Acessar Relatórios.
2. Selecionar Vendas Não Concluídas.
3. Sistema apresenta os resultados.

---

# UC022 - Consultar Total de Vendas do Mês

## Objetivo

Visualizar indicadores mensais de vendas.

## Ator

Usuário

## Fluxo Principal

1. Acessar Relatórios.
2. Selecionar Vendas do Mês.
3. Informar período.
4. Sistema calcula os totais.
5. Exibe resultado.

---

# UC023 - Consultar Valores Pendentes

## Objetivo

Visualizar saldo a receber.

## Ator

Usuário

## Fluxo Principal

1. Acessar Relatórios.
2. Selecionar Valores Pendentes.
3. Sistema exibe total pendente.

---

# UC024 - Consultar Produtos Faltantes

## Objetivo

Identificar produtos abaixo do estoque mínimo.

## Ator

Usuário

## Fluxo Principal

1. Acessar Relatórios.
2. Selecionar Produtos Faltantes.
3. Sistema lista os produtos com estoque insuficiente.

---

# UC025 - Consultar Produtos Próximos do Fim

## Objetivo

Identificar produtos próximos do estoque mínimo.

## Ator

Usuário

## Fluxo Principal

1. Acessar Relatórios.
2. Selecionar Produtos Próximos do Fim.
3. Sistema exibe os produtos encontrados.

---

# UC026 - Encerrar Sessão

## Objetivo

Sair do sistema.

## Ator

Usuário

## Fluxo Principal

1. Selecionar Sair.
2. Sistema encerra a sessão.
3. Sistema retorna para a tela de login.

## Pós-condições

* Usuário deslogado.
