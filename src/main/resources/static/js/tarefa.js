/* ===== CLASSE Tarefa: cada tarefa da API vira um objeto com comportamento ===== */
class Tarefa {
    constructor({ id, descricao, categoria, prioridade, data, concluida = false }) {
        this.id = id;
        this.descricao = descricao;
        this.categoria = categoria;
        this.prioridade = prioridade;
        this.data = data;           // formato AAAA-MM-DD, como vem do servidor
        this.concluida = concluida;
    }

    // Data de hoje no mesmo formato da tarefa (AAAA-MM-DD)
    static dataDeHoje() {
        const hoje = new Date();
        const ano = hoje.getFullYear();
        const mes = String(hoje.getMonth() + 1).padStart(2, "0");
        const dia = String(hoje.getDate()).padStart(2, "0");
        return `${ano}-${mes}-${dia}`;
    }

    // Transforma a lista de objetos simples (JSON) em uma lista de Tarefa
    static deLista(lista) {
        return lista.map(dados => new Tarefa(dados));
    }

    // "concluida", "atrasada" ou "pendente"
    situacao() {
        if (this.concluida) return "concluida";
        if (this.data < Tarefa.dataDeHoje()) return "atrasada";
        return "pendente";
    }

    // Nome da situação para mostrar na tela
    situacaoTexto() {
        return config.nomesSituacao[this.situacao()];
    }

    // 2026-10-01 vira 01/10/2026
    dataFormatada() {
        const [ano, mes, dia] = this.data.split("-");
        return `${dia}/${mes}/${ano}`;
    }

    // Usado na busca: a descrição contém o texto?
    contem(texto) {
        return this.descricao.toLowerCase().includes(texto.toLowerCase());
    }
}
