/* ===== INTERFACE: tudo que desenha ou lê a tela ===== */
const elementos = {
    botaoAdicionar: document.getElementById("button"),
    lista: document.querySelector(".task-list-empty"),
    filtroSituacao: document.getElementById("filter-status"),
    filtroCategoria: document.getElementById("filter-category"),
    campoBusca: document.getElementById("busca"),
    botaoTema: document.getElementById("botao-tema"),
    aviso: document.getElementById("aviso")
};

// Guarda a mensagem "Nenhuma tarefa cadastrada" que já está no HTML
const htmlVazio = elementos.lista.innerHTML;

/* ---------- Tema ---------- */
function aplicarTema(escuro) {
    document.body.classList.toggle("escuro", escuro);
    elementos.botaoTema.textContent = escuro ? "☀️ Modo claro" : "🌙 Modo escuro";
}

/* ---------- Mensagens visíveis (no lugar de alert e console.error) ---------- */
let temporizadorAviso = null;

// tipo: "erro" ou "sucesso"
function mostrarAviso(texto, tipo = "erro") {
    elementos.aviso.textContent = texto;
    elementos.aviso.className = "aviso aviso-" + tipo;
    elementos.aviso.setAttribute("role", tipo === "erro" ? "alert" : "status");
    elementos.aviso.hidden = false;
    clearTimeout(temporizadorAviso);
    temporizadorAviso = setTimeout(esconderAviso, config.duracaoAvisoMs);
}

function esconderAviso() {
    elementos.aviso.hidden = true;
}

function mostrarCarregando() {
    elementos.lista.innerHTML = `
        <div class="estado-lista" role="status">
            <span class="spinner" aria-hidden="true"></span>
            <p>${config.mensagens.carregando}</p>
        </div>`;
}

function mostrarErroDeCarregamento(mensagem) {
    elementos.lista.innerHTML = `
        <div class="estado-lista estado-erro" role="alert">
            <h4></h4>
            <p></p>
            <button type="button" class="btn-tentar-novamente">Tentar novamente</button>
        </div>`;
    elementos.lista.querySelector("h4").textContent = config.mensagens.erroCarregar;
    elementos.lista.querySelector("p").textContent = mensagem;
    elementos.lista.querySelector(".btn-tentar-novamente")
        .addEventListener("click", function () { carregarTarefas(); });
}

/* ---------- Filtros ---------- */
// Devolve só as tarefas que passam nos filtros e na busca
function filtrarTarefas() {
    const situacao = elementos.filtroSituacao.value;
    const categoria = elementos.filtroCategoria.value;
    const texto = elementos.campoBusca.value.trim();

    return estado.tarefas.filter(function (tarefa) {
        if (situacao !== "todas" && tarefa.situacao() !== situacao) return false;
        if (categoria !== "todas" && tarefa.categoria !== categoria) return false;
        return tarefa.contem(texto);
    });
}

/* ---------- Lista de tarefas ---------- */
function criarCard(tarefa) {
    const situacao = tarefa.situacao();

    const card = document.createElement("div");
    card.classList.add("task-card", "prioridade-" + tarefa.prioridade);
    if (situacao === "concluida") {
        card.classList.add("concluida");
    }

    // Estrutura do card (os textos são preenchidos abaixo, de forma segura)
    card.innerHTML = `
        <div class="task-card-content">
            <h3 class="task-title"></h3>
            <div class="task-tags">
                <span class="badge badge-status badge-${situacao}"></span>
                <span class="badge badge-category"></span>
                <span class="task-date"></span>
            </div>
        </div>
        <div class="task-actions">
            <button class="action-btn btn-concluir">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <polyline points="20 6 9 17 4 12"></polyline>
                </svg>
                <span>Concluir</span>
            </button>
            <button class="action-btn btn-excluir">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <polyline points="3 6 5 6 21 6"></polyline>
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                </svg>
                <span>Excluir</span>
            </button>
        </div>
    `;

    card.querySelector(".task-title").textContent = tarefa.descricao;
    card.querySelector(".badge-status").textContent = tarefa.situacaoTexto();
    card.querySelector(".badge-category").textContent = tarefa.categoria;
    card.querySelector(".task-date").textContent = tarefa.dataFormatada();

    card.querySelector(".btn-concluir").addEventListener("click", function () {
        concluirTarefa(tarefa.id);
    });
    card.querySelector(".btn-excluir").addEventListener("click", function () {
        excluirTarefa(tarefa.id);
    });

    return card;
}

