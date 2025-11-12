# Alô Central - Versão React

Sistema de Gestão de Chamados Técnicos migrado para React com design moderno e código organizado.

## 🚀 Instalação

```bash
# Instalar dependências
npm install

# Iniciar servidor de desenvolvimento
npm run dev

# Build para produção
npm run build

# Preview da build
npm run preview
```

## 📁 Estrutura do Projeto

```
src/
├── components/       # Componentes reutilizáveis
│   ├── Layout.jsx
│   └── ProtectedRoute.jsx
├── context/          # Context API (Estado global)
│   ├── AuthContext.jsx
│   └── ChamadosContext.jsx
├── pages/            # Páginas/Views
│   ├── Login.jsx
│   ├── Dashboard.jsx
│   ├── NovoChamado.jsx
│   ├── DetalheChamado.jsx
│   ├── Tecnico.jsx
│   ├── Admin.jsx
│   └── Perfil.jsx
├── styles/           # Estilos CSS
│   ├── global.css
│   └── components.css
├── utils/            # Utilitários
│   ├── storage.js
│   ├── toast.js
│   └── initData.js
├── App.jsx           # Componente principal com rotas
└── main.jsx          # Ponto de entrada
```

## 🎯 Funcionalidades

- ✅ Autenticação com verificação SMS
- ✅ Dashboard por tipo de usuário
- ✅ Criação e gestão de chamados
- ✅ Sistema de busca e filtros
- ✅ Design responsivo e moderno
- ✅ Estado gerenciado com Context API
- ✅ localStorage para persistência

## 👥 Contas de Teste

- **Cliente**: `solicitante@teste.com` / `123456`
- **Técnico**: `prestador@teste.com` / `123456`
- **Admin**: `admin@teste.com` / `123456`

## 🔧 Tecnologias

- React 18
- React Router DOM 6
- Vite
- CSS Modules
- Context API

