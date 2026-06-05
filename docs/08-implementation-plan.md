# Plano de Implementação Técnica

# Sistema de Controle de Vendas e Recebimentos

## Versão

1.0

## Objetivo

Definir a ordem, a arquitetura e os critérios técnicos para implementação do aplicativo **Ionic + Angular** com persistência local em **SQLite**, com base nos documentos:

| Documento | Arquivo |
| --------- | ------- |
| Especificação Funcional | `01-readme.md` |
| Casos de Uso | `02-casos-de-uso.md` |
| User Stories | `03-user-stories.md` |
| DER, DDL SQLite e Consultas | `04-banco-de-dados.md` |

---

## Arquitetura Angular

Esta seção define os princípios arquiteturais obrigatórios do projeto. **Toda a implementação deve seguir estas diretrizes.**

### Princípios Fundamentais

| Princípio | Decisão |
| --------- | ------- |
| Tipo de componente | **Standalone Components** (`standalone: true`) |
| Módulos Angular | **Não utilizar NgModules** para páginas, componentes ou serviços de feature |
| Formulários | **Template Driven Forms** com `[(ngModel)]` e validação via diretivas de template |
| Injeção de dependência | Serviços com `providedIn: 'root'` |
| Roteamento | `provideRouter()` em `app.config.ts` com rotas lazy-loaded via `loadComponent` |
| Estado de sessão | `AuthService` + `Storage` (Ionic Storage ou `localStorage`) |
| Persistência | `DatabaseService` centralizando acesso ao SQLite |

### O que NÃO utilizar

- `NgModule` para declarar páginas ou componentes de feature
- `ReactiveFormsModule`, `FormGroup`, `FormControl` ou `FormBuilder`
- `NgModel` sem importar `FormsModule` no componente standalone
- Lógica de negócio diretamente nos templates (`.html`)
- Acesso direto ao SQLite fora do `DatabaseService`

### Estrutura de um Componente Standalone (padrão do projeto)

Cada página Ionic será um **Standalone Component** com a seguinte estrutura:

```
pages/<feature>/<nome>/
├── <nome>.page.ts       ← standalone: true, imports: [...]
├── <nome>.page.html     ← template com ngModel
├── <nome>.page.scss
└── <nome>.page.spec.ts
```

**Exemplo de configuração esperada em `.page.ts`:**

```typescript
@Component({
  selector: 'app-usuario-form',
  templateUrl: './usuario-form.page.html',
  styleUrls: ['./usuario-form.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,          // obrigatório para ngModel
    IonicModule,          // ou imports granulares do @ionic/angular/standalone
    RouterModule,
  ],
})
export class UsuarioFormPage {}
```

### Template Driven Forms — Padrão de Formulários

Todos os formulários do sistema (login, cadastros, vendas, recebimentos, filtros de relatório) seguirão o padrão abaixo:

| Elemento | Uso |
| -------- | --- |
| `FormsModule` | Importado no array `imports` de cada componente com formulário |
| `[(ngModel)]` | Two-way data binding em todos os campos editáveis |
| `#form="ngForm"` | Referência ao formulário no template |
| `name` em cada input | Obrigatório para o ngModel funcionar corretamente |
| `required`, `minlength`, `pattern` | Validação declarativa no template |
| `(ngSubmit)="salvar(form)"` | Submissão via evento do formulário |
| `form.invalid` | Desabilitar botão Salvar quando inválido |
| `IonSelect` + `ngModel` | Seleção de enums (situação, status, forma de pagamento) |

**Exemplo de padrão HTML esperado:**

```html
<form #form="ngForm" (ngSubmit)="salvar(form)">
  <ion-item>
    <ion-label position="stacked">Nome *</ion-label>
    <ion-input
      name="nome"
      [(ngModel)]="usuario.nome"
      required
      minlength="3">
    </ion-input>
  </ion-item>

  <ion-button type="submit" expand="block" [disabled]="form.invalid">
    Salvar
  </ion-button>
</form>
```

### Camadas da Aplicação

```
┌─────────────────────────────────────────────┐
│  PAGES (Standalone Components)              │
│  Template Driven Forms + Ionic UI           │
└──────────────────┬──────────────────────────┘
                   │ injeta
┌──────────────────▼──────────────────────────┐
│  SERVICES (providedIn: 'root')                │
│  Regras de negócio + orquestração           │
└──────────────────┬──────────────────────────┘
                   │ utiliza
┌──────────────────▼──────────────────────────┐
│  DATABASE SERVICE                             │
│  SQLite — CRUD genérico + queries             │
└──────────────────┬──────────────────────────┘
                   │
┌──────────────────▼──────────────────────────┐
│  MODELS / ENUMS                               │
│  Interfaces TypeScript espelhando o DER       │
└─────────────────────────────────────────────┘
```

### Roteamento Standalone

O arquivo `app.routes.ts` centraliza todas as rotas. Páginas protegidas utilizam `canActivate: [authGuard]` (functional guard).

```typescript
export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  {
    path: 'login',
    loadComponent: () =>
      import('./pages/login/login.page').then(m => m.LoginPage),
  },
  {
    path: 'home',
    loadComponent: () =>
      import('./pages/home/home.page').then(m => m.HomePage),
    canActivate: [authGuard],
  },
  // demais rotas lazy-loaded...
];
```

### Guards e Interceptors

| Artefato | Tipo | Responsabilidade |
| -------- | ---- | ---------------- |
| `authGuard` | Functional Guard (`CanActivateFn`) | Bloqueia rotas sem sessão ativa |
| `loginGuard` | Functional Guard | Redireciona para home se já autenticado |

### Diagrama de Classes (derivado do DER e dos Casos de Uso)

