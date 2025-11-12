# 📋 Módulo de Gerenciamento de Usuários - Alô Central

Este documento descreve o módulo completo de gerenciamento de usuários implementado no sistema.

## 🎯 Funcionalidades Implementadas

### 1. Inicialização Automática de Usuários Base
- **Função**: `inicializarUsuariosBase()`
- **Localização**: `src/utils/usuarios.js`
- **Descrição**: Cria automaticamente os 3 usuários iniciais no primeiro acesso ao sistema
- **Usuários Criados**:
  - **Lívia de Queiroz** (Solicitante) - `solicitante@teste.com` / `123456`
  - **Sofia Natali** (Prestador) - `prestador@teste.com` / `123456`
  - **Admin Ana Vitória** (Admin) - `admin@teste.com` / `123456`

### 2. Operações CRUD Completas

#### Listar Usuários
- **Função**: `listarUsuarios()`
- **Retorno**: Array de todos os usuários cadastrados
- **Uso**: Utilizada na página Admin para exibir lista de usuários

#### Criar Usuário
- **Função**: `criarUsuario(dadosUsuario)`
- **Parâmetros**:
  - `name` (obrigatório): Nome completo
  - `email` (obrigatório): E-mail único
  - `password` (obrigatório): Senha (mínimo 4 caracteres)
  - `type` (obrigatório): Tipo de usuário ('solicitante', 'prestador', 'admin')
  - `cpf` (opcional): CPF
  - `phone` (opcional): Telefone
  - `address` (opcional): Endereço
  - `serviceType` (opcional): Especialidade (para técnicos)
- **Validações**:
  - E-mail único
  - Senha mínima de 4 caracteres
  - Especialidade obrigatória para técnicos
- **Feedback**: Toast de sucesso/erro

#### Editar Usuário
- **Função**: `editarUsuario(id, novosDados)`
- **Permissões**:
  - Admin pode editar qualquer usuário
  - Usuário pode editar apenas seu próprio perfil
- **Validações**:
  - E-mail único (se alterado)
  - Preserva dados não alterados
- **Atualização**: localStorage e sessão (se for o próprio perfil)

#### Excluir Usuário
- **Função**: `excluirUsuario(id)`
- **Permissões**: Apenas admin
- **Validações**:
  - Não permite excluir a si mesmo
  - Não permite excluir usuários com chamados abertos
- **Feedback**: Confirmação modal + Toast

#### Atualizar Perfil Logado
- **Função**: `atualizarPerfilLogado(dados)`
- **Descrição**: Atualiza o perfil do usuário logado
- **Recursos**: Atualiza localStorage e sessão automaticamente

#### Alterar Senha
- **Função**: `alterarSenha(id, novaSenha, senhaAtual)`
- **Validações**:
  - Senha mínima de 4 caracteres
  - Verifica senha atual (para próprio perfil)
  - Admin pode alterar qualquer senha

### 3. Busca e Filtragem
- **Busca por**: Nome, E-mail, Tipo, Telefone
- **Implementação**: Filtro em tempo real na página Admin
- **Interface**: Campo de busca na lista de usuários

### 4. Componentes Visuais

#### Modal de Usuário
- **Componente**: `ModalUsuario.jsx`
- **Funcionalidades**:
  - Criar novo usuário
  - Editar usuário existente
  - Validação de formulário
  - Seleção de tipo de usuário
  - Seleção de especialidade (para técnicos)
- **Validações**:
  - Campos obrigatórios
  - E-mail válido
  - Senha mínima
  - Especialidade para técnicos

#### Página de Perfil
- **Componente**: `Perfil.jsx`
- **Funcionalidades**:
  - Editar dados pessoais
  - Alterar senha (opcional)
  - Excluir conta
- **Validações**:
  - Confirmação de senha
  - Validação de campos

## 📁 Estrutura de Arquivos

```
src/
├── utils/
│   ├── usuarios.js          # Módulo principal de usuários
│   ├── auth.js              # Autenticação (atualizado)
│   └── initData.js          # Inicialização (atualizado)
├── components/
│   └── ModalUsuario.jsx     # Modal de criar/editar usuário
├── pages/
│   ├── Admin.jsx            # Página admin (atualizada)
│   └── Perfil.jsx           # Página de perfil (atualizada)
└── docs/
    └── MODULO_USUARIOS.md   # Esta documentação
```

## 🔧 Funções do Módulo

### `src/utils/usuarios.js`

```javascript
// Inicialização
inicializarUsuariosBase() → boolean

// Listagem
listarUsuarios() → Array<Usuario>
buscarUsuarioPorId(id) → Usuario | null
buscarUsuarioPorEmail(email) → Usuario | null

// CRUD
criarUsuario(dadosUsuario) → Usuario | null
editarUsuario(id, novosDados) → boolean
excluirUsuario(id) → boolean
atualizarPerfilLogado(dados) → boolean
alterarSenha(id, novaSenha, senhaAtual) → boolean
```

## 📊 Estrutura de Dados

### Usuário (localStorage: `usuarios`)
```javascript
{
  id: number,                    // ID único
  name: string,                  // Nome completo
  nome: string,                  // Nome (compatibilidade)
  email: string,                 // E-mail único
  password: string,              // Senha
  senha: string,                 // Senha (compatibilidade)
  type: string,                  // 'solicitante' | 'prestador' | 'admin'
  tipo: string,                  // Tipo (compatibilidade)
  cpf: string,                   // CPF
  phone: string,                 // Telefone
  address: string,               // Endereço
  serviceType: string | null     // Especialidade (apenas técnicos)
}
```

