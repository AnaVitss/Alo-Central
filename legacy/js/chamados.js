/**
 * MÓDULO DE CHAMADOS
 * Gerencia todas as operações relacionadas a chamados técnicos
 */

class ChamadosManager {
    constructor() {
        // Carregar chamados do localStorage ou dados iniciais
        this.chamados = this.loadChamados();
        // Normalizar estrutura de dados (garantir compatibilidade)
        this.normalizeChamados();
        // Garantir que os chamados estão salvos no localStorage
        this.saveChamados();
        this.init();
    }
    
    /**
     * Normaliza a estrutura de dados dos chamados para o padrão esperado
     * Converte campos antigos (solicitanteId, prestadorId, status "Recente") 
     * para o novo padrão (clienteId, tecnicoId, status "Aberto")
     */
    normalizeChamados() {
        this.chamados = this.chamados.map(chamado => {
            // Normalizar IDs
            if (!chamado.clienteId && chamado.solicitanteId) {
                chamado.clienteId = chamado.solicitanteId;
            }
            if (!chamado.tecnicoId && chamado.prestadorId !== undefined) {
                chamado.tecnicoId = chamado.prestadorId;
            }
            
            // Normalizar status
            if (chamado.status === 'Recente' || chamado.status === 'Em Aberto') {
                chamado.status = 'Aberto';
            } else if (chamado.status === 'Em Andamento') {
                chamado.status = 'Em andamento';
            } else if (chamado.status === 'Concluído') {
                chamado.status = 'Concluído';
            }
            
            // Normalizar tipo (hardware/software)
            if (!chamado.tipo) {
                if (chamado.tipoDetalhado) {
                    chamado.tipo = chamado.tipoDetalhado.includes('Hardware') ? 'hardware' : 'software';
                } else if (chamado.tipoCategoria) {
                    chamado.tipo = chamado.tipoCategoria;
                } else {
                    chamado.tipo = 'hardware'; // padrão
                }
            }
            
            // Garantir tipoDetalhado
            if (!chamado.tipoDetalhado && chamado.tipo) {
                // Se tipo já é detalhado (contém "Hardware" ou "Software")
                if (chamado.tipo.includes('Hardware') || chamado.tipo.includes('Software')) {
                    chamado.tipoDetalhado = chamado.tipo;
                } else {
                    // Se tipo é apenas categoria, criar tipoDetalhado genérico
                    chamado.tipoDetalhado = chamado.tipo === 'hardware' ? 'Hardware - Manutenção' : 'Software - Manutenção';
                }
            }
            
            // Adicionar campos obrigatórios se não existirem
            if (!chamado.dataAbertura) {
                chamado.dataAbertura = chamado.data ? new Date(chamado.data).toISOString() : new Date().toISOString();
            }
            if (!chamado.prioridade) {
                chamado.prioridade = 'média';
            }
            if (!chamado.feedback) {
                chamado.feedback = '';
            }
            if (chamado.status === 'Concluído' && !chamado.dataConclusao) {
                chamado.dataConclusao = new Date().toISOString();
            }
            
            // Manter compatibilidade com campos antigos
            if (!chamado.solicitante && chamado.clienteId) {
                const users = DataManager.get('users') || [];
                const cliente = users.find(u => u.id === chamado.clienteId);
                if (cliente) chamado.solicitante = cliente.name;
            }
            if (!chamado.solicitanteId) chamado.solicitanteId = chamado.clienteId;
            if (chamado.tecnicoId !== undefined && !chamado.prestadorId) {
                chamado.prestadorId = chamado.tecnicoId;
            }
            
            return chamado;
        });
    }
    
    init() {
        this.setupEventListeners();
    }
    