```
┌──────────────────┐       ┌──────────────────┐
│     Usuario      │       │     Cliente      │
├──────────────────┤       ├──────────────────┤
│ id: number       │       │ id: number       │
│ nome: string     │       │ nome: string     │
│ usuario: string  │       │ cpfCnpj: string  │
│ senha: string    │       │ telefone: string │
│ situacao: enum   │       │ email: string    │
└────────┬─────────┘       │ endereco: string │
         │                 │ situacao: enum   │
         │ 1               └────────┬─────────┘
         │                          │ 1
         │ N                        │ N
┌────────▼──────────────────────────▼─────────┐
│                   Venda                      │
├─────────────────────────────────────────────┤
│ id: number                                   │
│ clienteId: number                            │
│ usuarioId: number                            │
│ dataVenda: string                            │
│ valorTotal: number                           │
│ status: VendaStatus                          │
└────────┬──────────────────────┬─────────────┘
         │ 1                    │ 1
         │ N                    │ 1
┌────────▼─────────┐   ┌────────▼────────────┐
│   ItemVenda      │   │    Recebimento      │
├──────────────────┤   ├─────────────────────┤
│ id: number       │   │ id: number          │
│ vendaId: number  │   │ vendaId: number     │
│ produtoId: number│   │ valor: number       │
│ quantidade: int  │   │ formaPagamento: enum│
│ valorUnitario    │   │ situacao: enum      │
│ subtotal: number │   │ dataRecebimento     │
└────────┬─────────┘   └─────────────────────┘
         │ N
         │ 1
┌────────▼─────────┐
│     Produto      │
├──────────────────┤
│ id: number       │
│ codigo: string   │
│ nome: string     │
│ descricao: string│
│ valor: number    │
│ quantidadeEstoque│
│ estoqueMinimo    │
│ situacao: enum   │
└──────────────────┘

┌─────────────────────────────────────────────┐
│              SERVICES (camada)              │
├─────────────────────────────────────────────┤
│ DatabaseService                             │
│ InitService                                 │
│ AuthService                                 │
│ UsuarioService                              │
│ ClienteService                              │
│ ProdutoService                              │
│ VendaService                                │
│ RecebimentoService                          │
│ RelatorioService                            │
└─────────────────────────────────────────────┘
```

### Enums do Sistema

| Enum | Valores |
| ---- | ------- |
| `SituacaoRegistro` | `ATIVO`, `INATIVO` |
| `VendaStatus` | `ABERTA`, `CONCLUIDA`, `CANCELADA` |
| `RecebimentoSituacao` | `PENDENTE`, `RECEBIDO`, `CANCELADO` |
| `FormaPagamento` | `PIX`, `CREDITO`, `DEBITO` |

---

## 1. Ordem de Implementação

A implementação segue a dependência entre camadas e entre módulos funcionais. Cada fase só inicia após os critérios de conclusão da fase anterior.

| Fase | Módulo | Epics / UCs | Dependências |
| ---- | ------ | ----------- | ------------ |
| **0** | Setup do Projeto | — | — |
| **1** | Infraestrutura Core | UC000, US000 | Fase 0 |
| **2** | Autenticação | UC001, UC026, US001, US002 | Fase 1 |
| **3** | Menu Principal | — | Fase 2 |
| **4** | Usuários | UC002–UC004, US003–US006 | Fase 2 |
| **5** | Clientes | UC005–UC007, US007–US010 | Fase 2 |
| **6** | Produtos | UC008–UC010, US011–US014 | Fase 2 |
| **7** | Vendas | UC011–UC016, US015–US021 | Fases 5 e 6 |
| **8** | Recebimentos | UC017–UC019, US022–US025 | Fase 7 |
| **9** | Relatórios | UC020–UC025, US026–US031 | Fases 7 e 8 |
| **10** | Refinamento e Testes | — | Todas |

### Detalhamento por Fase

#### Fase 0 — Setup do Projeto
- Criar projeto Ionic Angular com Standalone
- Instalar dependências (SQLite, Forms, Ionic)
- Configurar estrutura de pastas
- Configurar `app.routes.ts` e `app.config.ts`

#### Fase 1 — Infraestrutura Core
- Criar models e enums
- Implementar `DatabaseService` com DDL completo
- Implementar `InitService` (usuário admin padrão)
- Executar inicialização no `APP_INITIALIZER` ou `app.component.ts`

#### Fase 2 — Autenticação
- Implementar `AuthService` (login, logout, sessão)
- Criar página de Login com Template Driven Form
- Criar `authGuard` e `loginGuard`

#### Fase 3 — Menu Principal
- Criar página Home com navegação para todos os módulos
- Implementar ação Sair (UC026)

#### Fase 4 — Usuários
- CRUD completo com inativação lógica
- Listagem com busca por nome

#### Fase 5 — Clientes
- CRUD completo com inativação lógica
- Listagem com busca por nome

#### Fase 6 — Produtos
- CRUD completo com inativação lógica
- Controle de campos de estoque

#### Fase 7 — Vendas
- Criação de venda com itens
- Cálculo de subtotal e total
- Conclusão com validação e baixa de estoque
- Cancelamento com devolução de estoque
- Geração automática de recebimento pendente

#### Fase 8 — Recebimentos
- Listagem e filtros
- Registrar recebimento (marcar como recebido)
- Alterar forma de pagamento
- Exclusão com regras de negócio

#### Fase 9 — Relatórios
- 6 relatórios conforme especificação
- Filtros via Template Driven Forms

#### Fase 10 — Refinamento
- Revisão de validações e mensagens de erro
- Testes manuais completos
- Ajustes de layout mobile

---

## 2. Estrutura Final do Projeto Ionic

