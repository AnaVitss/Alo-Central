# 🔧 Solução de Problemas - Alô Central React

## ❌ Erro: "ERR_CONNECTION_REFUSED" ou "Não é possível acessar esse site"

### Solução 1: Verificar se o servidor está rodando

1. **Abra o terminal/PowerShell na pasta do projeto**
2. **Execute o comando:**
```bash
npm run dev
```

3. **Aguarde a mensagem:**
```
  VITE v5.x.x  ready in xxx ms

  ➜  Local:   http://localhost:3000/
  ➜  Network: use --host to expose
```

4. **Acesse:** `http://localhost:3000`

### Solução 2: Verificar se as dependências estão instaladas

```bash
# Verificar se node_modules existe
# Se não existir, execute:
npm install
```

### Solução 3: Verificar se a porta 3000 está livre

Se a porta 3000 estiver em uso, o Vite tentará usar outra porta (3001, 3002, etc.)

**Verifique a mensagem no terminal** para ver qual porta está sendo usada.

### Solução 4: Limpar cache e reinstalar

```bash
# Limpar tudo
rm -rf node_modules package-lock.json

# Reinstalar
npm install

# Iniciar novamente
npm run dev
```

### Solução 5: Verificar se o Node.js está instalado

```bash
node --version
npm --version
```

Se não aparecer versões, instale o Node.js de: https://nodejs.org/

## ✅ Verificação Rápida

1. ✅ Node.js instalado? (`node --version`)
2. ✅ Dependências instaladas? (`Test-Path node_modules`)
3. ✅ Servidor rodando? (`npm run dev` em execução)
4. ✅ Porta correta? (verificar mensagem no terminal)

## 🚀 Comandos Úteis

```bash
# Instalar dependências
npm install

# Iniciar servidor de desenvolvimento
npm run dev

# Build para produção
npm run build

# Verificar erros
npm run lint
```

## 📝 Nota Importante

- O servidor precisa estar **rodando** para acessar o site
- Mantenha o terminal aberto enquanto usa o sistema
- Para parar o servidor, pressione `Ctrl + C` no terminal

