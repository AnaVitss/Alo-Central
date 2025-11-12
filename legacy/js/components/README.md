# 📁 COMPONENTES REUTILIZÁVEIS

Esta pasta contém todos os componentes de interface reutilizáveis do sistema Alô Central, organizados em módulos separados para facilitar manutenção e reutilização.

## 📂 Estrutura de Arquivos

```
js/components/
├── header.js      → Componente de cabeçalho (Header)
├── menu.js        → Componente de menu de navegação
├── buttons.js     → Componente de botões padrão
├── index.js       → Classe principal que unifica todos
└── README.md      → Este arquivo (documentação)
```

## 🔧 Como Usar

### 1. Carregar os Componentes

Certifique-se de carregar os arquivos na ordem correta no HTML:

```html
<!-- Primeiro os componentes individuais -->
<script src="js/components/header.js"></script>
<script src="js/components/menu.js"></script>
<script src="js/components/buttons.js"></script>
<script src="js/components/index.js"></script>

<!-- Depois o arquivo principal (opcional, mantém compatibilidade) -->
<script src="js/components.js"></script>
```

### 2. Renderizar o Layout Completo

```javascript
// Carrega dados do usuário do localStorage
const user = JSON.parse(localStorage.getItem('usuarioLogado'));

// Obtém a página atual
const currentPage = window.location.pathname.split('/').pop();

// Renderiza cabeçalho e menu automaticamente
Components.renderLayout(user, currentPage);
```

### 3. Usar Componentes Individuais

```javascript
// Apenas o cabeçalho
HeaderComponent.render(user);

// Apenas o menu
MenuComponent.render(user.type, 'dashboard.html');

// Criar um botão
const buttonHTML = ButtonComponent.create('Salvar', 'primary', 'salvarDados()');
```

## 📖 Documentação dos Componentes

### HeaderComponent (`header.js`)

**Responsabilidade:** Criar e gerenciar o cabeçalho do sistema.

**Métodos:**
- `create(user)` - Retorna HTML do cabeçalho
- `render(user, targetSelector)` - Renderiza o cabeçalho na página
- `updateUserInfo(user)` - Atualiza informações do usuário no cabeçalho

**Exemplo:**
```javascript
HeaderComponent.render({
    name: 'João Silva',
    email: 'joao@email.com'
});
```

### MenuComponent (`menu.js`)

**Responsabilidade:** Criar e gerenciar o menu de navegação.

**Métodos:**
- `create(userType, currentPage)` - Retorna HTML do menu
- `render(userType, currentPage, targetSelector)` - Renderiza o menu
- `getMenuItems(userType)` - Retorna itens do menu para um tipo de usuário
- `initMobileMenu()` - Inicializa comportamento do menu mobile

**Exemplo:**
```javascript
MenuComponent.render('solicitante', 'dashboard.html');
```

### ButtonComponent (`buttons.js`)

**Responsabilidade:** Criar botões padronizados.

**Métodos:**
- `create(text, type, onClick, options)` - Cria botão genérico
- `createBackButton(customAction)` - Cria botão "Voltar"
- `createCancelButton(onClick)` - Cria botão "Cancelar"
- `createSaveButton(onClick, loading)` - Cria botão "Salvar"
- `createLogoutButton()` - Cria botão "Sair"
- `setLoading(button)` - Adiciona estado de loading
- `removeLoading(button)` - Remove estado de loading

**Exemplo:**
```javascript
// Botão simples
const btn = ButtonComponent.create('Clique aqui', 'primary', 'minhaFuncao()');

// Botão com ícone e loading
const btn2 = ButtonComponent.create('Salvar', 'primary', 'salvar()', {
    icon: '💾',
    loading: true
});
```

## 🎯 Padrões de Uso

### Renderização Automática

O sistema pode renderizar automaticamente os componentes quando a página carrega:

```javascript
// No final do arquivo index.js, descomente:
Components.init();
```

### Atualização Dinâmica

Para atualizar o cabeçalho quando o usuário edita seu perfil:

```javascript
// Após atualizar o perfil
const updatedUser = { name: 'Novo Nome', email: 'novo@email.com' };
HeaderComponent.updateUserInfo(updatedUser);
```

### Menu Mobile

O menu mobile é inicializado automaticamente quando `MenuComponent.render()` é chamado. Ele:
- Mostra botão hamburguer em telas < 768px
- Abre/fecha menu lateral ao clicar
- Fecha automaticamente ao clicar em um link ou fora do menu

## 🔄 Compatibilidade

O arquivo `components.js` na raiz mantém compatibilidade com código existente, mas internamente usa os componentes modulares quando disponíveis.

## 📝 Notas de Desenvolvimento

- Todos os componentes são classes estáticas (não precisam de `new`)
- Os componentes retornam HTML como string ou renderizam diretamente no DOM
- Use `Components.renderLayout()` para renderizar tudo de uma vez
- Os componentes são independentes e podem ser usados separadamente