```
vendas-recebimentos/
├── android/                          # Plataforma Capacitor (Android)
├── ios/                              # Plataforma Capacitor (iOS)
├── capacitor.config.ts
├── ionic.config.json
├── package.json
├── tsconfig.json
└── src/
    ├── main.ts                       # bootstrapApplication(AppComponent, appConfig)
    ├── index.html
    ├── global.scss
    ├── theme/
    │   └── variables.scss
    └── app/
        ├── app.component.ts          # Standalone root component
        ├── app.component.html
        ├── app.component.scss
        ├── app.config.ts             # providers: router, ionic, initializer
        ├── app.routes.ts             # rotas lazy-loaded
        │
        ├── core/
        │   ├── guards/
        │   │   ├── auth.guard.ts
        │   │   └── login.guard.ts
        │   ├── services/
        │   │   ├── database.service.ts
        │   │   ├── init.service.ts
        │   │   ├── auth.service.ts
        │   │   ├── usuario.service.ts
        │   │   ├── cliente.service.ts
        │   │   ├── produto.service.ts
        │   │   ├── venda.service.ts
        │   │   ├── recebimento.service.ts
        │   │   └── relatorio.service.ts
        │   ├── models/
        │   │   ├── usuario.model.ts
        │   │   ├── cliente.model.ts
        │   │   ├── produto.model.ts
        │   │   ├── venda.model.ts
        │   │   ├── item-venda.model.ts
        │   │   └── recebimento.model.ts
        │   └── enums/
        │       ├── situacao-registro.enum.ts
        │       ├── venda-status.enum.ts
        │       ├── recebimento-situacao.enum.ts
        │       └── forma-pagamento.enum.ts
        │
        ├── shared/
        │   ├── components/
        │   │   ├── empty-state/
        │   │   │   ├── empty-state.component.ts
        │   │   │   ├── empty-state.component.html
        │   │   │   └── empty-state.component.scss
        │   │   └── confirm-dialog/
        │   │       ├── confirm-dialog.component.ts
        │   │       ├── confirm-dialog.component.html
        │   │       └── confirm-dialog.component.scss
        │   └── utils/
        │       ├── date.util.ts
        │       └── currency.util.ts
        │
        └── pages/
            ├── login/
            │   ├── login.page.ts
            │   ├── login.page.html
            │   └── login.page.scss
            ├── home/
            │   ├── home.page.ts
            │   ├── home.page.html
            │   └── home.page.scss
            ├── usuarios/
            │   ├── usuario-list/
            │   │   ├── usuario-list.page.ts
            │   │   ├── usuario-list.page.html
            │   │   └── usuario-list.page.scss
            │   └── usuario-form/
            │       ├── usuario-form.page.ts
            │       ├── usuario-form.page.html
            │       └── usuario-form.page.scss
            ├── clientes/
            │   ├── cliente-list/
            │   └── cliente-form/
            ├── produtos/
            │   ├── produto-list/
            │   └── produto-form/
            ├── vendas/
            │   ├── venda-list/
            │   ├── venda-form/
            │   └── venda-detalhe/
            ├── recebimentos/
            │   ├── recebimento-list/
            │   └── recebimento-form/
            └── relatorios/
                ├── relatorio-menu/
                ├── contas-receber/
                ├── vendas-nao-concluidas/
                ├── vendas-mes/
                ├── valores-pendentes/
                ├── produtos-faltantes/
                └── produtos-proximos-fim/
```

### Convenções de Nomenclatura

| Artefato | Padrão | Exemplo |
| -------- | ------ | ------- |
| Página | `<nome>.page.ts` | `usuario-list.page.ts` |
| Service | `<entidade>.service.ts` | `usuario.service.ts` |
| Model | `<entidade>.model.ts` | `usuario.model.ts` |
| Enum | `<nome>.enum.ts` | `venda-status.enum.ts` |
| Guard | `<nome>.guard.ts` | `auth.guard.ts` |
| Selector | `app-<nome>` | `app-usuario-list` |
| Rota | kebab-case | `/usuarios/novo` |

---

## 3. Comandos Ionic CLI Necessários

### Criação do Projeto

```bash
# Criar projeto Ionic Angular com Capacitor (Standalone é padrão no Ionic 7+)
ionic start vendas-recebimentos blank --type=angular --capacitor --no-git

cd vendas-recebimentos
```

### Adicionar Plataformas

```bash
ionic capacitor add android
ionic capacitor add ios
```

### Geração de Páginas (Standalone)

> No Ionic CLI 7+, o comando `ionic generate page` já cria componentes standalone por padrão.

```bash
# Autenticação e navegação
ionic generate page pages/login --standalone
ionic generate page pages/home --standalone

# Usuários
ionic generate page pages/usuarios/usuario-list --standalone
ionic generate page pages/usuarios/usuario-form --standalone

# Clientes
ionic generate page pages/clientes/cliente-list --standalone
ionic generate page pages/clientes/cliente-form --standalone

# Produtos
ionic generate page pages/produtos/produto-list --standalone
ionic generate page pages/produtos/produto-form --standalone

# Vendas
ionic generate page pages/vendas/venda-list --standalone
ionic generate page pages/vendas/venda-form --standalone
ionic generate page pages/vendas/venda-detalhe --standalone

# Recebimentos
ionic generate page pages/recebimentos/recebimento-list --standalone
ionic generate page pages/recebimentos/recebimento-form --standalone

# Relatórios
ionic generate page pages/relatorios/relatorio-menu --standalone
ionic generate page pages/relatorios/contas-receber --standalone
ionic generate page pages/relatorios/vendas-nao-concluidas --standalone
ionic generate page pages/relatorios/vendas-mes --standalone
ionic generate page pages/relatorios/valores-pendentes --standalone
ionic generate page pages/relatorios/produtos-faltantes --standalone
ionic generate page pages/relatorios/produtos-proximos-fim --standalone
```

### Geração de Services

```bash
ionic generate service core/services/database
ionic generate service core/services/init
ionic generate service core/services/auth
ionic generate service core/services/usuario
ionic generate service core/services/cliente
ionic generate service core/services/produto
ionic generate service core/services/venda
ionic generate service core/services/recebimento
ionic generate service core/services/relatorio
```

### Geração de Guards

```bash
ionic generate guard core/guards/auth --functional
ionic generate guard core/guards/login --functional
```

### Geração de Componentes Compartilhados

