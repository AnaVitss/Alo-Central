# 📘 COMO USAR OS COMPONENTES REUTILIZÁVEIS

Este guia explica como usar os componentes modulares do sistema Alô Central.

## 🎯 Estrutura dos Componentes

Os componentes estão organizados na pasta `js/components/`:

```
js/components/
├── header.js    → Cabeçalho do sistema
├── menu.js      → Menu de navegação
├── buttons.js   → Botões padronizados
└── index.js     → Classe principal unificada
```

## 🚀 Uso Básico

### 1. Renderizar Layout Completo

Para renderizar cabeçalho e menu automaticamente em uma página:

```javascript
// Carrega dados do usuário do localStorage
const user = JSON.parse(localStorage.getItem('usuarioLogado'));

// Obtém a página atual
const currentPage = window.location.pathname.split('/').pop();

// Renderiza tudo de uma vez
Components.renderLayout(user, currentPage);
```

### 2. Usar Componentes Individuais

#### Cabeçalho (Header)

```javascript
// Apenas criar o HTML (sem renderizar)
const headerHTML = HeaderComponent.create(user);

// Renderizar diretamente na página
HeaderComponent.render(user);

// Atualizar informações do usuário
HeaderComponent.updateUserInfo(updatedUser);
```

#### Menu de Navegação

```javascript
// Criar HTML do menu
const menuHTML = MenuComponent.create('solicitante', 'dashboard.html');

// Renderizar na página
MenuComponent.render('solicitante', 'dashboard.html');

// Obter itens do menu para um tipo de usuário
const items = MenuComponent.getMenuItems('admin');
```

#### Botões

```javascript
// Botão genérico
const btn = ButtonComponent.create(
    'Salvar',           // Texto
    'primary',          // Tipo
    'salvarDados()',    // Ação ao clicar
    {
        icon: '💾',     // Ícone opcional
        loading: false, // Estado de loading
        disabled: false // Se está desabilitado
    }
);

// Botões pré-configurados
const voltarBtn = ButtonComponent.createBackButton();
const cancelarBtn = ButtonComponent.createCancelButton();
const salvarBtn = ButtonComponent.createSaveButton('salvar()', false);
const sairBtn = ButtonComponent.createLogoutButton();

// Gerenciar estado de loading
ButtonComponent.setLoading('#meuBotao');
ButtonComponent.removeLoading('#meuBotao');
```

## 📝 Exemplos Práticos

### Exemplo 1: Página com Layout Completo

```javascript
document.addEventListener('DOMContentLoaded', () => {
    // Carrega usuário
    const user = JSON.parse(localStorage.getItem('usuarioLogado'));
    const currentPage = 'dashboard.html';
    
    // Renderiza cabeçalho e menu
    Components.renderLayout(user, currentPage);
    
    // Resto da lógica da página...
});
```

### Exemplo 2: Atualizar Cabeçalho Após Editar Perfil

```javascript
// Após salvar alterações no perfil
function atualizarPerfil() {
    // ... código para salvar ...
    
    // Atualiza o cabeçalho com novos dados
    const updatedUser = {
        name: document.getElementById('perfilName').value,
        email: document.getElementById('perfilEmail').value
    };
    
    HeaderComponent.updateUserInfo(updatedUser);
}
```

### Exemplo 3: Criar Botão Dinâmico em Formulário

```javascript
// Adiciona botão "Salvar" com loading
const form = document.getElementById('meuFormulario');
const btnContainer = document.createElement('div');
btnContainer.className = 'form-actions';

// Cria botão com estado de loading
btnContainer.innerHTML = ButtonComponent.create(
    'Salvar Alterações',
    'primary',
    'salvarFormulario()',
    {
        icon: '💾',
        id: 'btnSalvar'
    }
);

form.appendChild(btnContainer);

// Ao submeter, ativa loading
form.addEventListener('submit', () => {
    ButtonComponent.setLoading('#btnSalvar');
});
```

### Exemplo 4: Menu Customizado

```javascript
// Cria menu apenas com alguns itens
const customItems = [
    { href: 'dashboard.html', icon: '🏠', label: 'Início', id: 'nav-home' },
    { href: 'perfil.html', icon: '👤', label: 'Perfil', id: 'nav-perfil' }
];

// Renderiza manualmente
const menuHTML = `
    <nav class="nav-menu">
        <ul class="nav-list">
            ${customItems.map(item => MenuComponent.createMenuItem(item)).join('')}
        </ul>
    </nav>
`;
```

## 🔧 Métodos Disponíveis

### HeaderComponent