## 🎨 Interface do Usuário

### Página Admin - Gerenciamento de Usuários
- **Tab**: "👥 Usuários"
- **Funcionalidades**:
  - Lista todos os usuários (exceto o logado)
  - Busca em tempo real
  - Botão "➕ Novo Usuário"
  - Botões "✏️ Editar" e "🗑️ Excluir" por usuário
  - Exibição de: Nome, E-mail, Tipo, Telefone, CPF

### Página de Perfil
- **Funcionalidades**:
  - Edição de dados pessoais
  - Alteração de senha (opcional)
  - Exclusão de conta
  - Visualização de especialidade (técnicos)

## 🔒 Permissões e Segurança

### Admin
- ✅ Criar usuários
- ✅ Editar qualquer usuário
- ✅ Excluir usuários (exceto a si mesmo)
- ✅ Alterar senha de qualquer usuário
- ✅ Ver todos os usuários

### Usuário (Cliente/Técnico)
- ✅ Editar próprio perfil
- ✅ Alterar própria senha
- ✅ Excluir própria conta
- ❌ Não pode editar outros usuários
- ❌ Não pode excluir outros usuários

## 🧪 Testes Manuais

### 1. Inicialização de Usuários Base
1. Limpar localStorage
2. Recarregar a página
3. Verificar se os 3 usuários foram criados
4. Fazer login com um dos usuários base

### 2. Criar Usuário (Admin)
1. Fazer login como admin
2. Ir para "👥 Usuários"
3. Clicar em "➕ Novo Usuário"
4. Preencher formulário
5. Salvar
6. Verificar se usuário aparece na lista

### 3. Editar Usuário (Admin)
1. Fazer login como admin
2. Ir para "👥 Usuários"
3. Clicar em "✏️ Editar" em um usuário
4. Alterar dados
5. Salvar
6. Verificar se alterações foram salvas

### 4. Excluir Usuário (Admin)
1. Fazer login como admin
2. Ir para "👥 Usuários"
3. Clicar em "🗑️ Excluir" em um usuário
4. Confirmar exclusão
5. Verificar se usuário foi removido

### 5. Editar Próprio Perfil
1. Fazer login
2. Ir para "Perfil"
3. Alterar dados
4. Salvar
5. Verificar se alterações foram salvas

### 6. Alterar Senha
1. Fazer login
2. Ir para "Perfil"
3. Preencher "Nova Senha" e "Confirmar Nova Senha"
4. Salvar
5. Fazer logout e login com nova senha

### 7. Validações
- Tentar criar usuário com e-mail duplicado
- Tentar criar usuário sem campos obrigatórios
- Tentar excluir usuário com chamados abertos
- Tentar excluir a si mesmo (admin)

## 🚀 Como Usar

### Criar Usuário (Admin)
```javascript
import { criarUsuario } from '../utils/usuarios';

const novoUsuario = criarUsuario({
  name: 'João Silva',
  email: 'joao@example.com',
  password: '123456',
  type: 'solicitante',
  cpf: '123.456.789-00',
  phone: '(11) 99999-9999',
  address: 'Rua Exemplo, 123'
});
```

### Editar Usuário
```javascript
import { editarUsuario } from '../utils/usuarios';

const sucesso = editarUsuario(1, {
  name: 'João Silva Atualizado',
  phone: '(11) 88888-8888'
});
```

### Excluir Usuário
```javascript
import { excluirUsuario } from '../utils/usuarios';

const sucesso = excluirUsuario(1);
```

### Atualizar Perfil
```javascript
import { atualizarPerfilLogado } from '../utils/usuarios';

const sucesso = atualizarPerfilLogado({
  name: 'Meu Nome Atualizado',
  phone: '(11) 77777-7777'
});
```

## 📝 Notas Técnicas

1. **Compatibilidade**: O módulo mantém compatibilidade com estruturas antigas (`name`/`nome`, `password`/`senha`, `type`/`tipo`)

2. **Cache**: O cache é limpo automaticamente após operações de escrita

3. **Validações**: Todas as validações são realizadas antes de salvar no localStorage

4. **Feedback**: Todas as operações exibem feedback visual (Toast)

5. **Sessão**: A sessão é atualizada automaticamente quando o usuário edita seu próprio perfil

6. **IDs**: IDs são gerados automaticamente usando `gerarId()` do módulo `storage`

## ✅ Checklist de Implementação

- [x] Inicialização automática de usuários base
- [x] Função `listarUsuarios()`
- [x] Função `criarUsuario()`
- [x] Função `editarUsuario()`
- [x] Função `excluirUsuario()`
- [x] Função `atualizarPerfilLogado()`
- [x] Função `alterarSenha()`
- [x] Modal de criar/editar usuário
- [x] Página Admin com gerenciamento de usuários
- [x] Página de Perfil atualizada
- [x] Validações completas
- [x] Feedback visual (Toasts)
- [x] Permissões e segurança
- [x] Busca e filtragem
- [x] Documentação

---

**Status**: ✅ Implementação Completa
**Data**: 2024
**Versão**: 1.0.0