```bash
ionic generate component shared/components/empty-state --standalone
ionic generate component shared/components/confirm-dialog --standalone
```

### Execução e Build

```bash
# Servidor de desenvolvimento (browser)
ionic serve

# Build de produção
ionic build

# Sincronizar com Capacitor
ionic capacitor sync

# Abrir no Android Studio / Xcode
ionic capacitor open android
ionic capacitor open ios

# Executar no dispositivo
ionic capacitor run android
ionic capacitor run ios
```

---

## 4. Comandos para Instalação do SQLite

### Dependências npm

```bash
# Plugin SQLite para Capacitor
npm install @capacitor-community/sqlite

# Habilitar SQLite no browser (desenvolvimento web)
npm install jeep-sqlite

# Sincronizar plugin nativo
npx cap sync
```

### Configuração no `main.ts` (ambiente web)

```typescript
// Importar jeep-sqlite para suporte no browser durante desenvolvimento
import { defineCustomElements as jeepSqlite } from 'jeep-sqlite/loader';
jeepSqlite(window);
```

### Configuração no `index.html` (ambiente web)

```html
<!-- Elemento necessário para jeep-sqlite no browser -->
<jeep-sqlite></jeep-sqlite>
```

### Configuração do Capacitor

```bash
# Após instalar o plugin, sincronizar
npx cap sync android
npx cap sync ios
```

### Permissões Android

No arquivo `android/app/src/main/AndroidManifest.xml`, verificar permissões de armazenamento se necessário para versões antigas do Android.

### Verificação da Instalação

```bash
# Confirmar que o pacote foi instalado
npm list @capacitor-community/sqlite

# Build e teste
ionic build
ionic capacitor sync
ionic capacitor run android
```

---

## 5. Sequência de Criação de Pages

A ordem abaixo respeita dependências funcionais e de navegação.

| Ordem | Page | Rota | Formulário (ngModel) | Dependências |
| ----- | ---- | ---- | -------------------- | ------------ |
| 1 | `login` | `/login` | Sim — usuário e senha | `AuthService`, `InitService` |
| 2 | `home` | `/home` | Não | `authGuard` |
| 3 | `usuario-list` | `/usuarios` | Não — busca com ngModel | `UsuarioService` |
| 4 | `usuario-form` | `/usuarios/novo`, `/usuarios/:id` | Sim — cadastro/edição | `UsuarioService` |
| 5 | `cliente-list` | `/clientes` | Não — busca com ngModel | `ClienteService` |
| 6 | `cliente-form` | `/clientes/novo`, `/clientes/:id` | Sim — cadastro/edição | `ClienteService` |
| 7 | `produto-list` | `/produtos` | Não — busca com ngModel | `ProdutoService` |
| 8 | `produto-form` | `/produtos/novo`, `/produtos/:id` | Sim — cadastro/edição | `ProdutoService` |
| 9 | `venda-list` | `/vendas` | Não | `VendaService` |
| 10 | `venda-form` | `/vendas/nova` | Sim — cliente, itens, quantidades | `VendaService`, `ClienteService`, `ProdutoService` |
| 11 | `venda-detalhe` | `/vendas/:id` | Parcial — alterar quantidade | `VendaService` |
| 12 | `recebimento-list` | `/recebimentos` | Não — filtros com ngModel | `RecebimentoService` |
| 13 | `recebimento-form` | `/recebimentos/:id` | Sim — forma de pagamento | `RecebimentoService` |
| 14 | `relatorio-menu` | `/relatorios` | Não | — |
| 15 | `contas-receber` | `/relatorios/contas-receber` | Sim — filtros | `RelatorioService` |
| 16 | `vendas-nao-concluidas` | `/relatorios/vendas-nao-concluidas` | Não | `RelatorioService` |
| 17 | `vendas-mes` | `/relatorios/vendas-mes` | Sim — mês e ano | `RelatorioService` |
| 18 | `valores-pendentes` | `/relatorios/valores-pendentes` | Não | `RelatorioService` |
| 19 | `produtos-faltantes` | `/relatorios/produtos-faltantes` | Não | `RelatorioService` |
| 20 | `produtos-proximos-fim` | `/relatorios/produtos-proximos-fim` | Não | `RelatorioService` |

### Mapa de Rotas Completo

