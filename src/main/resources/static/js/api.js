/* ===== API: toda a comunicação com o servidor (fetch + async/await) ===== */
const api = {
    // Faz a requisição. Se o login expirou (401), volta para o login.
    // Se o servidor responder erro, lança Error com a mensagem do JSON ({ erro: "..." }).
    async requisicao(url, opcoes) {
        const resposta = await fetch(url, opcoes);
        if (resposta.status === 401) {
            window.location.href = config.paginaLogin;
            return new Promise(function () {}); // não continua enquanto a página troca
        }
        if (!resposta.ok) {
            throw new Error(await api.lerMensagemDeErro(resposta));
        }
        return resposta;
    },

    async lerMensagemDeErro(resposta) {
        try {
            const corpo = await resposta.json();
            if (corpo.erro) return corpo.erro;
        } catch (e) { /* resposta sem JSON */ }
        return "Erro " + resposta.status + ".";
    },

    // Falha de rede (servidor fora do ar, sem internet) vira TypeError no fetch
    mensagemDoErro(erro, padrao) {
        if (erro instanceof TypeError) return config.mensagens.erroServidor;
        return erro.message || padrao;
    },

    async usuarioLogado() {
        const r = await fetch(config.apiAuth + "/me");
        if (r.status === 401) {
            window.location.href = config.paginaLogin;
            return null;
        }
        return r.ok ? r.json() : null;
    },

    async sair() {
        try { await fetch(config.apiAuth + "/logout", { method: "POST" }); } catch (e) { /* ignora */ }
        window.location.href = config.paginaLogin;
    },

    async listar() {
        const r = await api.requisicao(config.apiTarefas);
        return Tarefa.deLista(await r.json());
    },

    async criar(dados) {
        const r = await api.requisicao(config.apiTarefas, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(dados)
        });
        return new Tarefa(await r.json());
    },

    async concluir(id) {
        await api.requisicao(config.apiTarefas + "/" + id, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ concluida: true })
        });
    },

    async excluir(id) {
        await api.requisicao(config.apiTarefas + "/" + id, { method: "DELETE" });
    },

    // Baixa tarefas.json ou tarefas.xml
    async exportar(formato) {
        const r = await api.requisicao(config.apiTarefas + "/exportar?formato=" + formato);
        const blob = await r.blob();
        const link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.download = "tarefas." + formato;
        document.body.appendChild(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(link.href);
    }
};