    setupEventListeners() {
        // Filtros
        document.querySelectorAll('.filter-btn')?.forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.applyFilter(btn.dataset.filter);
            });
        });
        
        // Busca
        const searchInput = document.getElementById('searchInput');
        if (searchInput) {
            searchInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.performSearch();
                }
            });
            
            const searchBtn = document.querySelector('.search-box .btn');
            if (searchBtn) {
                searchBtn.addEventListener('click', () => this.performSearch());
            }
        }
        
        // Formulário de novo chamado
        const novoChamadoForm = document.getElementById('novoChamadoForm');
        if (novoChamadoForm) {
            novoChamadoForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.createChamado();
            });
        }
    }
    
    loadChamados() {
        // Carregar do localStorage
        const stored = DataManager.get('chamados');
        if (stored && stored.length > 0) {
            console.log('📋 Chamados carregados do localStorage:', stored.length);
            return stored;
        }
        
        console.log('📋 Nenhum chamado no localStorage, usando dados iniciais');
        
        // Dados iniciais mockados - Estrutura padronizada
        const agora = new Date();
        const ontem = new Date(agora.getTime() - 86400000);
        const doisDiasAtras = new Date(agora.getTime() - 172800000);
        
        return [
            {
                id: 1,
                clienteId: 1,
                tecnicoId: null,
                tipo: 'hardware',
                tipoDetalhado: 'Hardware - Troca de Componentes',
                descricao: 'Computador não está ligando. Suspeita de problema na fonte de energia ou HD com defeito.',
                prioridade: 'alta',
                status: 'Aberto',
                dataAbertura: agora.toISOString(),
                dataConclusao: null,
                feedback: '',
                // Campos de compatibilidade
                solicitante: 'Lívia de Queiroz',
                solicitanteId: 1,
                prestadorId: null,
                data: agora.toLocaleString('pt-BR'),
                observacoes: [],
                tempoExecucao: null,
                valor: null,
                protocolo: 'CH-2025-001',
                historico: [{
                    data: agora.toLocaleString('pt-BR'),
                    usuario: 'Lívia de Queiroz',
                    acao: 'Chamado Criado',
                    detalhes: 'Chamado CH-2025-001 criado com sucesso. Tipo: Hardware - Troca de Componentes'
                }]
            },
            {
                id: 2,
                clienteId: 1,
                tecnicoId: 2,
                tipo: 'hardware',
                tipoDetalhado: 'Hardware - Diagnóstico e Reparo',
                descricao: 'Computador não inicia. Verificar fonte de energia e componentes internos.',
                prioridade: 'alta',
                status: 'Em andamento',
                dataAbertura: ontem.toISOString(),
                dataConclusao: null,
                feedback: '',
                // Campos de compatibilidade
                solicitante: 'Lívia de Queiroz',
                solicitanteId: 1,
                prestadorId: 2,
                data: ontem.toLocaleString('pt-BR'),
                observacoes: ['Fonte de energia verificada', 'Teste de componentes iniciado'],
                tempoExecucao: null,
                valor: null,
                protocolo: 'CH-2025-002',
                historico: [{
                    data: ontem.toLocaleString('pt-BR'),
                    usuario: 'Lívia de Queiroz',
                    acao: 'Chamado Criado',
                    detalhes: 'Chamado CH-2025-002 criado com sucesso. Tipo: Hardware - Diagnóstico e Reparo'
                }, {
                    data: new Date(ontem.getTime() + 3600000).toLocaleString('pt-BR'),
                    usuario: 'Sofia Natali',
                    acao: 'Chamado Aceito',
                    detalhes: 'Técnico Sofia Natali aceitou o chamado e iniciou o atendimento.'
                }]
            },
            {
                id: 3,
                clienteId: 1,
                tecnicoId: 2,
                tipo: 'hardware',
                tipoDetalhado: 'Hardware - Limpeza e Manutenção',
                descricao: 'Computador superaquecendo e desligando sozinho. Necessário limpeza interna e troca de pasta térmica.',
                prioridade: 'média',
                status: 'Concluído',
                dataAbertura: doisDiasAtras.toISOString(),
                dataConclusao: new Date(doisDiasAtras.getTime() + 7200000).toISOString(),
                feedback: '',
                // Campos de compatibilidade
                solicitante: 'Lívia de Queiroz',
                solicitanteId: 1,
                prestadorId: 2,
                data: doisDiasAtras.toLocaleString('pt-BR'),
                observacoes: ['Limpeza completa realizada', 'Pasta térmica trocada', 'Sistema funcionando normalmente'],
                tempoExecucao: '2 horas',
                valor: 'R$ 150,00',
                protocolo: 'CH-2025-003',
                historico: [{
                    data: doisDiasAtras.toLocaleString('pt-BR'),
                    usuario: 'Lívia de Queiroz',
                    acao: 'Chamado Criado',
                    detalhes: 'Chamado CH-2025-003 criado com sucesso. Tipo: Hardware - Limpeza e Manutenção'
                }, {
                    data: new Date(doisDiasAtras.getTime() + 3600000).toLocaleString('pt-BR'),
                    usuario: 'Sofia Natali',
                    acao: 'Chamado Aceito',
                    detalhes: 'Técnico Sofia Natali aceitou o chamado e iniciou o atendimento.'
                }, {
                    data: new Date(doisDiasAtras.getTime() + 7200000).toLocaleString('pt-BR'),
                    usuario: 'Sofia Natali',
                    acao: 'Chamado Finalizado',
                    detalhes: 'Chamado concluído. Tempo de execução: 2 horas. Valor cobrado: R$ 150,00.'
                }]
            },
            {
                id: 4,
                clienteId: 1,
                tecnicoId: null,
                tipo: 'software',
                tipoDetalhado: 'Software - Instalação de Sistema',
                descricao: 'Necessário instalar Windows 10 e configurar programas básicos.',
                prioridade: 'média',
                status: 'Aberto',
                dataAbertura: agora.toISOString(),
                dataConclusao: null,
                feedback: '',
                // Campos de compatibilidade
                solicitante: 'Lívia de Queiroz',
                solicitanteId: 1,
                prestadorId: null,
                data: agora.toLocaleString('pt-BR'),
                observacoes: [],
                tempoExecucao: null,
                valor: null,
                protocolo: 'CH-2025-004',
                historico: [{
                    data: agora.toLocaleString('pt-BR'),
                    usuario: 'Lívia de Queiroz',
                    acao: 'Chamado Criado',
                    detalhes: 'Chamado CH-2025-004 criado com sucesso. Tipo: Software - Instalação de Sistema'
                }]
            }
        ];
    }
    
    saveChamados() {
        DataManager.set('chamados', this.chamados);
    }
    
    createChamado() {
        const tipoDetalhado = document.getElementById('tipoServico').value;
        const descricao = document.getElementById('descricaoProblema').value.trim();
        const prioridade = document.getElementById('prioridade')?.value || 'média';
        
        if (!tipoDetalhado || !descricao) {
            UI.mostrarMensagem('erro', 'Erro: preencha todos os campos obrigatórios.');
            return;
        }
        
        const user = authManager.getCurrentUser();
        if (!user) {
            Toast.error('Usuário não autenticado');
            return;
        }
        
        const novoId = this.chamados.length > 0 ? Math.max(...this.chamados.map(c => c.id)) + 1 : 1;
        const ano = new Date().getFullYear();
        const protocolo = `CH-${ano}-${String(novoId).padStart(3, '0')}`;
        
        const agora = new Date();
        const dataAbertura = agora.toISOString();
        const dataFormatada = agora.toLocaleString('pt-BR');
        
        // Determinar categoria do tipo (hardware ou software)
        const tipoCategoria = tipoDetalhado.includes('Hardware') ? 'hardware' : 'software';
        
        const novoChamado = {
            id: novoId,
            clienteId: user.id,
            tecnicoId: null,
            tipo: tipoCategoria,
            tipoDetalhado: tipoDetalhado,
            descricao: descricao,
            prioridade: prioridade,
            status: 'Aberto',
            dataAbertura: dataAbertura,
            dataConclusao: null,
            feedback: '',
            // Campos de compatibilidade
            solicitante: user.name,
            solicitanteId: user.id,
            prestadorId: null,
            data: dataFormatada,
            observacoes: [],
            tempoExecucao: null,
            valor: null,
            protocolo: protocolo,
            historico: [{
                data: dataFormatada,
                usuario: user.name,
                acao: 'Chamado Criado',
                detalhes: `Chamado ${protocolo} criado com sucesso. Tipo: ${tipoDetalhado}`
            }]
        };
        
        this.chamados.push(novoChamado);
        this.saveChamados();
        
        UI.mostrarMensagem('sucesso', `Chamado criado com sucesso! 🎉 Protocolo: ${protocolo}`);
        
        setTimeout(() => {
            window.location.href = 'dashboard.html';
        }, 1500);
    }
    
    /**
     * Retorna chamados filtrados por usuário e tipo
     * @param {number} userId - ID do usuário
     * @param {string} userType - Tipo do usuário: 'solicitante', 'prestador' ou 'admin'
     * @returns {Array} Array de chamados filtrados
     */
    getChamadosByUser(userId, userType) {
        // Garantir que estamos usando os dados mais atualizados do localStorage
        this.chamados = this.loadChamados();
        this.normalizeChamados();
        
        if (userType === 'solicitante') {
            // Clientes veem apenas seus próprios chamados (usar clienteId ou solicitanteId para compatibilidade)
            return this.chamados.filter(c => 
                c.clienteId === userId || c.solicitanteId === userId
            );
        } else if (userType === 'prestador') {
            // Obter dados do usuário prestador
            const user = authManager.getCurrentUser();
            if (!user) {
                // Fallback: buscar do localStorage
                const usuarioLogado = localStorage.getItem('usuarioLogado');
                if (usuarioLogado) {
                    try {
                        const parsedUser = JSON.parse(usuarioLogado);
                        if (parsedUser && parsedUser.id === userId) {
                            return this.filterChamadosForPrestador(parsedUser);
                        }
                    } catch (e) {
                        console.error('Erro ao parsear usuário:', e);
                    }
                }
                return [];
            }
            
            return this.filterChamadosForPrestador(user);
        } else {
            // Admin vê todos os chamados
            return this.chamados;
        }
    }
    
    /**
     * Filtra chamados para um prestador específico
     * @param {Object} user - Objeto do usuário prestador
     * @returns {Array} Array de chamados filtrados
     */
    filterChamadosForPrestador(user) {
        if (!user || !user.id) {
            console.error('❌ Usuário prestador inválido:', user);
            return [];
        }
        
        console.log('🔍 Filtrando chamados para prestador:', user.name, 'ID:', user.id);
        console.log('📋 Total de chamados no sistema:', this.chamados.length);
        console.log('🔧 ServiceType do prestador:', user.serviceType);
        
        const filtrados = this.chamados.filter(c => {
            // Normalizar IDs (usar tecnicoId ou prestadorId)
            const tecnicoId = c.tecnicoId !== undefined ? c.tecnicoId : c.prestadorId;
            
            console.log(`\n📋 Analisando chamado ${c.protocolo}:`);
            console.log('   - Status:', c.status);
            console.log('   - Tipo:', c.tipo || c.tipoDetalhado);
            console.log('   - TecnicoId:', tecnicoId);
            
            // 1. Chamados já aceitos/atribuídos a este técnico (sempre mostrar)
            if (tecnicoId === user.id) {
                console.log('   ✅ INCLUÍDO: Chamado atribuído a este técnico');
                return true;
            }
            
            // 2. Chamados disponíveis (Aberto) que não estão atribuídos
            const statusNormalizado = c.status === 'Recente' || c.status === 'Em Aberto' ? 'Aberto' : c.status;
            if (statusNormalizado === 'Aberto' && !tecnicoId) {
                console.log('   🔍 Chamado disponível, verificando compatibilidade...');
                
                // Se o técnico não tem serviceType definido, mostra TODOS os chamados disponíveis
                if (!user.serviceType) {
                    console.log('   ✅ INCLUÍDO: Prestador sem serviceType, mostrando todos');
                    return true;
                }
                
                // Obter categoria do chamado (hardware ou software)
                const chamadoTipo = c.tipo || (c.tipoDetalhado ? (c.tipoDetalhado.includes('Hardware') ? 'hardware' : 'software') : 'hardware');
                
                // Extrair categoria (Hardware ou Software) do serviceType do técnico
                const userServiceCategory = user.serviceType.split(' - ')[0].trim().toLowerCase();
                
                console.log('   🔍 Comparando categorias:', `"${userServiceCategory}"`, 'vs', `"${chamadoTipo}"`);
                
                // Se as categorias coincidem (hardware = hardware, software = software)
                if (userServiceCategory && chamadoTipo && userServiceCategory === chamadoTipo) {
                    console.log('   ✅ INCLUÍDO: Categoria compatível');
                    return true;
                }
                
                // Fallback: verificar tipo detalhado
                if (c.tipoDetalhado && c.tipoDetalhado === user.serviceType) {
                    console.log('   ✅ INCLUÍDO: Tipo exato corresponde');
                    return true;
                }
                
                console.log('   ❌ EXCLUÍDO: Categoria não compatível');
                return false;
            }
            
            console.log('   ❌ EXCLUÍDO: Não atende critérios (status ou já atribuído)');
            return false;
        });
        
        console.log('\n✅ Total de chamados filtrados:', filtrados.length);
        console.log('📋 Chamados filtrados:', filtrados.map(c => `${c.protocolo} (${c.status})`).join(', '));
        return filtrados;
    }
    
    getChamadoById(id) {
        return this.chamados.find(c => c.id === parseInt(id));
    }
    
    updateChamado(id, updates, acaoHistorico = null) {
        const index = this.chamados.findIndex(c => c.id === parseInt(id));
        if (index !== -1) {
            const chamado = this.chamados[index];
            
            // Adicionar ao histórico se fornecido
            if (acaoHistorico) {
                if (!chamado.historico) {
                    chamado.historico = [];
                }
                chamado.historico.push({
                    data: new Date().toLocaleString('pt-BR'),
                    usuario: acaoHistorico.usuario || 'Sistema',
                    acao: acaoHistorico.acao || 'Atualização',
                    detalhes: acaoHistorico.detalhes || ''
                });
            }
            
            this.chamados[index] = { ...chamado, ...updates };
            this.saveChamados();
            return true;
        }
        return false;
    }
    
    applyFilter(filter) {
        const user = authManager.getCurrentUser();
        if (!user) return;
        
        let chamados = this.getChamadosByUser(user.id, user.type);
        
        if (filter && filter !== 'all') {
            chamados = chamados.filter(c => c.status === filter);
        }
        
        this.renderChamadosList(chamados);
    }
    
    performSearch() {
        const searchInput = document.getElementById('searchInput');
        if (!searchInput) return;
        
        const termo = searchInput.value.toLowerCase().trim();
        if (!termo) {
            this.applyFilter(document.querySelector('.filter-btn.active')?.dataset.filter || 'all');
            return;
        }
        
        const user = authManager.getCurrentUser();
        if (!user) return;
        
        let chamados = this.getChamadosByUser(user.id, user.type);
        
        chamados = chamados.filter(c => 
            c.status.toLowerCase().includes(termo) ||
            c.tipo.toLowerCase().includes(termo) ||
            c.solicitante.toLowerCase().includes(termo) ||
            c.descricao.toLowerCase().includes(termo) ||
            c.id.toString().includes(termo) ||
            c.protocolo.toLowerCase().includes(termo) ||
            c.data.toLowerCase().includes(termo)
        );
        
        this.renderChamadosList(chamados);
    }
    
    /**
     * Renderiza lista de chamados em um container
     * @param {Array} chamados - Array de chamados a renderizar
     * @param {string} userType - Tipo de usuário (solicitante, prestador, admin)
     * @param {string} targetId - ID do container de destino (opcional, padrão: 'chamadosList')
     * @returns {string} HTML gerado
     */
    renderChamadosList(chamados, userType = null, targetId = 'chamadosList') {
        // Buscar container - pode ser o ID especificado ou criar um temporário
        let container = document.getElementById(targetId);
        if (!container) {
            // Criar container temporário se não existir
            container = document.createElement('div');
            container.id = targetId;
            container.style.display = 'none'; // Ocultar visualmente
            document.body.appendChild(container);
        }
        
        const user = authManager.getCurrentUser();
        const type = userType || (user ? user.type : 'solicitante');
        
        if (chamados.length === 0) {
            const emptyMessage = '<p class="text-center" style="padding: 40px; color: var(--gray-600);">Nenhum chamado encontrado.</p>';
            container.innerHTML = emptyMessage;
            return emptyMessage;
        }
        
        const html = chamados.map(chamado => {
            const statusClass = `status-${chamado.status.toLowerCase().replace(' ', '-')}`;
            let actions = '';
            
            if (type === 'solicitante') {
                if (chamado.status === 'Para Conclusão') {
                    actions = `<button class="btn btn-sm btn-danger" onclick="chamadosManager.cancelarChamado(${chamado.id})">Cancelar</button>`;
                }
                if (chamado.status === 'Concluído') {
                    actions = `<button class="btn btn-sm btn-success" onclick="chamadosManager.showFeedback(${chamado.id})">Enviar Feedback</button>`;
                }
            } else if (type === 'prestador') {
                // Normalizar status para comparação
                const statusNormalizado = chamado.status === 'Recente' || chamado.status === 'Em Aberto' ? 'Aberto' : 
                                        chamado.status === 'Em Andamento' ? 'Em andamento' : chamado.status;
                
                if (statusNormalizado === 'Aberto') {
                    actions = `<button class="btn btn-sm btn-primary" onclick="chamadosManager.aceitarChamado(${chamado.id})">Aceitar Chamado</button>`;
                } else if (statusNormalizado === 'Em andamento') {
                    actions = `
                        <button class="btn btn-sm btn-secondary" onclick="chamadosManager.registrarObservacao(${chamado.id})">Registrar Observação</button>
                        <button class="btn btn-sm btn-success" onclick="chamadosManager.finalizarChamado(${chamado.id})">Finalizar</button>
                    `;
                }
            }
            
            return `
                <div class="chamado-item" onclick="chamadosManager.verDetalhes(${chamado.id})">
                    <div class="chamado-header">
                        <span class="chamado-id">${chamado.protocolo}</span>
                        <span class="chamado-status ${statusClass}">${chamado.status}</span>
                    </div>
                    <div class="chamado-info">
                        <div class="info-item">
                            <span class="info-label">Solicitante</span>
                            <span class="info-value">${chamado.solicitante}</span>
                        </div>
                        <div class="info-item">
                            <span class="info-label">Tipo</span>
                            <span class="info-value">${chamado.tipoDetalhado || chamado.tipo}</span>
                        </div>
                        <div class="info-item">
                            <span class="info-label">Data</span>
                            <span class="info-value">${chamado.data}</span>
                        </div>
                    </div>
                    <div class="info-item">
                        <span class="info-label">Descrição</span>
                        <span class="info-value">${chamado.descricao}</span>
                    </div>
                    ${actions ? `<div class="chamado-actions" onclick="event.stopPropagation()">${actions}</div>` : ''}
                </div>
            `;
        }).join('');
        
        // Atualizar container e retornar HTML
        container.innerHTML = html;
        return html;
    }
    
    verDetalhes(id) {
        const chamado = this.getChamadoById(id);
        if (!chamado) return;
        
        window.location.href = `detalhe.html?id=${id}`;
    }
    
    aceitarChamado(id) {
        console.log('🔔 Aceitando chamado:', id);
        const user = authManager.getCurrentUser();
        if (!user) {
            console.error('❌ Usuário não autenticado');
            Toast.error('Usuário não autenticado');
            return false;
        }
        
        const chamado = this.getChamadoById(id);
        if (!chamado) {
            console.error('❌ Chamado não encontrado:', id);
            Toast.error('Chamado não encontrado');
            return false;
        }
        
        console.log('✅ Chamado encontrado:', chamado.protocolo);
        
        // Atualizar com nova estrutura padronizada
        const updates = {
            status: 'Em andamento',
            tecnicoId: user.id,
            // Manter compatibilidade
            prestadorId: user.id
        };
        
        if (this.updateChamado(id, updates, {
            usuario: user.name,
            acao: 'Chamado Aceito',
            detalhes: `Técnico ${user.name} aceitou o chamado e iniciou o atendimento.`
        })) {
            console.log('✅ Chamado aceito com sucesso!');
            Toast.success('Chamado aceito com sucesso! 🎉');
            // Recarregar chamados do localStorage
            this.chamados = this.loadChamados();
            this.normalizeChamados();
            // Recarregar página após 1 segundo para refletir mudanças
            setTimeout(() => {
                window.location.reload();
            }, 1000);
            return true;
        }
        return false;
    }
    
    registrarObservacao(id) {
        console.log('📝 Registrando observação para chamado:', id);
        const observacao = prompt('Digite suas observações e ações tomadas:');
        if (observacao && observacao.trim()) {
            const user = authManager.getCurrentUser();
            if (!user) {
                Toast.error('Usuário não autenticado');
                return;
            }
            
            const chamado = this.getChamadoById(id);
            if (chamado) {
                if (!chamado.observacoes) chamado.observacoes = [];
                chamado.observacoes.push(observacao.trim());
                this.updateChamado(id, { observacoes: chamado.observacoes }, {
                    usuario: user.name,
                    acao: 'Observação Registrada',
                    detalhes: observacao.trim()
                });
                console.log('✅ Observação registrada com sucesso!');
                Toast.success('Observação registrada com sucesso! ✅');
                // Recarregar chamados do localStorage
                this.chamados = this.loadChamados();
                this.normalizeChamados();
                // Recarregar página após 1 segundo para refletir mudanças
                setTimeout(() => {
                    window.location.reload();
                }, 1000);
            } else {
                Toast.error('Chamado não encontrado');
            }
        }
    }
    
    finalizarChamado(id) {
        console.log('🏁 Finalizando chamado:', id);
        const tempo = prompt('Tempo de execução (ex: 2 horas):');
        if (!tempo) {
            console.log('❌ Tempo não informado');
            return;
        }
        
        const valor = prompt('Valor cobrado (ex: R$ 150,00):');
        if (!valor) {
            console.log('❌ Valor não informado');
            return;
        }
        
        const user = authManager.getCurrentUser();
        if (!user) {
            Toast.error('Usuário não autenticado');
            return;
        }
        
        const agora = new Date();
        const updates = {
            status: 'Concluído',
            dataConclusao: agora.toISOString(),
            tempoExecucao: tempo,
            valor: valor
        };
        
        if (this.updateChamado(id, updates, {
            usuario: user.name,
            acao: 'Chamado Finalizado',
            detalhes: `Chamado concluído. Tempo de execução: ${tempo}. Valor cobrado: ${valor}.`
        })) {
            console.log('✅ Chamado finalizado com sucesso!');
            Toast.success('Chamado finalizado com sucesso! 🎉');
            // Recarregar chamados do localStorage
            this.chamados = this.loadChamados();
            this.normalizeChamados();
            // Recarregar página após 1 segundo para refletir mudanças
            setTimeout(() => {
                window.location.reload();
            }, 1000);
        } else {
            Toast.error('Erro ao finalizar chamado');
        }
    }
    
    cancelarChamado(id) {
        const chamado = this.getChamadoById(id);
        if (!chamado) {
            UI.mostrarMensagem('erro', 'Chamado não encontrado');
            return;
        }

        // Usa sistema de confirmação melhorado se disponível
        if (typeof Components !== 'undefined' && Components.confirmAction) {
            Components.confirmAction(
                `Tem certeza que deseja cancelar o chamado ${chamado.protocolo}?`,
                () => {
                    const user = authManager.getCurrentUser();
                    if (this.updateChamado(id, { status: 'Cancelado' }, {
                        usuario: user.name,
                        acao: 'Chamado Cancelado',
                        detalhes: 'Chamado cancelado pelo solicitante.'
                    })) {
                        UI.mostrarMensagem('sucesso', 'Chamado cancelado com sucesso! ✅');
                        setTimeout(() => location.reload(), 1000);
                    }
                },
                'Cancelar Chamado'
            );
        } else {
            // Fallback para confirm padrão
            if (confirm('Tem certeza que deseja cancelar este chamado?')) {
                const user = authManager.getCurrentUser();
                if (this.updateChamado(id, { status: 'Cancelado' }, {
                    usuario: user.name,
                    acao: 'Chamado Cancelado',
                    detalhes: 'Chamado cancelado pelo solicitante.'
                })) {
                    UI.mostrarMensagem('sucesso', 'Chamado cancelado com sucesso! ✅');
                    setTimeout(() => location.reload(), 1000);
                }
            }
        }
    }
    
    showFeedback(id) {
        // Será implementado na página de detalhes
        window.location.href = `detalhe.html?id=${id}&feedback=true`;
    }
}

// Inicializar
let chamadosManager;
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        chamadosManager = new ChamadosManager();
    });
} else {
    chamadosManager = new ChamadosManager();
}

window.chamadosManager = chamadosManager;