```typescript
export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', loadComponent: () => import('./pages/login/login.page').then(m => m.LoginPage) },

  { path: 'home', loadComponent: () => import('./pages/home/home.page').then(m => m.HomePage), canActivate: [authGuard] },

  { path: 'usuarios', loadComponent: () => import('./pages/usuarios/usuario-list/usuario-list.page').then(m => m.UsuarioListPage), canActivate: [authGuard] },
  { path: 'usuarios/novo', loadComponent: () => import('./pages/usuarios/usuario-form/usuario-form.page').then(m => m.UsuarioFormPage), canActivate: [authGuard] },
  { path: 'usuarios/:id', loadComponent: () => import('./pages/usuarios/usuario-form/usuario-form.page').then(m => m.UsuarioFormPage), canActivate: [authGuard] },

  { path: 'clientes', loadComponent: () => import('./pages/clientes/cliente-list/cliente-list.page').then(m => m.ClienteListPage), canActivate: [authGuard] },
  { path: 'clientes/novo', loadComponent: () => import('./pages/clientes/cliente-form/cliente-form.page').then(m => m.ClienteFormPage), canActivate: [authGuard] },
  { path: 'clientes/:id', loadComponent: () => import('./pages/clientes/cliente-form/cliente-form.page').then(m => m.ClienteFormPage), canActivate: [authGuard] },

  { path: 'produtos', loadComponent: () => import('./pages/produtos/produto-list/produto-list.page').then(m => m.ProdutoListPage), canActivate: [authGuard] },
  { path: 'produtos/novo', loadComponent: () => import('./pages/produtos/produto-form/produto-form.page').then(m => m.ProdutoFormPage), canActivate: [authGuard] },
  { path: 'produtos/:id', loadComponent: () => import('./pages/produtos/produto-form/produto-form.page').then(m => m.ProdutoFormPage), canActivate: [authGuard] },

  { path: 'vendas', loadComponent: () => import('./pages/vendas/venda-list/venda-list.page').then(m => m.VendaListPage), canActivate: [authGuard] },
  { path: 'vendas/nova', loadComponent: () => import('./pages/vendas/venda-form/venda-form.page').then(m => m.VendaFormPage), canActivate: [authGuard] },
  { path: 'vendas/:id', loadComponent: () => import('./pages/vendas/venda-detalhe/venda-detalhe.page').then(m => m.VendaDetalhePage), canActivate: [authGuard] },

  { path: 'recebimentos', loadComponent: () => import('./pages/recebimentos/recebimento-list/recebimento-list.page').then(m => m.RecebimentoListPage), canActivate: [authGuard] },
  { path: 'recebimentos/:id', loadComponent: () => import('./pages/recebimentos/recebimento-form/recebimento-form.page').then(m => m.RecebimentoFormPage), canActivate: [authGuard] },

  { path: 'relatorios', loadComponent: () => import('./pages/relatorios/relatorio-menu/relatorio-menu.page').then(m => m.RelatorioMenuPage), canActivate: [authGuard] },
  { path: 'relatorios/contas-receber', loadComponent: () => import('./pages/relatorios/contas-receber/contas-receber.page').then(m => m.ContasReceberPage), canActivate: [authGuard] },
  { path: 'relatorios/vendas-nao-concluidas', loadComponent: () => import('./pages/relatorios/vendas-nao-concluidas/vendas-nao-concluidas.page').then(m => m.VendasNaoConcluidasPage), canActivate: [authGuard] },
  { path: 'relatorios/vendas-mes', loadComponent: () => import('./pages/relatorios/vendas-mes/vendas-mes.page').then(m => m.VendasMesPage), canActivate: [authGuard] },
  { path: 'relatorios/valores-pendentes', loadComponent: () => import('./pages/relatorios/valores-pendentes/valores-pendentes.page').then(m => m.ValoresPendentesPage), canActivate: [authGuard] },
  { path: 'relatorios/produtos-faltantes', loadComponent: () => import('./pages/relatorios/produtos-faltantes/produtos-faltantes.page').then(m => m.ProdutosFaltantesPage), canActivate: [authGuard] },
  { path: 'relatorios/produtos-proximos-fim', loadComponent: () => import('./pages/relatorios/produtos-proximos-fim/produtos-proximos-fim.page').then(m => m.ProdutosProximosFimPage), canActivate: [authGuard] },
];
```

---

## 6. Sequência de Criação de Services

| Ordem | Service | Responsabilidade | Depende de |
| ----- | ------- | ---------------- | ---------- |
| 1 | `DatabaseService` | Conexão SQLite, execução de DDL, queries genéricas (`run`, `query`) | — |
| 2 | `InitService` | Verificar tabela `usuarios` vazia; criar admin padrão | `DatabaseService` |
| 3 | `AuthService` | Login, logout, sessão, validação de credenciais | `DatabaseService` |
| 4 | `UsuarioService` | CRUD e inativação de usuários | `DatabaseService` |
| 5 | `ClienteService` | CRUD e inativação de clientes | `DatabaseService` |
| 6 | `ProdutoService` | CRUD, inativação e consulta de estoque | `DatabaseService` |
| 7 | `VendaService` | CRUD de vendas e itens; concluir; cancelar; cálculos | `DatabaseService`, `ProdutoService`, `RecebimentoService` |
| 8 | `RecebimentoService` | CRUD; registrar pagamento; cancelar | `DatabaseService` |
| 9 | `RelatorioService` | Queries agregadas para os 6 relatórios | `DatabaseService` |

### Contrato Esperado por Service

#### DatabaseService
- `initializeDatabase(): Promise<void>`
- `executeSql(sql, params?): Promise<any>`
- `select(sql, params?): Promise<any[]>`

#### InitService
- `initializeApp(): Promise<void>` — chamado na inicialização

#### AuthService
- `login(usuario, senha): Promise<boolean>`
- `logout(): void`
- `isAuthenticated(): boolean`
- `getUsuarioLogado(): Usuario | null`

#### UsuarioService / ClienteService / ProdutoService
- `getAll(): Promise<T[]>`
- `getById(id): Promise<T>`
- `insert(entity): Promise<number>`
- `update(entity): Promise<void>`
- `inativar(id): Promise<void>`
- `search(nome): Promise<T[]>`

#### VendaService
- `getAll(): Promise<Venda[]>`
- `getById(id): Promise<Venda>` (com itens)
- `criar(venda): Promise<number>`
- `adicionarItem(vendaId, item): Promise<void>`
- `removerItem(itemId): Promise<void>`
- `alterarQuantidade(itemId, quantidade): Promise<void>`
- `concluir(vendaId): Promise<void>`
- `cancelar(vendaId): Promise<void>`
- `calcularTotal(itens): number`

#### RecebimentoService
- `getAll(filtro?): Promise<Recebimento[]>`
- `getById(id): Promise<Recebimento>`
- `registrarRecebimento(id, formaPagamento): Promise<void>`
- `alterarFormaPagamento(id, forma): Promise<void>`
- `excluir(id): Promise<void>`
- `criarPendente(vendaId, valor): Promise<number>`

#### RelatorioService
- `getContasReceber(filtro?): Promise<any[]>`
- `getVendasNaoConcluidas(): Promise<any[]>`
- `getVendasMes(mes, ano): Promise<any>`
- `getValoresPendentes(): Promise<any>`
- `getProdutosFaltantes(): Promise<any[]>`
- `getProdutosProximosFim(): Promise<any[]>`

---

## 7. Sequência de Criação de Models

