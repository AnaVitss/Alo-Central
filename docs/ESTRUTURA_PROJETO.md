# 📁 ESTRUTURA DO PROJETO ALÔ CENTRAL

Este documento explica a organização completa do projeto, incluindo todas as pastas, subpastas e arquivos, com explicação detalhada de cada parte.

## 🌳 Estrutura de Diretórios

```
Alô Central/
│
├── 📄 index.html              → Página de login e cadastro
├── 📄 dashboard.html           → Dashboard do solicitante
├── 📄 novo-chamado.html       → Formulário para criar novo chamado
├── 📄 detalhe.html             → Detalhes de um chamado específico
├── 📄 tecnico.html             → Dashboard do técnico/prestador
├── 📄 admin.html               → Painel administrativo
├── 📄 perfil.html              → Página de perfil do usuário
├── 📄 README.md                → Documentação geral do projeto
├── 📄 ESTRUTURA_PROJETO.md     → Este arquivo
│
├── 📁 css/                     → Estilos CSS do projeto
│   └── style.css               → Arquivo principal de estilos
│
└── 📁 js/                      → Scripts JavaScript do projeto
    │
    ├── 📁 components/          → Componentes reutilizáveis (MÓDULOS)
    │   ├── header.js          → Componente de cabeçalho
    │   ├── menu.js            → Componente de menu de navegação
    │   ├── buttons.js         → Componente de botões padrão
    │   ├── index.js           → Classe principal que unifica componentes
    │   └── README.md          → Documentação dos componentes
    │
    ├── utils.js               → Funções utilitárias (Toast, DataManager, Validator)
    ├── auth.js                → Gerenciamento de autenticação (login, registro, 2FA)
    ├── chamados.js            → Gerenciamento de chamados técnicos
    ├── admin.js               → Funcionalidades do painel administrativo
    ├── ui.js                  → Funções de UI e animações
    ├── navigation.js          → Sistema de navegação entre páginas
    ├── components.js          → Arquivo principal de componentes (compatibilidade)
    └── main.js                → Inicialização e funções globais
```

## 📋 Descrição Detalhada dos Arquivos

### 📄 Arquivos HTML

#### `index.html`
**Função:** Página inicial do sistema
- Tela de login e cadastro
- Verificação 2FA (código SMS simulado)
- Validação de formulários
- Redirecionamento baseado no tipo de usuário

#### `dashboard.html`
**Função:** Dashboard principal do solicitante (cliente)
- Estatísticas de chamados (Recentes, Em Andamento, Concluídos)
- Lista de chamados recentes
- Busca e filtros
- Navegação para outras páginas

#### `novo-chamado.html`
**Função:** Formulário para criar novo chamado técnico
- Seleção de tipo de serviço (Hardware/Software)
- Descrição do problema
- Upload de anexos (simulado)
- Geração de protocolo

#### `detalhe.html`
**Função:** Visualização detalhada de um chamado
- Informações completas do chamado
- Histórico de ações
- Observações do técnico
- Ações: Cancelar, Enviar Feedback

#### `tecnico.html`
**Função:** Dashboard do técnico/prestador
- Lista de chamados disponíveis
- Chamados em andamento
- Ações: Aceitar, Registrar Observação, Finalizar

#### `admin.html`
**Função:** Painel administrativo
- Relatórios e estatísticas
- Gráficos de chamados por tipo
- Tabela de todos os chamados
- Exportação de relatórios (TXT, CSV, PDF)

#### `perfil.html`
**Função:** Gerenciamento de perfil do usuário
- Edição de dados pessoais
- Alteração de senha
- Exclusão de conta (com confirmação)

---

### 📁 Pasta `css/`

#### `style.css`
**Função:** Arquivo principal de estilos
- Variáveis CSS (cores, sombras, transições)
- Estilos de autenticação
- Estilos do dashboard
- Componentes (cards, botões, modais)
- Responsividade (mobile, tablet, desktop)
- Animações e transições

**Seções principais:**
- `:root` → Variáveis CSS globais
- `.auth-container` → Estilos da tela de login
- `.dashboard-header` → Cabeçalho do sistema
- `.nav-menu` → Menu de navegação
- `.card` → Cards de conteúdo
- `.btn` → Botões padronizados
- `.modal` → Modais e diálogos
- `@media` → Regras responsivas

---

### 📁 Pasta `js/`

#### 📁 `js/components/` - Componentes Modulares

##### `header.js`
**Função:** Componente de cabeçalho reutilizável
- Cria HTML do cabeçalho com logo e informações do usuário
- Renderiza o cabeçalho na página
- Atualiza informações do usuário dinamicamente

**Classes e Métodos:**
- `HeaderComponent.create(user)` → Retorna HTML do cabeçalho
- `HeaderComponent.render(user, targetSelector)` → Renderiza na página
- `HeaderComponent.updateUserInfo(user)` → Atualiza dados do usuário

##### `menu.js`
**Função:** Componente de menu de navegação
- Cria menu baseado no tipo de usuário
- Gerencia menu hamburguer para mobile
- Destaque da página atual

**Classes e Métodos:**
- `MenuComponent.getMenuItems(userType)` → Retorna itens do menu
- `MenuComponent.create(userType, currentPage)` → Retorna HTML do menu
- `MenuComponent.render(userType, currentPage)` → Renderiza na página
- `MenuComponent.initMobileMenu()` → Inicializa menu mobile

