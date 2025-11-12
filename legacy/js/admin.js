/**
 * MÓDULO ADMINISTRATIVO
 * Gerencia relatórios e estatísticas
 */

class AdminManager {
    constructor() {
        this.init();
    }
    
    init() {
        this.loadStats();
        this.setupEventListeners();
    }
    
    setupEventListeners() {
        const exportBtn = document.getElementById('exportRelatorio');
        if (exportBtn) {
            exportBtn.addEventListener('click', () => this.exportRelatorio());
        }
    }
    
    loadStats() {
        const chamados = DataManager.get('chamados') || [];
        const users = DataManager.get('users') || [];
        
        const stats = {
            totalChamados: chamados.length,
            recentes: chamados.filter(c => c.status === 'Recente').length,
            emAndamento: chamados.filter(c => c.status === 'Em Andamento').length,
            concluidos: chamados.filter(c => c.status === 'Concluído').length,
            cancelados: chamados.filter(c => c.status === 'Cancelado').length,
            totalUsuarios: users.length,
            solicitantes: users.filter(u => u.type === 'solicitante').length,
            prestadores: users.filter(u => u.type === 'prestador').length
        };
        
        // Calcular tempo médio (simulado)
        const chamadosConcluidos = chamados.filter(c => c.status === 'Concluído' && c.tempoExecucao);
        if (chamadosConcluidos.length > 0) {
            stats.tempoMedio = '2.5 horas'; // Simulado
        } else {
            stats.tempoMedio = 'N/A';
        }
        
        this.renderStats(stats);
        this.renderChamadosPorTipo(chamados);
        this.renderTabelaChamados(chamados);
    }
    
    renderStats(stats) {
        const container = document.getElementById('statsGrid');
        if (!container) return;
        
        container.innerHTML = `
            <div class="stat-card">
                <div class="stat-value">${stats.totalUsuarios}</div>
                <div class="stat-label">Total de Usuários</div>
            </div>
            <div class="stat-card">
                <div class="stat-value">${stats.totalChamados}</div>
                <div class="stat-label">Total de Chamados</div>
            </div>
            <div class="stat-card">
                <div class="stat-value">${stats.emAndamento}</div>
                <div class="stat-label">Em Andamento</div>
            </div>
            <div class="stat-card">
                <div class="stat-value">${stats.concluidos}</div>
                <div class="stat-label">Concluídos</div>
            </div>
            <div class="stat-card">
                <div class="stat-value">${stats.tempoMedio}</div>
                <div class="stat-label">Tempo Médio</div>
            </div>
        `;
    }
    
    renderChamadosPorTipo(chamados) {
        const container = document.getElementById('chamadosPorTipo');
        if (!container) return;
        
        const tipos = {};
        chamados.forEach(c => {
            tipos[c.tipo] = (tipos[c.tipo] || 0) + 1;
        });
        
        if (Object.keys(tipos).length === 0) {
            container.innerHTML = '<p class="text-center" style="padding: 20px; color: var(--gray-600);">Nenhum chamado registrado.</p>';
            return;
        }
        
        const maxCount = Math.max(...Object.values(tipos));
        
        // Gráfico de barras
        container.innerHTML = `
            <div class="chart-container">
                ${Object.entries(tipos).map(([tipo, count]) => {
                    const percentage = maxCount > 0 ? (count / maxCount) * 100 : 0;
                    return `
                        <div class="chart-bar">
                            <div class="chart-label">${tipo}</div>
                            <div class="chart-bar-container">
                                <div class="chart-bar-fill" style="width: ${percentage}%">
                                    ${count}
                                </div>
                            </div>
                        </div>
                    `;
                }).join('')}
            </div>
        `;
    }
    
    renderTabelaChamados(chamados) {
        const container = document.getElementById('tabelaChamados');
        if (!container) return;
        
        if (chamados.length === 0) {
            container.innerHTML = '<p class="text-center" style="padding: 20px; color: var(--gray-600);">Nenhum chamado registrado.</p>';
            return;
        }
        
        container.innerHTML = `
            <table>
                <thead>
                    <tr>
                        <th>Protocolo</th>
                        <th>Solicitante</th>
                        <th>Tipo</th>
                        <th>Status</th>
                        <th>Data</th>
                        <th>Ações</th>
                    </tr>
                </thead>
                <tbody>
                    ${chamados.map(c => {
                        const statusClass = `status-${c.status.toLowerCase().replace(' ', '-')}`;
                        return `
                            <tr>
                                <td>${c.protocolo}</td>
                                <td>${c.solicitante}</td>
                                <td>${c.tipo}</td>
                                <td><span class="chamado-status ${statusClass}">${c.status}</span></td>
                                <td>${c.data}</td>
                                <td>
                                    <button class="btn btn-sm btn-secondary" onclick="window.location.href='detalhe.html?id=${c.id}'">Ver</button>
                                </td>
                            </tr>
                        `;
                    }).join('')}
                </tbody>
            </table>
        `;
    }
    
