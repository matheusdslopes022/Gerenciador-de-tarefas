/* ===== GRÁFICOS (Chart.js) ===== */
function temaEscuro() {
    return document.body.classList.contains("escuro");
}

// Escreve a porcentagem no meio da rosca
const pluginTextoCentro = {
    id: "textoCentro",
    afterDraw(chart) {
        if (chart.config.type !== "doughnut") return;
        const area = chart.chartArea;
        const x = (area.left + area.right) / 2;
        const y = (area.top + area.bottom) / 2;
        const ctx = chart.ctx;

        ctx.save();
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = temaEscuro() ? "#f9fafb" : "#1f2937";
        ctx.font = "700 28px system-ui, sans-serif";
        ctx.fillText(estado.textoCentro.pct, x, y - 8);
        ctx.fillStyle = temaEscuro() ? "#d1d5db" : "#4b5563";
        ctx.font = "13px system-ui, sans-serif";
        ctx.fillText(estado.textoCentro.sub, x, y + 16);
        ctx.restore();
    }
};

// Conta as tarefas por situação e por categoria (usa o método situacao() da classe Tarefa)
function contarTarefas() {
    const situacao = { pendente: 0, concluida: 0, atrasada: 0 };
    const porCategoria = {};
    for (const c of config.categorias) {
        porCategoria[c] = { pendente: 0, concluida: 0, atrasada: 0 };
    }

    for (const tarefa of estado.tarefas) {
        const s = tarefa.situacao();
        const c = config.categorias.includes(tarefa.categoria) ? tarefa.categoria : "Outros";
        situacao[s]++;
        porCategoria[c][s]++;
    }
    return { situacao, porCategoria };
}

function criarGraficos() {
    const cores = config.coresSituacao;
    Chart.defaults.font.family = "system-ui, -apple-system, sans-serif";

    estado.graficoSituacao = new Chart(document.getElementById("grafico-situacao"), {
        type: "doughnut",
        data: {
            labels: ["Pendentes", "Concluídas", "Atrasadas"],
            datasets: [{
                data: [0, 0, 0],
                backgroundColor: [cores.pendente, cores.concluida, cores.atrasada],
                borderWidth: 3
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: "65%",
            plugins: { legend: { position: "bottom" } }
        },
        plugins: [pluginTextoCentro]
    });

    estado.graficoCategoria = new Chart(document.getElementById("grafico-categoria"), {
        type: "bar",
        data: {
            labels: config.categorias,
            datasets: [
                { label: "Pendentes", data: [], backgroundColor: cores.pendente },
                { label: "Concluídas", data: [], backgroundColor: cores.concluida },
                { label: "Atrasadas", data: [], backgroundColor: cores.atrasada }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { position: "bottom" } },
            scales: {
                x: { stacked: true, grid: { display: false } },
                y: { stacked: true, beginAtZero: true, ticks: { precision: 0 } }
            }
        }
    });
}

// Atualiza os gráficos (chamada sempre que as tarefas mudam ou o tema troca)
function atualizarGraficos() {
    const grade = document.getElementById("graficos-grid");
    const vazio = document.getElementById("grafico-vazio");

    if (typeof Chart === "undefined") {
        grade.hidden = true;
        vazio.hidden = false;
        vazio.textContent = "Não foi possível carregar os gráficos.";
        return;
    }

    if (estado.tarefas.length === 0) {
        grade.hidden = true;
        vazio.hidden = false;
        return;
    }

    grade.hidden = false;
    vazio.hidden = true;

    if (!estado.graficoSituacao) {
        criarGraficos();
    }

    const { situacao, porCategoria } = contarTarefas();
    const escuro = temaEscuro();
    const corTexto = escuro ? "#d1d5db" : "#4b5563";
    const corGrade = escuro ? "#374151" : "#e5e7eb";
    const cats = config.categorias;

    // Rosca
    const pct = Math.round((situacao.concluida / estado.tarefas.length) * 100);
    estado.textoCentro = { pct: pct + "%", sub: "concluído" };
    estado.graficoSituacao.data.datasets[0].data = [situacao.pendente, situacao.concluida, situacao.atrasada];
    estado.graficoSituacao.data.datasets[0].borderColor = escuro ? "#1f2937" : "#ffffff";
    estado.graficoSituacao.options.plugins.legend.labels.color = corTexto;
    estado.graficoSituacao.update();

    // Barras
    const barras = estado.graficoCategoria;
    barras.data.datasets[0].data = cats.map(c => porCategoria[c].pendente);
    barras.data.datasets[1].data = cats.map(c => porCategoria[c].concluida);
    barras.data.datasets[2].data = cats.map(c => porCategoria[c].atrasada);
    barras.options.plugins.legend.labels.color = corTexto;
    barras.options.scales.x.ticks.color = corTexto;
    barras.options.scales.y.ticks.color = corTexto;
    barras.options.scales.y.grid.color = corGrade;
    barras.update();
}

// Quando o tema muda (classe "escuro" no body), redesenha os gráficos com as cores certas
new MutationObserver(function () {
    if (estado.tarefas.length > 0) atualizarGraficos();
}).observe(document.body, { attributes: true, attributeFilter: ["class"] });