// Desenha a lista de tarefas na tela
function mostrarTarefas() {
    atualizarDashboard();

    if (estado.carregando) {
        mostrarCarregando();
        return;
    }
    if (estado.erroCarregamento) {
        mostrarErroDeCarregamento(estado.erroCarregamento);
        return;
    }

    const lista = filtrarTarefas();

    // Nenhuma tarefa para mostrar
    if (lista.length === 0) {
        if (estado.tarefas.length === 0) {
            elementos.lista.innerHTML = htmlVazio;
        } else {
            elementos.lista.innerHTML = "<h4>Nenhuma tarefa encontrada.</h4><p>Ajuste os filtros ou a busca.</p>";
        }
        return;
    }

    // Limpa a lista e coloca um card para cada tarefa
    elementos.lista.innerHTML = "";
    for (const tarefa of lista) {
        elementos.lista.appendChild(criarCard(tarefa));
    }
}

/* ---------- Dashboard (4 cards do topo) ---------- */
function atualizarDashboard() {
    const contagem = { pendente: 0, concluida: 0, atrasada: 0 };
    for (const tarefa of estado.tarefas) {
        contagem[tarefa.situacao()]++;
    }
    const total = estado.tarefas.length;

    document.getElementById("num-total").textContent = total;
    document.getElementById("num-pendentes").textContent = contagem.pendente;
    document.getElementById("num-concluidas").textContent = contagem.concluida;
    document.getElementById("num-atrasadas").textContent = contagem.atrasada;

    // Barras: porcentagem em relação ao total
    atualizarBarra("barra-total", total, total);
    atualizarBarra("barra-pendentes", contagem.pendente, total);
    atualizarBarra("barra-concluidas", contagem.concluida, total);
    atualizarBarra("barra-atrasadas", contagem.atrasada, total);

    atualizarGraficos();
}

function atualizarBarra(idDaBarra, valor, total) {
    const porcentagem = total > 0 ? (valor / total) * 100 : 0;
    document.getElementById(idDaBarra).style.width = porcentagem + "%";
}

/* ---------- Formulário: erro ao lado do campo (no lugar de alert) ---------- */
function mostrarErroCampo(campo, mensagem) {
    campo.style.border = "2px solid red";
    campo.setAttribute("aria-invalid", "true");
    const aviso = document.createElement("small");
    aviso.className = "erro-campo";
    aviso.setAttribute("role", "alert");
    aviso.textContent = mensagem;
    campo.insertAdjacentElement("afterend", aviso);
    campo.focus();
}

function limparErrosDoFormulario() {
    document.querySelectorAll(".erro-campo").forEach(function (e) { e.remove(); });
    for (const id of ["descricao", "categoria", "prioridade", "data"]) {
        const campo = document.getElementById(id);
        campo.style.border = "";
        campo.removeAttribute("aria-invalid");
    }
}

// Lê e confere o formulário. Devolve os dados da tarefa ou null se algo estiver errado.
function lerFormulario() {
    limparErrosDoFormulario();

    const campos = {
        descricao: document.getElementById("descricao"),
        categoria: document.getElementById("categoria"),
        prioridade: document.getElementById("prioridade"),
        data: document.getElementById("data")
    };
    const mensagens = {
        descricao: "Por favor, preencha a descrição!",
        categoria: "Por favor, escolha a categoria!",
        prioridade: "Por favor, escolha a prioridade!",
        data: "Por favor, escolha a data!"
    };

    const dados = {};
    for (const nome of Object.keys(campos)) {
        const valor = campos[nome].value.trim();
        if (valor === "") {
            mostrarErroCampo(campos[nome], mensagens[nome]);
            return null;
        }
        dados[nome] = valor;
    }
    return dados;
}

function limparFormulario() {
    for (const id of ["descricao", "categoria", "prioridade", "data"]) {
        document.getElementById(id).value = "";
    }
}

/* ---------- Sidebar: destaca a seção visível ---------- */
function iniciarSidebar() {
    const itens = document.querySelectorAll(".sidebar nav li");
    const ids = ["inicio", "estatisticas", "tarefas"];

    function ativar(id) {
        itens.forEach(function (li) {
            const href = li.querySelector("a").getAttribute("href");
            li.classList.toggle("active", href === "#" + id);
        });
    }

    function atualizarAtivo() {
        let atual = ids[0];
        const noFim = window.innerHeight + window.scrollY >= document.body.scrollHeight - 2;
        if (noFim) {
            atual = ids[ids.length - 1];
        } else {
            ids.forEach(function (id) {
                const el = document.getElementById(id);
                if (el && el.getBoundingClientRect().top <= window.innerHeight * 0.35) {
                    atual = id;
                }
            });
        }
        ativar(atual);
    }

    window.addEventListener("scroll", atualizarAtivo, { passive: true });
    atualizarAtivo();
}
