# User Stories e Critérios de Aceite

# Sistema de Controle de Vendas e Recebimentos

---
# Epic 0 - Inicialização
## US000 - Inicialização do Sistema

### Historia 
Como administrador

Quero que o sistema crie um usuário padrão na primeira execução

Para que seja possível acessar o aplicativo sem depender de um cadastro prévio.

### Critérios

- Verificar se a tabela usuarios está vazia.
- Criar usuário admin/admin.
- Não criar duplicidades.

---
# Epic 1 - Autenticação

## US001 - Realizar Login

### História

Como usuário

Quero realizar login no sistema

Para acessar as funcionalidades disponíveis.

### Critérios de Aceite

* Usuário é obrigatório.
* Senha é obrigatória.
* Sistema deve validar as credenciais.
* Sistema deve permitir acesso quando válidas.
* Sistema deve exibir mensagem de erro quando inválidas.
* Sistema deve redirecionar para o Menu Principal após login.

---

## US002 - Encerrar Sessão

### História

Como usuário

Quero sair do sistema

Para encerrar minha sessão.

### Critérios de Aceite

* Sistema deve disponibilizar opção Sair.
* Sistema deve remover a sessão atual.
* Sistema deve retornar para a tela de Login.

---

# Epic 2 - Usuários

## US003 - Cadastrar Usuário

### História

Como usuário

Quero cadastrar novos usuários

Para permitir acesso ao sistema.

### Critérios de Aceite

* Nome obrigatório.
* Usuário obrigatório.
* Senha obrigatória.
* Situação obrigatória.
* Sistema deve salvar os dados no SQLite.
* Sistema deve exibir mensagem de sucesso.

---

## US004 - Editar Usuário

### História

Como usuário

Quero editar usuários cadastrados

Para manter os dados atualizados.

### Critérios de Aceite

* Sistema deve carregar os dados existentes.
* Sistema deve permitir alteração.
* Sistema deve atualizar os dados no SQLite.

---

## US005 - Inativar Usuário

### História

Como usuário

Quero inativar usuários

Para inativar registros não utilizados.

### Critérios de Aceite

* Sistema deve solicitar confirmação.
* Sistema deve inativar o registro.
* Sistema não deve remover o registro fisicamente.
* Sistema deve alterar situação para INATIVO.

---

## US006 - Consultar Usuários

### História

Como usuário

Quero visualizar usuários cadastrados

Para localizar registros rapidamente.

### Critérios de Aceite

* Sistema deve listar todos os usuários.
* Sistema deve permitir pesquisa por nome.
* Sistema deve permitir acesso à edição.

---

# Epic 3 - Clientes

## US007 - Cadastrar Cliente

### História

Como usuário

Quero cadastrar clientes

Para registrar compradores.

### Critérios de Aceite

* Nome obrigatório.
* Telefone obrigatório.
* Sistema deve salvar no SQLite.

---

## US008 - Editar Cliente

### Critérios de Aceite

* Permitir alteração dos dados.
* Atualizar informações no SQLite.

---

## US009 - Inativar Cliente

### Critérios de Aceite

* Solicitar confirmação.
* Sistema não deve remover o registro fisicamente.
* Sistema deve alterar situação para INATIVO.

---

## US010 - Consultar Clientes

### Critérios de Aceite

* Listar clientes cadastrados.
* Permitir busca por nome.
* Permitir acesso à edição.

---

# Epic 4 - Produtos

## US011 - Cadastrar Produto

### História

Como usuário

Quero cadastrar produtos

Para disponibilizá-los para venda.

### Critérios de Aceite

* Nome obrigatório.
* Valor obrigatório.
* Quantidade em estoque obrigatória.
* Estoque mínimo obrigatório.
* Salvar no SQLite.

---

## US012 - Editar Produto

### Critérios de Aceite

* Carregar produto existente.
* Permitir alteração dos dados.
* Atualizar no SQLite.

---

## US013 - Inativar Produto

### Critérios de Aceite

* Solicitar confirmação.
* Sistema não deve remover o registro fisicamente.
* Sistema deve alterar situação para INATIVO.

---

## US014 - Consultar Produtos

### Critérios de Aceite

* Listar produtos.
* Permitir busca por nome.
* Permitir acesso à edição.

---

# Epic 5 - Controle de Vendas

## US015 - Criar Venda

### História

Como usuário

Quero criar uma venda

Para registrar uma negociação.

### Critérios de Aceite

* Cliente obrigatório.
* Data automática.
* Status inicial Aberta.
* Venda deve ser salva.

---

## US016 - Adicionar Produto à Venda

### História

Como usuário

Quero adicionar produtos à venda

Para compor os itens vendidos.

### Critérios de Aceite