    exportRelatorio(format = 'txt') {
        // Simular exportação
        Toast.info(`Gerando relatório em ${format.toUpperCase()}...`);
        
        setTimeout(() => {
            const chamados = DataManager.get('chamados') || [];
            const users = DataManager.get('users') || [];
            const feedbacks = DataManager.get('feedbacks') || [];
            
            let content = '';
            let filename = '';
            let mimeType = '';
            
            if (format === 'pdf') {
                // Simular PDF (na verdade será HTML que pode ser impresso como PDF)
                content = this.generatePDFContent(chamados, users, feedbacks);
                filename = `relatorio-alo-central-${Date.now()}.html`;
                mimeType = 'text/html';
            } else if (format === 'excel' || format === 'csv') {
                // CSV (compatível com Excel)
                content = this.generateCSVContent(chamados, users);
                filename = `relatorio-alo-central-${Date.now()}.csv`;
                mimeType = 'text/csv';
            } else {
                // TXT padrão
                content = this.generateTXTContent(chamados, users, feedbacks);
                filename = `relatorio-alo-central-${Date.now()}.txt`;
                mimeType = 'text/plain';
            }
            
            // Criar arquivo de download
            const blob = new Blob([content], { type: mimeType });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            
            Toast.success(`Relatório ${format.toUpperCase()} exportado com sucesso!`);
        }, 1000);
    }
    
    generateTXTContent(chamados, users, feedbacks) {
        let relatorio = 'RELATÓRIO ALÔ CENTRAL\n';
        relatorio += '=====================\n\n';
        relatorio += `Data: ${new Date().toLocaleString('pt-BR')}\n\n`;
        relatorio += `Total de Usuários: ${users.length}\n`;
        relatorio += `Total de Chamados: ${chamados.length}\n`;
        relatorio += `Chamados Recentes: ${chamados.filter(c => c.status === 'Recente').length}\n`;
        relatorio += `Chamados Em Andamento: ${chamados.filter(c => c.status === 'Em Andamento').length}\n`;
        relatorio += `Chamados Concluídos: ${chamados.filter(c => c.status === 'Concluído').length}\n`;
        relatorio += `Chamados Cancelados: ${chamados.filter(c => c.status === 'Cancelado').length}\n\n`;
        relatorio += 'Chamados por Tipo:\n';
        
        const tipos = {};
        chamados.forEach(c => {
            tipos[c.tipo] = (tipos[c.tipo] || 0) + 1;
        });
        
        Object.entries(tipos).forEach(([tipo, count]) => {
            relatorio += `  - ${tipo}: ${count}\n`;
        });
        
        if (feedbacks.length > 0) {
            relatorio += `\nTotal de Feedbacks: ${feedbacks.length}\n`;
            const mediaRating = feedbacks.reduce((sum, f) => sum + f.rating, 0) / feedbacks.length;
            relatorio += `Avaliação Média: ${mediaRating.toFixed(1)}/5.0\n`;
        }
        
        return relatorio;
    }
    
    generateCSVContent(chamados, users) {
        let csv = 'Protocolo,Solicitante,Tipo,Status,Data,Valor\n';
        chamados.forEach(c => {
            csv += `${c.protocolo},"${c.solicitante}",${c.tipo},${c.status},"${c.data}","${c.valor || 'N/A'}"\n`;
        });
        return csv;
    }
    
    generatePDFContent(chamados, users, feedbacks) {
        // HTML que pode ser impresso como PDF
        return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Relatório Alô Central</title>
    <style>
        body { font-family: Arial, sans-serif; padding: 20px; }
        h1 { color: #2563eb; }
        table { width: 100%; border-collapse: collapse; margin-top: 20px; }
        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
        th { background-color: #2563eb; color: white; }
    </style>
</head>
<body>
    <h1>Relatório Alô Central</h1>
    <p><strong>Data:</strong> ${new Date().toLocaleString('pt-BR')}</p>
    <p><strong>Total de Usuários:</strong> ${users.length}</p>
    <p><strong>Total de Chamados:</strong> ${chamados.length}</p>
    <table>
        <thead>
            <tr>
                <th>Protocolo</th>
                <th>Solicitante</th>
                <th>Tipo</th>
                <th>Status</th>
                <th>Data</th>
            </tr>
        </thead>
        <tbody>
            ${chamados.map(c => `
                <tr>
                    <td>${c.protocolo}</td>
                    <td>${c.solicitante}</td>
                    <td>${c.tipo}</td>
                    <td>${c.status}</td>
                    <td>${c.data}</td>
                </tr>
            `).join('')}
        </tbody>
    </table>
</body>
</html>
        `.trim();
    }
}

// Inicializar
let adminManager;
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        adminManager = new AdminManager();
    });
} else {
    adminManager = new AdminManager();
}

window.adminManager = adminManager;