##### `buttons.js`
**Função:** Componente de botões padronizados
- Cria botões com diferentes tipos e estados
- Gerencia estados de loading
- Botões pré-configurados (Voltar, Cancelar, Salvar, Sair)

**Classes e Métodos:**
- `ButtonComponent.create(text, type, onClick, options)` → Cria botão genérico
- `ButtonComponent.createBackButton()` → Botão "Voltar"
- `ButtonComponent.createCancelButton()` → Botão "Cancelar"
- `ButtonComponent.createSaveButton()` → Botão "Salvar"
- `ButtonComponent.setLoading(button)` → Adiciona estado loading
- `ButtonComponent.removeLoading(button)` → Remove estado loading

##### `index.js`
**Função:** Classe principal que unifica todos os componentes
- Interface única para usar todos os componentes
- Métodos de conveniência
- Inicialização automática

**Classes e Métodos:**
- `Components.renderLayout(user, currentPage)` → Renderiza tudo de uma vez
- `Components.handleLogout()` → Faz logout com confirmação
- `Components.confirmAction()` → Modal de confirmação

#### 📄 Arquivos JavaScript Principais

##### `utils.js`
**Função:** Funções utilitárias globais
- **Toast:** Sistema de notificações (sucesso, erro, aviso, info)
- **DataManager:** Gerenciamento de localStorage (get, set, remove)
- **Validator:** Validação de formulários (email, CPF, telefone, etc.)

##### `auth.js`
**Função:** Gerenciamento de autenticação
- Login de usuários
- Registro de novos usuários
- Verificação 2FA (código SMS simulado)
- Logout
- Persistência de sessão

**Classes:**
- `AuthManager` → Gerencia todo o fluxo de autenticação

##### `chamados.js`
**Função:** Gerenciamento de chamados técnicos
- Criar novos chamados
- Listar chamados por usuário
- Atualizar status de chamados
- Registrar observações
- Finalizar chamados
- Cancelar chamados
- Histórico de ações

**Classes:**
- `ChamadosManager` → Gerencia todas as operações de chamados

##### `admin.js`
**Função:** Funcionalidades do painel administrativo
- Estatísticas gerais
- Relatórios de chamados
- Gráficos por tipo de serviço
- Exportação de relatórios (TXT, CSV, PDF)

**Classes:**
- `AdminManager` → Gerencia funcionalidades administrativas

##### `ui.js`
**Função:** Funções de UI e animações
- Mensagens de feedback
- Estados de loading
- Animações (shake, fade, scroll)
- Validação de formulários
- Formatação de dados

**Classes:**
- `UI` → Funções estáticas de interface

##### `navigation.js`
**Função:** Sistema de navegação
- Renderização automática de menu
- Botões "Voltar" automáticos
- Estados de loading em formulários
- Breadcrumbs

**Classes:**
- `NavigationManager` → Gerencia navegação entre páginas

##### `components.js`
**Função:** Arquivo principal de componentes (compatibilidade)
- Mantém compatibilidade com código existente
- Usa componentes modulares quando disponíveis
- Fallbacks para funcionalidades básicas

##### `main.js`
**Função:** Inicialização e funções globais
- Inicialização de dados padrão
- Verificação de autenticação
- Redirecionamento por tipo de usuário
- Função de logout global
- Atualização de informações do usuário

## 🔄 Fluxo de Carregamento

### Ordem de Carregamento dos Scripts

```html
<!-- 1. Utilitários base -->
<script src="js/utils.js"></script>
<script src="js/auth.js"></script>

<!-- 2. Componentes modulares (ordem importa) -->
<script src="js/components/header.js"></script>
<script src="js/components/menu.js"></script>
<script src="js/components/buttons.js"></script>
<script src="js/components/index.js"></script>

<!-- 3. Componentes principais (compatibilidade) -->
<script src="js/components.js"></script>

<!-- 4. Módulos de funcionalidade -->
<script src="js/ui.js"></script>
<script src="js/chamados.js"></script>
<script src="js/admin.js"></script>
<script src="js/navigation.js"></script>

<!-- 5. Inicialização -->
<script src="js/main.js"></script>
```

## 📝 Convenções de Código

### Nomenclatura
- **Classes:** PascalCase (ex: `HeaderComponent`)
- **Métodos:** camelCase (ex: `renderLayout`)
- **Variáveis:** camelCase (ex: `userName`)
- **Constantes:** UPPER_SNAKE_CASE (ex: `MAX_LENGTH`)

### Comentários
- **JSDoc:** Todos os métodos públicos têm comentários JSDoc
- **Explicações:** Comentários inline explicam lógica complexa
- **Seções:** Comentários de seção organizam código relacionado

### Organização
- **Um arquivo = Uma responsabilidade**
- **Componentes modulares = Reutilizáveis**
- **Separação de concerns = Manutenção fácil**

## 🎯 Como Adicionar Novos Componentes

1. Crie um novo arquivo em `js/components/`
2. Defina uma classe estática com métodos públicos
3. Documente com JSDoc
4. Exporte para `window` para uso global
5. Adicione ao `components/index.js` se necessário
6. Atualize este README

## 📚 Recursos Adicionais

- Veja `js/components/README.md` para documentação detalhada dos componentes
- Veja `README.md` na raiz para visão geral do projeto
- Comentários inline explicam cada linha de código importante