| Método | Descrição | Parâmetros | Retorno |
|--------|-----------|------------|---------|
| `create(user)` | Cria HTML do cabeçalho | `user`: objeto com dados do usuário | `string` (HTML) |
| `render(user, target)` | Renderiza cabeçalho na página | `user`: dados do usuário, `target`: seletor CSS | `void` |
| `updateUserInfo(user)` | Atualiza informações do usuário | `user`: dados atualizados | `void` |

### MenuComponent

| Método | Descrição | Parâmetros | Retorno |
|--------|-----------|------------|---------|
| `getMenuItems(userType)` | Retorna itens do menu | `userType`: 'solicitante', 'prestador' ou 'admin' | `Array` |
| `create(userType, currentPage)` | Cria HTML do menu | `userType`: tipo de usuário, `currentPage`: página atual | `string` (HTML) |
| `render(userType, currentPage)` | Renderiza menu na página | `userType`: tipo de usuário, `currentPage`: página atual | `void` |
| `initMobileMenu()` | Inicializa menu mobile | Nenhum | `void` |

### ButtonComponent

| Método | Descrição | Parâmetros | Retorno |
|--------|-----------|------------|---------|
| `create(text, type, onClick, options)` | Cria botão genérico | `text`: texto, `type`: tipo, `onClick`: ação, `options`: opções | `string` (HTML) |
| `createBackButton(action)` | Cria botão "Voltar" | `action`: ação customizada (opcional) | `string` (HTML) |
| `createCancelButton(onClick)` | Cria botão "Cancelar" | `onClick`: ação ao clicar | `string` (HTML) |
| `createSaveButton(onClick, loading)` | Cria botão "Salvar" | `onClick`: ação, `loading`: se está em loading | `string` (HTML) |
| `setLoading(button)` | Adiciona estado loading | `button`: seletor ou elemento | `void` |
| `removeLoading(button)` | Remove estado loading | `button`: seletor ou elemento | `void` |

### Components (Classe Principal)

| Método | Descrição | Parâmetros | Retorno |
|--------|-----------|------------|---------|
| `renderLayout(user, currentPage)` | Renderiza cabeçalho + menu | `user`: dados do usuário, `currentPage`: página atual | `void` |
| `renderHeader(user)` | Renderiza apenas cabeçalho | `user`: dados do usuário | `void` |
| `renderMenu(userType, currentPage)` | Renderiza apenas menu | `userType`: tipo de usuário, `currentPage`: página atual | `void` |
| `createButton(...)` | Cria botão (wrapper) | Mesmos parâmetros de ButtonComponent.create | `string` (HTML) |
| `handleLogout()` | Faz logout com confirmação | Nenhum | `void` |
| `confirmAction(message, onConfirm, title)` | Modal de confirmação | `message`: mensagem, `onConfirm`: função, `title`: título | `void` |

## 💡 Dicas e Boas Práticas

1. **Sempre carregue os scripts na ordem correta:**
   ```html
   <!-- 1. Componentes individuais -->
   <script src="js/components/header.js"></script>
   <script src="js/components/menu.js"></script>
   <script src="js/components/buttons.js"></script>
   <script src="js/components/index.js"></script>
   
   <!-- 2. Arquivo principal (compatibilidade) -->
   <script src="js/components.js"></script>
   ```

2. **Use `Components.renderLayout()` para renderizar tudo de uma vez:**
   - Mais simples e rápido
   - Garante consistência
   - Inicializa menu mobile automaticamente

3. **Atualize o cabeçalho após mudanças no perfil:**
   ```javascript
   HeaderComponent.updateUserInfo(updatedUser);
   ```

4. **Use botões pré-configurados quando possível:**
   - `createBackButton()` → Botão voltar
   - `createCancelButton()` → Botão cancelar
   - `createSaveButton()` → Botão salvar
   - Garante consistência visual

5. **Gerencie estados de loading:**
   ```javascript
   // Ao iniciar ação
   ButtonComponent.setLoading('#meuBotao');
   
   // Ao finalizar
   ButtonComponent.removeLoading('#meuBotao');
   ```

## 🐛 Solução de Problemas

### O menu não aparece
- Verifique se os scripts estão carregados na ordem correta
- Confirme que `MenuComponent.render()` foi chamado
- Verifique se o usuário tem `type` definido

### Botões não funcionam
- Verifique se o `onClick` está como string ou função
- Confirme que o elemento foi inserido no DOM antes de usar
- Verifique o console do navegador para erros

### Cabeçalho não atualiza
- Use `HeaderComponent.updateUserInfo()` após mudanças
- Confirme que os IDs `userAvatar` e `userName` existem na página

## 📚 Documentação Adicional

- Veja `js/components/README.md` para documentação detalhada
- Veja `ESTRUTURA_PROJETO.md` para visão geral do projeto
- Comentários inline explicam cada linha de código

