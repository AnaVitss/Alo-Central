# 📋 Guia de Testes Manuais - Alô Central

Este documento descreve os casos de teste manuais que devem ser executados para validar todas as funcionalidades do sistema.

## 🔐 Pré-requisitos

1. Inicie o servidor de desenvolvimento:
```bash
npm run dev
```

2. Acesse `http://localhost:3000`

3. Use as contas de teste:
   - **Cliente**: `solicitante@teste.com` / `123456`
   - **Técnico**: `prestador@teste.com` / `123456`
   - **Admin**: `admin@teste.com` / `123456`

## ✅ Casos de Teste

### 1. Cliente cria chamado → aparece na lista do cliente

**Passos:**
1. Faça login como cliente (`solicitante@teste.com`)
2. Clique em "Novo Chamado"
3. Preencha:
   - Tipo de Serviço: "Hardware - Troca de Componentes"
   - Prioridade: "Alta"
   - Descrição: "Computador não liga, suspeita de problema na fonte"
4. Clique em "Registrar Chamado"
5. Verifique se aparece mensagem de sucesso com protocolo
6. Verifique se o chamado aparece na lista do Dashboard

**Resultado Esperado:**
- ✅ Toast de sucesso com protocolo (ex: CH-2025-001)
- ✅ Chamado aparece na lista imediatamente
- ✅ Status mostra "Aberto"
- ✅ Protocolo está visível

---

### 2. Admin atribui chamado ao Técnico X → chamado aparece no painel do Técnico X

**Passos:**
1. Faça login como admin (`admin@teste.com`)
2. Vá para a aba "Dashboard" (lista de chamados)
3. Encontre um chamado com status "Aberto" e sem técnico atribuído
4. Clique em "Atribuir Técnico"
5. Selecione um técnico (ex: "Sofia Natali")
6. Verifique se aparece mensagem de sucesso
7. Faça logout
8. Faça login como técnico (`prestador@teste.com`)
9. Vá para a aba "Meus Chamados"

**Resultado Esperado:**
- ✅ Toast de sucesso ao atribuir
- ✅ Chamado aparece na lista do técnico
- ✅ Status muda para "Em andamento" (ou permanece "Aberto" dependendo da implementação)
- ✅ Técnico pode ver o chamado atribuído

---

### 3. Técnico inicia atendimento → status muda para "Em andamento" e cliente vê atualização

**Passos:**
1. Faça login como técnico (`prestador@teste.com`)
2. Vá para "Chamados Disponíveis" ou "Meus Chamados"
3. Clique em um chamado disponível
4. Clique em "Aceitar Chamado" (se disponível) ou "Iniciar Atendimento"
5. Verifique se o status mudou para "Em andamento"
6. Faça logout
7. Faça login como cliente (`solicitante@teste.com`)
8. Vá para o Dashboard
9. Clique no chamado que foi aceito

**Resultado Esperado:**
- ✅ Status do chamado mostra "Em andamento"
- ✅ Cliente vê a atualização sem precisar recarregar
- ✅ Histórico mostra "Chamado Aceito" ou "Status Atualizado"
- ✅ Técnico atribuído está visível

---

### 4. Técnico conclui → status "Concluído", cliente pode enviar feedback

**Passos:**
1. Faça login como técnico (`prestador@teste.com`)
2. Vá para "Meus Chamados"
3. Clique em um chamado "Em andamento"
4. Preencha os dados de finalização:
   - Tempo de Execução: "2 horas"
   - Valor Mão de Obra: "R$ 100,00"
   - Valor Peças: "R$ 50,00"
   - Valor Total: "R$ 150,00"
5. Clique em "Finalizar Chamado"
6. Verifique se o status mudou para "Concluído"
7. Faça logout
8. Faça login como cliente (`solicitante@teste.com`)
9. Vá para o Dashboard
10. Clique no chamado concluído
11. Verifique se aparece botão "Avaliar Atendimento"

**Resultado Esperado:**
- ✅ Status mostra "Concluído"
- ✅ Cliente vê o status atualizado
- ✅ Botão "Avaliar Atendimento" aparece
- ✅ Valores estão visíveis para o cliente
- ✅ Data de conclusão está registrada

