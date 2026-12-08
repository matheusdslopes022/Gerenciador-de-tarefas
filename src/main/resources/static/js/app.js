/* ===== APLICAÇÃO: junta API + interface e liga os eventos ===== */

// Busca todas as tarefas no servidor.
// comTelaDeCarregamento: true na primeira vez (mostra "Carregando…"); false ao atualizar em segundo plano.
async function carregarTarefas(comTelaDeCarregamento = true) {
    estado.erroCarregamento = null;
    if (comTelaDeCarregamento) {
        estado.carregando = true;
        mostrarTarefas();
    }
    try {
        estado.tarefas = await api.listar();
    } catch (erro) {
        estado.erroCarregamento = api.mensagemDoErro(erro, config.mensagens.erroCarregar);
    } finally {
        estado.carregando = false;
    }
    mostrarTarefas();
}

async function criarTarefa(dados) {
    try {
        await api.criar(dados);
        await carregarTarefas(false);
        mostrarAviso(config.mensagens.sucessoCriar, "sucesso");
        return true;
    } catch (erro) {
        mostrarAviso(api.mensagemDoErro(erro, config.mensagens.erroCriar));
        return false;
    }
}

async function concluirTarefa(id) {
    try {
        await api.concluir(id);
        await carregarTarefas(false);
    } catch (erro) {
        mostrarAviso(api.mensagemDoErro(erro, config.mensagens.erroConcluir));
    }
}

async function excluirTarefa(id) {
    try {
        await api.excluir(id);
        await carregarTarefas(false);
    } catch (erro) {
        mostrarAviso(api.mensagemDoErro(erro, config.mensagens.erroExcluir));
    }
}

async function exportarTarefas(formato) {
    try {
        await api.exportar(formato);
        mostrarAviso(config.mensagens.sucessoExportar, "sucesso");
    } catch (erro) {
        mostrarAviso(api.mensagemDoErro(erro, config.mensagens.erroExportar));
    }
}

// Liga todos os eventos da página
function ligarEventos() {
    document.getElementById("botao-sair").addEventListener("click", api.sair);

    elementos.botaoTema.addEventListener("click", function () {
        aplicarTema(!document.body.classList.contains("escuro"));
    });

    document.getElementById("botao-exportar-json")
        .addEventListener("click", function () { exportarTarefas("json"); });
    document.getElementById("botao-exportar-xml")
        .addEventListener("click", function () { exportarTarefas("xml"); });

    elementos.aviso.addEventListener("click", esconderAviso);

    elementos.botaoAdicionar.addEventListener("click", async function (evento) {
        evento.preventDefault(); // não deixa a página recarregar

        const dados = lerFormulario();
        if (dados === null) return;

        const textoOriginal = elementos.botaoAdicionar.textContent;
        elementos.botaoAdicionar.disabled = true;
        elementos.botaoAdicionar.textContent = "Salvando…";

        const deuCerto = await criarTarefa(dados);

        elementos.botaoAdicionar.disabled = false;
        elementos.botaoAdicionar.textContent = textoOriginal;

        // Só limpa o formulário se a tarefa foi salva
        if (deuCerto) limparFormulario();
    });

    // Quando o usuário mexe nos filtros ou digita na busca, redesenha a lista
    elementos.filtroSituacao.addEventListener("change", mostrarTarefas);
    elementos.filtroCategoria.addEventListener("change", mostrarTarefas);
    elementos.campoBusca.addEventListener("input", mostrarTarefas);
}

// Confere o login, mostra o nome, libera a tela e carrega as tarefas
async function iniciar() {
    ligarEventos();
    iniciarSidebar();
    try {
        const usuario = await api.usuarioLogado();
        if (usuario) document.getElementById("nome").textContent = usuario.nome;
    } catch (erro) {
        mostrarAviso(api.mensagemDoErro(erro, config.mensagens.erroServidor));
    }
    document.body.style.visibility = "visible";
    carregarTarefas();
}

iniciar();
