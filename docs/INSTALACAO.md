# 🚀 Guia de Instalação - Alô Central React

## Pré-requisitos

- Node.js 16+ instalado
- npm ou yarn

## Instalação

1. **Instalar dependências:**
```bash
npm install
```

2. **Iniciar servidor de desenvolvimento:**
```bash
npm run dev
```

3. **Acessar o sistema:**
   - O sistema abrirá automaticamente em `http://localhost:3000`
   - Ou acesse manualmente no navegador

## 📋 Contas de Teste

### Cliente (Solicitante)
- **Email:** `solicitante@teste.com`
- **Senha:** `123456`
- **Código SMS:** `123456`

### Técnico (Prestador)
- **Email:** `prestador@teste.com`
- **Senha:** `123456`
- **Código SMS:** `123456`

### Administrador
- **Email:** `admin@teste.com`
- **Senha:** `123456`
- **Código SMS:** `123456`

## 🎯 Funcionalidades

### Cliente
- ✅ Criar novos chamados
- ✅ Visualizar seus chamados
- ✅ Buscar e filtrar chamados
- ✅ Enviar feedback
- ✅ Editar perfil

### Técnico
- ✅ Ver chamados disponíveis
- ✅ Aceitar chamados
- ✅ Registrar observações
- ✅ Finalizar chamados
- ✅ Buscar e filtrar chamados

### Administrador
- ✅ Ver todos os chamados
- ✅ Relatórios e estatísticas
- ✅ Exportar relatórios
- ✅ Buscar e filtrar chamados

## 🛠️ Comandos Disponíveis

```bash
# Desenvolvimento
npm run dev

# Build para produção
npm run build

# Preview da build
npm run preview

# Lint (verificar código)
npm run lint
```

## 📁 Estrutura do Projeto

```
src/
├── components/      # Componentes reutilizáveis
├── context/         # Context API (estado global)
├── pages/           # Páginas/Views
├── styles/          # Estilos CSS
├── utils/           # Utilitários
├── App.jsx          # Componente principal
└── main.jsx         # Ponto de entrada
```

## 🔧 Tecnologias Utilizadas

- **React 18** - Biblioteca UI
- **React Router DOM 6** - Roteamento
- **Vite** - Build tool
- **Context API** - Gerenciamento de estado
- **localStorage** - Persistência de dados

## 💡 Dicas

- Os dados são salvos no `localStorage` do navegador
- Para limpar todos os dados, use `localStorage.clear()` no console
- O código SMS de teste é sempre `123456`
- Todas as mudanças são refletidas imediatamente

## 🐛 Solução de Problemas

### Erro ao instalar dependências
```bash
# Limpar cache e reinstalar
rm -rf node_modules package-lock.json
npm install
```

### Porta já em uso
```bash
# Vite usa porta 3000 por padrão
# Altere em vite.config.js se necessário
```

### Dados não aparecem
- Verifique o console do navegador (F12)
- Limpe o localStorage e recarregue
- Os dados padrão serão criados automaticamente