---

### 5. Cliente tenta editar após concluído → operação negada

**Passos:**
1. Faça login como cliente (`solicitante@teste.com`)
2. Crie um novo chamado
3. Vá para o detalhe do chamado
4. Verifique se aparece botão "Editar Chamado" (deve aparecer se status for "Aberto")
5. Edite o chamado e salve
6. Faça logout e login como técnico
7. Conclua o chamado
8. Faça logout e login como cliente
9. Vá para o detalhe do chamado concluído
10. Tente editar o chamado

**Resultado Esperado:**
- ✅ Botão "Editar Chamado" NÃO aparece em chamados concluídos
- ✅ Se tentar editar, deve mostrar erro ou não permitir
- ✅ Apenas chamados com status "Aberto" podem ser editados

---

### 6. Logout e novo login preservam estado (dados persistidos)

**Passos:**
1. Faça login como cliente
2. Crie 2-3 chamados
3. Faça logout
4. Feche o navegador completamente
5. Abra novamente e acesse o sistema
6. Faça login novamente
7. Vá para o Dashboard

**Resultado Esperado:**
- ✅ Todos os chamados criados anteriormente estão presentes
- ✅ Dados foram salvos no localStorage
- ✅ Estado foi preservado entre sessões
- ✅ Histórico e observações estão intactos

---

### 7. Delete de usuário: testar comportamento acordado

**Passos:**
1. Faça login como admin
2. Vá para a aba "Usuários"
3. Verifique se há opção de excluir usuário
4. Tente excluir um usuário que tem chamados abertos
5. Tente excluir um usuário sem chamados

**Resultado Esperado:**
- ✅ Sistema deve bloquear exclusão se usuário tem chamados abertos
- ✅ Ou deve marcar chamados como "clienteId = null" se permitir exclusão
- ✅ Mensagem clara sobre o comportamento
- ✅ Usuários sem chamados podem ser excluídos (se implementado)

---

## 🔍 Testes Adicionais de Validação

### Teste de Sessão
1. Acesse uma página interna sem estar logado
2. Deve redirecionar para login

### Teste de Permissões
1. Cliente não deve ver chamados de outros clientes
2. Técnico só vê seus chamados atribuídos + disponíveis
3. Admin vê todos os chamados

### Teste de Observações
1. Técnico adiciona observação em um chamado
2. Cliente deve ver a observação no detalhe do chamado

### Teste de Feedback
1. Cliente avalia chamado concluído com 5 estrelas
2. Feedback deve ser salvo e visível no histórico

---

## 📝 Checklist de Validação

- [ ] Cliente pode criar chamado
- [ ] Cliente vê apenas seus chamados
- [ ] Cliente pode editar chamado aberto
- [ ] Cliente pode cancelar chamado aberto/em andamento
- [ ] Cliente pode avaliar chamado concluído
- [ ] Técnico vê chamados disponíveis
- [ ] Técnico pode aceitar chamado
- [ ] Técnico pode adicionar observações
- [ ] Técnico pode atualizar status
- [ ] Técnico pode concluir chamado
- [ ] Admin pode ver todos os chamados
- [ ] Admin pode atribuir técnico
- [ ] Admin pode ver relatórios
- [ ] Dados persistem após logout/login
- [ ] Validações de sessão funcionam
- [ ] Toasts aparecem para todas as ações
- [ ] Histórico é atualizado corretamente

---

## 🐛 Problemas Conhecidos

Se encontrar algum problema durante os testes, anote aqui:

1. **Problema**: [Descrição]
   - **Passos para reproduzir**: 
   - **Resultado esperado**: 
   - **Resultado obtido**: 

---

## ✅ Aprovação

Após executar todos os testes, marque como aprovado:

- [ ] Todos os casos de teste passaram
- [ ] Sistema está funcionando conforme especificado
- [ ] Documentação está completa

**Data do Teste**: _______________

**Testado por**: _______________

**Observações**: _______________

