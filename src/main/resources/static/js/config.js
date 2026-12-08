/* ===== OBJETOS LITERAIS: configuração fixa e estado da aplicação ===== */

// Valores que não mudam durante o uso (rotas, textos, cores)
const config = {
    apiTarefas: "/api/tarefas",
    apiAuth: "/api/auth",
    paginaLogin: "/login.html",
    categorias: ["Pessoal", "Estudos", "Trabalho", "Outros"],
    nomesSituacao: { pendente: "Pendente", concluida: "Concluída", atrasada: "Atrasada" },
    coresSituacao: { pendente: "#f59e0b", concluida: "#10b981", atrasada: "#e40303" },
    mensagens: {
        carregando: "Carregando tarefas…",
        erroCarregar: "Não foi possível carregar as tarefas.",
        erroServidor: "Não foi possível conectar com o servidor. Verifique sua conexão e tente novamente.",
        erroCriar: "Não foi possível salvar a tarefa.",
        erroConcluir: "Não foi possível concluir a tarefa.",
        erroExcluir: "Não foi possível excluir a tarefa.",
        erroExportar: "Não foi possível exportar as tarefas.",
        sucessoCriar: "Tarefa adicionada!",
        sucessoExportar: "Arquivo exportado!"
    },
    duracaoAvisoMs: 6000
};

// Dados que mudam enquanto o usuário usa a página
const estado = {
    tarefas: [],            // lista de objetos Tarefa vindos da API
    carregando: false,      // true enquanto busca as tarefas pela primeira vez
    erroCarregamento: null, // texto do erro, se o carregamento falhar
    graficoSituacao: null,  // instâncias do Chart.js (criadas sob demanda)
    graficoCategoria: null,
    textoCentro: { pct: "0%", sub: "concluído" }
};