| Ordem | Arquivo | Campos principais | Origem |
| ----- | ------- | ----------------- | ------ |
| 1 | `situacao-registro.enum.ts` | `ATIVO`, `INATIVO` | DDL / US005, US009, US013 |
| 2 | `venda-status.enum.ts` | `ABERTA`, `CONCLUIDA`, `CANCELADA` | DDL |
| 3 | `recebimento-situacao.enum.ts` | `PENDENTE`, `RECEBIDO`, `CANCELADO` | DDL |
| 4 | `forma-pagamento.enum.ts` | `PIX`, `CREDITO`, `DEBITO` | DDL |
| 5 | `usuario.model.ts` | id, nome, usuario, senha, situacao | Tabela `usuarios` |
| 6 | `cliente.model.ts` | id, nome, cpfCnpj, telefone, email, endereco, situacao | Tabela `clientes` |
| 7 | `produto.model.ts` | id, codigo, nome, descricao, valor, quantidadeEstoque, estoqueMinimo, situacao | Tabela `produtos` |
| 8 | `venda.model.ts` | id, clienteId, usuarioId, dataVenda, valorTotal, status | Tabela `vendas` |
| 9 | `item-venda.model.ts` | id, vendaId, produtoId, quantidade, valorUnitario, subtotal | Tabela `itens_venda` |
| 10 | `recebimento.model.ts` | id, vendaId, valor, formaPagamento, situacao, dataRecebimento | Tabela `recebimentos` |

### Interfaces TypeScript Esperadas

```typescript
// usuario.model.ts
export interface Usuario {
  id?: number;
  nome: string;
  usuario: string;
  senha: string;
  situacao: SituacaoRegistro;
}

// cliente.model.ts
export interface Cliente {
  id?: number;
  nome: string;
  cpfCnpj?: string;
  telefone: string;
  email?: string;
  endereco?: string;
  situacao: SituacaoRegistro;
}

// produto.model.ts
export interface Produto {
  id?: number;
  codigo?: string;
  nome: string;
  descricao?: string;
  valor: number;
  quantidadeEstoque: number;
  estoqueMinimo: number;
  situacao: SituacaoRegistro;
}

// venda.model.ts
export interface Venda {
  id?: number;
  clienteId: number;
  usuarioId: number;
  dataVenda: string;
  valorTotal: number;
  status: VendaStatus;
  itens?: ItemVenda[];
  cliente?: Cliente;
}

// item-venda.model.ts
export interface ItemVenda {
  id?: number;
  vendaId?: number;
  produtoId: number;
  quantidade: number;
  valorUnitario: number;
  subtotal: number;
  produto?: Produto;
}

// recebimento.model.ts
export interface Recebimento {
  id?: number;
  vendaId: number;
  valor: number;
  formaPagamento?: FormaPagamento;
  situacao: RecebimentoSituacao;
  dataRecebimento?: string;
  venda?: Venda;
  cliente?: Cliente;
}
```

### DDL SQLite (referência para DatabaseService)

> **Nota:** Corrigir vírgula ausente no DDL original da tabela `produtos` antes de implementar.

```sql
-- Ordem de criação respeitando FKs
CREATE TABLE usuarios (...);
CREATE TABLE clientes (...);
CREATE TABLE produtos (...);
CREATE TABLE vendas (...);
CREATE TABLE itens_venda (...);
CREATE TABLE recebimentos (...);

-- Índices
CREATE INDEX idx_vendas_cliente ON vendas(cliente_id);
CREATE INDEX idx_vendas_status ON vendas(status);
CREATE INDEX idx_recebimentos_situacao ON recebimentos(situacao);
CREATE INDEX idx_produtos_nome ON produtos(nome);
CREATE INDEX idx_clientes_nome ON clientes(nome);
```

---

## 8. Dependências Necessárias

### Dependências de Produção

| Pacote | Versão sugerida | Finalidade |
| ------ | --------------- | ---------- |
| `@ionic/angular` | ^8.x | Framework UI mobile |
| `@angular/core` | ^18.x / ^19.x | Framework Angular |
| `@angular/forms` | ^18.x / ^19.x | `FormsModule` para ngModel |
| `@angular/router` | ^18.x / ^19.x | Roteamento standalone |
| `@capacitor/core` | ^6.x | Runtime nativo |
| `@capacitor/android` | ^6.x | Plataforma Android |
| `@capacitor/ios` | ^6.x | Plataforma iOS |
| `@capacitor-community/sqlite` | ^6.x | Banco SQLite local |
| `jeep-sqlite` | ^2.x | SQLite no browser (dev) |
| `ionicons` | ^7.x | Ícones Ionic |

### Dependências de Desenvolvimento

| Pacote | Finalidade |
| ------ | ---------- |
| `@ionic/cli` | CLI do Ionic |
| `@angular/cli` | CLI do Angular |
| `typescript` | Linguagem |
| `@capacitor/cli` | CLI do Capacitor |

### Imports Angular Obrigatórios por Tipo de Page

| Tipo de Page | Imports no `standalone` |
| ------------ | ----------------------- |
| Com formulário | `CommonModule`, `FormsModule`, `IonicModule` |
| Somente listagem | `CommonModule`, `IonicModule`, `RouterModule` |
| Com busca (ngModel) | `CommonModule`, `FormsModule`, `IonicModule` |

### Comando de Instalação Completo

```bash
# Após criar o projeto
npm install @capacitor-community/sqlite jeep-sqlite

# Verificar que @angular/forms já está presente (vem com o projeto Ionic)
npm list @angular/forms
```

---

## 9. Critérios de Conclusão de Cada Módulo

### Módulo 0 — Setup

- [ ] Projeto Ionic criado com Standalone Components
- [ ] Estrutura de pastas `core/`, `shared/`, `pages/` criada
- [ ] `app.routes.ts` configurado com lazy loading
- [ ] `app.config.ts` com `provideRouter`, `provideIonicAngular`
- [ ] SQLite instalado e sincronizado com Capacitor
- [ ] App executa com `ionic serve` sem erros

