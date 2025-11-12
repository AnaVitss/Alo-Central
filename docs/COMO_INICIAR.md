# 🚀 Como Iniciar o Servidor - Alô Central

## ✅ Problema Resolvido!

O `package.json` foi corrigido e as dependências foram reinstaladas corretamente.

## 📋 Passos para Iniciar:

### 1. Abra o Terminal/PowerShell na pasta do projeto

Certifique-se de estar na pasta:
```
C:\Users\aninh\OneDrive\Documentos\Alô Central
```

### 2. Execute o comando:

```bash
npm run dev
```

### 3. Aguarde a mensagem:

Você verá algo como:
```
  VITE v5.x.x  ready in xxx ms

  ➜  Local:   http://localhost:3000/
  ➜  Network: use --host to expose
```

### 4. Acesse no navegador:

O navegador deve abrir automaticamente, ou acesse manualmente:
```
http://localhost:3000
```

## 🔧 Se ainda não funcionar:

### Verificar se o Node.js está instalado:
```bash
node --version
npm --version
```

### Reinstalar dependências:
```bash
npm install
```

### Limpar cache e reinstalar:
```bash
Remove-Item -Recurse -Force node_modules
Remove-Item package-lock.json
npm install
npm run dev
```

## 📝 Notas Importantes:

- ✅ O servidor precisa estar **rodando** para acessar o site
- ✅ Mantenha o terminal aberto enquanto usa o sistema
- ✅ Para parar o servidor, pressione `Ctrl + C` no terminal
- ✅ Se a porta 3000 estiver ocupada, o Vite usará outra porta (3001, 3002, etc.)

## 🎯 Credenciais de Teste:

- **Solicitante:**
  - Email: `solicitante@teste.com`
  - Senha: `123456`
  - Código SMS: `123456`

- **Técnico:**
  - Email: `prestador@teste.com`
  - Senha: `123456`
  - Código SMS: `123456`

- **Administrador:**
  - Email: `admin@teste.com`
  - Senha: `123456`
  - Código SMS: `123456`

## ✅ Status Atual:

- ✅ `package.json` corrigido
- ✅ Dependências instaladas
- ✅ Vite configurado
- ✅ React Router configurado
- ✅ Todos os componentes criados

O servidor deve estar funcionando agora! 🎉

