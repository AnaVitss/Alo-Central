# Alô Central - Sistema de Gestão de Chamados Técnicos

Sistema web moderno de gestão de chamados técnicos desenvolvido com React, com design fluído e totalmente responsivo.

## 🎨 Características

- **Design Moderno**: Interface limpa e intuitiva com tema azul e branco
- **Totalmente Responsivo**: Funciona perfeitamente em desktop, tablet e mobile
- **Navegação Fluída**: Transições suaves entre páginas com React Router
- **Protótipo Funcional**: Simula todas as principais funcionalidades do sistema
- **Código Organizado**: Estrutura modular React com componentes reutilizáveis
- **Build Moderno**: Utiliza Vite para desenvolvimento rápido e builds otimizados

## 📁 Estrutura do Projeto

```
Alô Central/
├── index.html              # Entry point do Vite
├── package.json            # Dependências e scripts
├── vite.config.js          # Configuração do Vite
├── src/
│   ├── main.jsx            # Ponto de entrada React
│   ├── App.jsx             # Componente principal e rotas
│   ├── components/         # Componentes reutilizáveis
│   │   ├── Navbar.jsx
│   │   ├── Layout.jsx
│   │   ├── HeroSection.jsx
│   │   ├── ProtectedRoute.jsx
│   │   ├── ModalFinalizarChamado.jsx
│   │   └── ModalPrecoFixo.jsx
│   ├── pages/              # Páginas da aplicação
│   │   ├── Login.jsx
│   │   ├── Dashboard.jsx
│   │   ├── NovoChamado.jsx
│   │   ├── DetalheChamado.jsx
│   │   ├── Tecnico.jsx
│   │   ├── Admin.jsx
│   │   ├── Perfil.jsx
│   │   ├── Sobre.jsx
│   │   ├── Servicos.jsx
│   │   └── Contato.jsx
│   ├── context/            # Contextos React
│   │   ├── AuthContext.jsx
│   │   └── ChamadosContext.jsx
│   ├── styles/             # Estilos CSS
│   │   ├── global.css
│   │   ├── navbar.css
│   │   ├── hero.css
│   │   ├── pages.css
│   │   ├── modal.css
│   │   ├── components.css
│   │   └── auth.css
│   └── utils/              # Utilitários
│       ├── storage.js
│       ├── toast.js
│       ├── precosFixos.js
│       └── initData.js
├── legacy/                 # Arquivos da versão antiga (não utilizados)
├── docs/                   # Documentação do projeto
├── scripts/                # Scripts de inicialização
└── README.md               # Este arquivo
```

## 🚀 Como Usar

### Pré-requisitos

- Node.js (versão 16 ou superior)
- npm ou yarn

### Instalação

1. Clone o repositório ou navegue até a pasta do projeto
2. Instale as dependências:
```bash
npm install
```

3. Inicie o servidor de desenvolvimento:
```bash
npm run dev
```

4. Acesse `http://localhost:3000` no seu navegador

### Build para Produção

```bash
npm run build
```

O build será gerado na pasta `dist/`.

### Contas de Teste

#### Solicitante
- **E-mail**: `solicitante@teste.com`
- **Senha**: `123456`

#### Prestador de Serviço
- **E-mail**: `prestador@teste.com`
- **Senha**: `123456`

#### Administrador
- **E-mail**: `admin@teste.com`
- **Senha**: `123456`

## 📋 Funcionalidades Implementadas

### 1. Login e Cadastro ✅
- Tela inicial com opção de login e cadastro
- **Verificação em duas etapas (SMS)** - código de 6 dígitos exibido na tela
- Validação de campos com mensagens de erro
- Alertas visuais para campos inválidos

### 2. Dashboard do Solicitante ✅
- Estatísticas em cards (Recentes, Em Andamento, Concluídos)
- Lista de chamados recentes
- Botão "Novo Chamado"
- Busca e filtragem de chamados

### 3. Novo Chamado ✅
- Formulário com tipo de serviço e descrição
- Validação de campos obrigatórios
- Mensagem de sucesso com número de protocolo
- Geração automática de protocolo (ex: CH-2025-001)

### 4. Detalhe do Chamado ✅
- Exibição completa das informações do chamado
- Status, tempo estimado, observações e valor
- Botão "Cancelar Chamado" (quando aplicável)
- Botão "Enviar Feedback" (quando concluído)

### 5. Painel do Técnico ✅
- Listagem de chamados pendentes/disponíveis
- Botão "Aceitar Chamado"
- Opção para registrar observações
- Alteração de status (Em Andamento → Concluído)
- Registro de tempo e valor do serviço

### 6. Painel Administrativo ✅
- Relatórios com estatísticas gerais
- Número de chamados por status
- Tempo médio de atendimento
- Chamados por tipo de serviço
- **Botão "Exportar Relatório"** (gera arquivo .txt)
- Filtros de busca (por status, tipo, solicitante)

### 7. Feedback ✅
- **Questionário de satisfação com estrelas (1-5)**
- Campo para comentários opcionais
- Mensagem "Feedback enviado com sucesso"
- Interface visual com estrelas interativas

### 8. Perfil do Usuário ✅
- Tela para editar dados pessoais
- Botão "Excluir conta" com confirmação
- Validação de campos

## 🎨 Design

- **Cores Principais**: Azul (#2563eb) e Branco (#ffffff)
- **Tipografia**: Poppins (Google Fonts)
- **Componentes**: Cards, Modais, Tabelas, Formulários
- **Animações**: Transições suaves, hover effects, toasts
- **Layout**: Centralizado, com sombras leves e bordas arredondadas

## 🔔 Sistema de Notificações (Toast)

O sistema possui notificações visuais para:
- ✅ Sucesso (verde)
- ❌ Erro (vermelho)
- ⚠️ Aviso (amarelo)
- ℹ️ Informação (azul)

## 📱 Responsividade

O design é totalmente responsivo e se adapta a:
- Desktop (1400px+)
- Tablet (768px - 1399px)
- Mobile (< 768px)

## 💾 Armazenamento

O protótipo utiliza `localStorage` do navegador para simular um banco de dados. Os dados são persistidos entre sessões e incluem:
- Usuários cadastrados
- Chamados técnicos
- Mensagens de chat
- Feedback

## 🎯 Fluxo de Navegação para Vídeo

1. **Login** → Dashboard (com verificação SMS)
2. **Criar Chamado** → Novo chamado com protocolo gerado
3. **Atualizar Status** (técnico) → Aceitar e finalizar chamado
4. **Mostrar Relatórios** (admin) → Estatísticas e exportação
5. **Finalizar com Feedback** → Questionário de satisfação

## 🔧 Tecnologias Utilizadas

- **React 18** - Biblioteca JavaScript para interfaces
- **React Router DOM** - Roteamento para aplicações React
- **Vite** - Build tool e servidor de desenvolvimento
- **CSS3** - Estilos com variáveis CSS, Flexbox e Grid
- **LocalStorage API** - Armazenamento local de dados
- **Google Fonts (Poppins)** - Tipografia

## 📝 Notas

Este é um **protótipo navegável** focado em demonstrar a interface e navegação do sistema. Não há integração com backend real - todos os dados são simulados usando localStorage.

## 🎓 Desenvolvido para

Projeto da UC Gestão e Qualidade de Software - Sistema "Alô Central" para gestão de chamados técnicos, alinhado aos Objetivos de Desenvolvimento Sustentável (ODS).

---

**Desenvolvido com ❤️ para facilitar a gestão de chamados técnicos**
