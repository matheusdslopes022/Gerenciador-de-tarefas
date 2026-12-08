package com.example.gerenciadordetarefas.dto;

import com.example.gerenciadordetarefas.model.Tarefa;

/** Dados devolvidos ao cliente. Não expõe o usuarioId (detalhe interno). */
public record TarefaResponse(
        String id,
        String descricao,
        String categoria,
        String prioridade,
        String data,
        boolean concluida
) {
    public static TarefaResponse de(Tarefa t) {
        return new TarefaResponse(t.getId(), t.getDescricao(), t.getCategoria(),
                t.getPrioridade(), t.getData(), t.isConcluida());
    }
}