### Módulo 1 — Infraestrutura Core (UC000 / US000)

- [ ] DDL executado: 6 tabelas + 5 índices criados
- [ ] Models e enums criados
- [ ] `DatabaseService` conecta e executa queries
- [ ] `InitService` cria usuário `admin/admin` somente se tabela vazia
- [ ] Inicialização ocorre uma única vez ao abrir o app
- [ ] Não há duplicidade de usuário admin

### Módulo 2 — Autenticação (UC001, UC026 / US001, US002)

- [ ] Tela de login com ngModel (usuário e senha)
- [ ] Validação de campos obrigatórios no template
- [ ] Login bem-sucedido redireciona para `/home`
- [ ] Credenciais inválidas exibem mensagem de erro
- [ ] Usuário inativo não consegue logar
- [ ] `authGuard` bloqueia rotas protegidas
- [ ] Botão Sair encerra sessão e retorna ao login

### Módulo 3 — Menu Principal

- [ ] Home exibe links para todos os módulos
- [ ] Navegação funcional para Usuários, Clientes, Produtos, Vendas, Receber, Relatórios
- [ ] Opção Sair visível e funcional

### Módulo 4 — Usuários (UC002–UC004 / US003–US006)

- [ ] Listagem exibe todos os usuários
- [ ] Busca por nome funcional
- [ ] Cadastro com validação (nome, usuário, senha, situação)
- [ ] Edição carrega dados existentes
- [ ] Inativação solicita confirmação e altera situação para INATIVO
- [ ] Dados persistidos no SQLite
- [ ] Mensagens de sucesso e erro exibidas

### Módulo 5 — Clientes (UC005–UC007 / US007–US010)

- [ ] Listagem com busca por nome
- [ ] Cadastro com validação (nome e telefone obrigatórios)
- [ ] Edição funcional
- [ ] Inativação lógica com confirmação
- [ ] Dados persistidos no SQLite

### Módulo 6 — Produtos (UC008–UC010 / US011–US014)

- [ ] Listagem com busca por nome
- [ ] Cadastro com validação (nome, valor, estoque, estoque mínimo)
- [ ] Edição funcional
- [ ] Inativação lógica com confirmação
- [ ] Dados persistidos no SQLite

### Módulo 7 — Vendas (UC011–UC016 / US015–US021)

- [ ] Criação de venda com cliente obrigatório e data automática
- [ ] Status inicial ABERTA
- [ ] Adição de produtos com quantidade e cálculo de subtotal
- [ ] Remoção de itens recalcula total
- [ ] Alteração de quantidade recalcula subtotal e total
- [ ] Validação de estoque ao adicionar item
- [ ] Conclusão valida estoque, baixa estoque, altera status para CONCLUIDA
- [ ] Conclusão gera recebimento pendente automaticamente
- [ ] Cancelamento de venda aberta altera status para CANCELADA
- [ ] Cancelamento de venda concluída devolve estoque e cancela recebimento
- [ ] Listagem exibe cliente, valor total e status

### Módulo 8 — Recebimentos (UC017–UC019 / US022–US025)

- [ ] Listagem exibe valor, cliente e situação
- [ ] Filtros por situação funcionais
- [ ] Registrar recebimento exige forma de pagamento
- [ ] Situação alterada para RECEBIDO com data registrada
- [ ] Alteração de forma de pagamento (PIX, Crédito, Débito)
- [ ] Exclusão com confirmação
- [ ] Regras de cancelamento respeitadas (UC019)

### Módulo 9 — Relatórios (UC020–UC025 / US026–US031)

- [ ] **Contas a Receber:** cliente, valor, situação; filtros pendente/recebido
- [ ] **Vendas Não Concluídas:** abertas e canceladas com valor total
- [ ] **Vendas do Mês:** filtro mês/ano; quantidade e valor total
- [ ] **Valores Pendentes:** total pendente, recebido e saldo em aberto
- [ ] **Produtos Faltantes:** estoque atual, mínimo e quantidade para reposição
- [ ] **Produtos Próximos do Fim:** ordenado por menor estoque

---

## 10. Checklist de Desenvolvimento

### Setup e Infraestrutura

- [ ] Criar projeto com `ionic start ... --type=angular --capacitor`
- [ ] Instalar `@capacitor-community/sqlite` e `jeep-sqlite`
- [ ] Configurar `jeep-sqlite` para desenvolvimento web
- [ ] Criar estrutura de pastas `core/`, `shared/`, `pages/`
- [ ] Configurar `app.config.ts` com providers necessários
- [ ] Configurar `APP_INITIALIZER` para `InitService`

### Arquitetura Angular Standalone

- [ ] Todas as pages com `standalone: true`
- [ ] Nenhum `NgModule` criado para features
- [ ] `FormsModule` importado em todo componente com formulário
- [ ] Rotas configuradas com `loadComponent` (lazy loading)
- [ ] Guards funcionais (`CanActivateFn`) implementados
- [ ] Serviços com `providedIn: 'root'`
- [ ] Nenhum uso de `ReactiveFormsModule`

### Template Driven Forms

- [ ] Todos os inputs possuem atributo `name`
- [ ] Todos os campos editáveis usam `[(ngModel)]`
- [ ] Formulários usam `#form="ngForm"` e `(ngSubmit)`
- [ ] Validações declarativas (`required`, `minlength`, etc.)
- [ ] Botões de salvar desabilitados com `[disabled]="form.invalid"`
- [ ] `IonSelect` com `ngModel` para campos enum

### Banco de Dados

- [ ] DDL das 6 tabelas implementado no `DatabaseService`
- [ ] 5 índices criados
- [ ] Queries de relatório implementadas conforme `04-banco-de-dados.md`
- [ ] Correção do DDL de `produtos` (vírgula após `situacao`)

### Módulos Funcionais

