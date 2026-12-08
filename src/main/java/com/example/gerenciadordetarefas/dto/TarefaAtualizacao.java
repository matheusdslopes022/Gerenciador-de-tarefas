package com.example.gerenciadordetarefas.dto;

import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/**
 * Dados recebidos ao ATUALIZAR uma tarefa. Todos os campos são opcionais:
 * só os que vierem preenchidos são alterados. Assim o botão "Concluir" do front
 * continua enviando apenas {"concluida": true}.
 */
public record TarefaAtualizacao(
        @Pattern(regexp = ".*\\S.*", message = "A descrição não pode ficar em branco.")
        @Size(max = 200, message = "A descrição deve ter no máximo 200 caracteres.")
        String descricao,

        @Pattern(regexp = "Pessoal|Estudos|Trabalho|Outros",
                message = "Categoria inválida. Use: Pessoal, Estudos, Trabalho ou Outros.")
        String categoria,

        @Pattern(regexp = "baixa|media|alta",
                message = "Prioridade inválida. Use: baixa, media ou alta.")
        String prioridade,

        @Pattern(regexp = "\\d{4}-\\d{2}-\\d{2}",
                message = "Data inválida. Use o formato AAAA-MM-DD.")
        String data,

        Boolean concluida
) {}