* Produto obrigatório.
* Quantidade obrigatória.
* Quantidade maior que zero.
* Sistema deve calcular subtotal.
* Sistema deve recalcular valor total.
* Sistema não deve permitir venda com estoque insuficiente.
* Quantidade vendida deve ser menor ou igual ao estoque disponível.
---

## US017 - Remover Produto da Venda

### História

Como usuário

Quero remover itens da venda

Para corrigir erros de lançamento.

### Critérios de Aceite

* Sistema deve remover item.
* Sistema deve recalcular total.

---

## US018 - Alterar Quantidade do Produto

### História

Como usuário

Quero alterar a quantidade de um item

Para ajustar a venda.

### Critérios de Aceite

* Sistema deve recalcular subtotal.
* Sistema deve recalcular total da venda.

---

## US019 - Concluir Venda

### História

Como usuário

Quero concluir uma venda

Para finalizar o processo comercial.

### Critérios de Aceite

* Deve existir pelo menos um item.
* Sistema deve validar estoque.
* Sistema deve atualizar estoque.
* Sistema deve alterar status para Concluída.
* Sistema deve gerar registro em Receber.
* Sistema não deve permitir venda com estoque insuficiente.
* Quantidade vendida deve ser menor ou igual ao estoque disponível.

---

## US020 - Cancelar Venda

### História

Como usuário

Quero cancelar uma venda

Para interromper o processo.

### Critérios de Aceite

* Sistema deve solicitar confirmação.
* Sistema deve alterar status para Cancelada.
* Cancelar o recebimento associado.
* Registrar data do cancelamento.
* Se a venda estiver concluída:
** Sistema deve devolver os itens ao estoque.
** Sistema deve cancelar o recebimento vinculado.
** Sistema deve recalcular indicadores financeiros.

---

## US021 - Consultar Vendas

### História

Como usuário

Quero visualizar vendas cadastradas

Para acompanhar negociações.

### Critérios de Aceite

* Listar vendas.
* Exibir cliente.
* Exibir valor total.
* Exibir status.

---

# Epic 6 - Recebimentos

## US022 - Registrar Recebimento

### História

Como usuário

Quero registrar um recebimento

Para indicar que uma venda foi paga.

### Critérios de Aceite

* Recebimento deve estar pendente.
* Forma de pagamento obrigatória.
* Sistema deve marcar situação como Recebido.
* Sistema deve registrar data do recebimento.

---

## US023 - Alterar Forma de Pagamento

### História

Como usuário

Quero alterar a forma de pagamento

Para corrigir informações.

### Critérios de Aceite

* Permitir PIX.
* Permitir Crédito.
* Permitir Débito.
* Atualizar dados no SQLite.

---

## US024 - Consultar Recebimentos

### História

Como usuário

Quero visualizar recebimentos

Para acompanhar pagamentos.

### Critérios de Aceite

* Exibir valor.
* Exibir cliente.
* Exibir situação.
* Permitir filtros.

---

## US025 - Excluir Recebimento

### História

Como usuário

Quero excluir um recebimento

Para remover registros incorretos.

### Critérios de Aceite

* Solicitar confirmação.
* Excluir registro.

---

# Epic 7 - Relatórios

## US026 - Relatório de Contas a Receber

### História

Como usuário

Quero visualizar contas a receber

Para acompanhar valores pendentes.

### Critérios de Aceite

* Exibir cliente.
* Exibir valor.
* Exibir situação.
* Permitir filtro por pendente.
* Permitir filtro por recebido.

---

## US027 - Relatório de Vendas Não Concluídas

### História

Como usuário

Quero visualizar vendas abertas ou canceladas

Para acompanhar pendências.

### Critérios de Aceite

* Exibir vendas abertas.
* Exibir vendas canceladas.
* Exibir valor total.

---

## US028 - Relatório de Vendas do Mês

### História

Como usuário

Quero visualizar as vendas mensais

Para acompanhar resultados.

### Critérios de Aceite

* Informar mês.
* Informar ano.
* Exibir quantidade de vendas.
* Exibir valor total vendido.

---

## US029 - Relatório de Valores Pendentes

### História

Como usuário

Quero visualizar valores ainda não recebidos

Para controlar meu financeiro.

### Critérios de Aceite

* Exibir total pendente.
* Exibir total recebido.
* Exibir saldo em aberto.

---

## US030 - Relatório de Produtos Faltantes

### História

Como usuário

Quero visualizar produtos abaixo do estoque mínimo

Para realizar reposição.

### Critérios de Aceite

* Exibir estoque atual.
* Exibir estoque mínimo.
* Exibir quantidade necessária para reposição.

---

## US031 - Relatório de Produtos Próximos do Fim

### História

Como usuário

Quero visualizar produtos próximos do estoque mínimo

Para evitar ruptura de estoque.

### Critérios de Aceite

* Exibir produto.
* Exibir estoque atual.
* Exibir estoque mínimo.
* Ordenar por menor estoque disponível.