- [ ] Login e autenticação
- [ ] Menu principal com navegação
- [ ] CRUD Usuários
- [ ] CRUD Clientes
- [ ] CRUD Produtos
- [ ] CRUD Vendas com itens
- [ ] Conclusão e cancelamento de vendas
- [ ] Recebimentos
- [ ] 6 relatórios

### UX e Qualidade

- [ ] Layout responsivo para mobile
- [ ] `IonToast` ou `IonAlert` para feedback ao usuário
- [ ] `IonLoading` durante operações assíncronas
- [ ] Confirmação antes de inativar/excluir/cancelar
- [ ] Tratamento de erros com mensagens amigáveis
- [ ] Navegação com `IonBackButton` nas páginas internas

---

## 11. Checklist de Testes

### Testes de Inicialização (UC000 / US000)

- [ ] Primeira execução cria usuário admin/admin com situação ATIVO
- [ ] Segunda execução não cria duplicata
- [ ] Tabelas e índices criados corretamente

### Testes de Autenticação (UC001, UC026)

- [ ] Login com credenciais válidas → redireciona para home
- [ ] Login com usuário inválido → mensagem de erro
- [ ] Login com senha inválida → mensagem de erro
- [ ] Login com campos vazios → botão desabilitado / validação
- [ ] Login com usuário inativo → acesso negado
- [ ] Sair → retorna para login e bloqueia rotas protegidas
- [ ] Acesso direto a `/home` sem login → redireciona para login

### Testes de Usuários

- [ ] Cadastrar usuário com todos os campos → sucesso
- [ ] Cadastrar sem nome → validação impede
- [ ] Editar usuário → dados atualizados no banco
- [ ] Inativar usuário → situação INATIVO, registro permanece
- [ ] Busca por nome → filtra corretamente
- [ ] Usuário inativado não consegue logar

### Testes de Clientes

- [ ] Cadastrar com nome e telefone → sucesso
- [ ] Cadastrar sem telefone → validação impede
- [ ] Editar cliente → dados atualizados
- [ ] Inativar cliente → situação INATIVO
- [ ] Busca por nome → filtra corretamente

### Testes de Produtos

- [ ] Cadastrar com campos obrigatórios → sucesso
- [ ] Cadastrar sem valor → validação impede
- [ ] Editar produto → dados atualizados
- [ ] Inativar produto → situação INATIVO
- [ ] Busca por nome → filtra corretamente

### Testes de Vendas

- [ ] Criar venda sem cliente → validação impede
- [ ] Adicionar produto com quantidade → subtotal calculado
- [ ] Adicionar produto com quantidade > estoque → bloqueado
- [ ] Remover item → total recalculado
- [ ] Alterar quantidade → subtotal e total recalculados
- [ ] Concluir venda sem itens → bloqueado
- [ ] Concluir venda com estoque insuficiente → mensagem de erro
- [ ] Concluir venda válida → estoque reduzido, status CONCLUIDA
- [ ] Concluir venda → recebimento pendente criado automaticamente
- [ ] Cancelar venda aberta → status CANCELADA
- [ ] Cancelar venda concluída → estoque devolvido, recebimento cancelado
- [ ] Listagem exibe dados corretos

### Testes de Recebimentos

- [ ] Listagem exibe recebimentos pendentes e recebidos
- [ ] Registrar recebimento sem forma de pagamento → validação impede
- [ ] Registrar recebimento → situação RECEBIDO, data registrada
- [ ] Alterar forma de pagamento → atualizado no banco
- [ ] Excluir recebimento → confirmação e remoção
- [ ] Filtro por situação → resultados corretos

### Testes de Relatórios

- [ ] Contas a Receber — exibe dados corretos com e sem filtro
- [ ] Vendas Não Concluídas — lista abertas e canceladas
- [ ] Vendas do Mês — filtro mês/ano retorna quantidade e valor corretos
- [ ] Valores Pendentes — totais corretos
- [ ] Produtos Faltantes — apenas produtos abaixo do mínimo
- [ ] Produtos Próximos do Fim — ordenação por menor estoque

### Testes de Regressão e Integração

- [ ] Fluxo completo: login → cadastrar cliente → cadastrar produto → criar venda → concluir → receber → consultar relatório
- [ ] Dados persistem após fechar e reabrir o app
- [ ] App funciona sem conexão com internet
- [ ] Nenhuma tela acessível sem autenticação (exceto login)
- [ ] Performance aceitável com volume de 100+ registros por tabela

### Testes em Plataformas

- [ ] `ionic serve` (browser com jeep-sqlite)
- [ ] Android (emulador ou dispositivo físico)
- [ ] iOS (se disponível)

---

## Referências

| Documento | Conteúdo utilizado |
| --------- | ----------------- |
| `01-readme.md` | Requisitos funcionais, campos, regras de negócio, fluxo |
| `02-casos-de-uso.md` | UCs 000–026, fluxos principal e alternativo |
| `03-user-stories.md` | Critérios de aceite por epic |
| `04-banco-de-dados.md` | DER, DDL, índices, consultas de relatório |

---

## Observações Finais

1. **Sem código de negócio neste documento** — este plano define apenas a arquitetura, ordem e critérios. A implementação seguirá fase por fase.
2. **Standalone obrigatório** — nenhuma page ou componente de feature deve ser criado dentro de um `NgModule`.
3. **ngModel obrigatório** — todos os formulários utilizam Template Driven Forms; não utilizar Reactive Forms.
4. **Correção de DDL** — a tabela `produtos` no documento `04-banco-de-dados.md` possui vírgula ausente após o campo `situacao`; corrigir na implementação do `DatabaseService`.
5. **Campo `usuario_id` em vendas** — o DER prevê FK para o usuário logado; o `VendaService` deve registrar o `usuarioId` da sessão ao criar vendas.
6. **Inativação vs Exclusão** — usuários, clientes e produtos utilizam inativação lógica (`situacao = INATIVO`); não deletar fisicamente.
