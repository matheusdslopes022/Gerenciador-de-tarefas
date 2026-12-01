package com.example.gerenciadordetarefas.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/** Dados recebidos ao CRIAR uma tarefa (todos obrigatórios). */
public record TarefaRequest(
        @NotBlank(message = "Por favor, preencha a descrição!")
        @Size(max = 200, message = "A descrição deve ter no máximo 200 caracteres.")
        String descricao,

        @NotBlank(message = "Por favor, escolha a categoria!")
        @Pattern(regexp = "Pessoal|Estudos|Trabalho|Outros",
                message = "Categoria inválida. Use: Pessoal, Estudos, Trabalho ou Outros.")
        String categoria,

        @NotBlank(message = "Por favor, escolha a prioridade!")
        @Pattern(regexp = "baixa|media|alta",
                message = "Prioridade inválida. Use: baixa, media ou alta.")
        String prioridade,

        @NotBlank(message = "Por favor, escolha a data!")
        @Pattern(regexp = "\\d{4}-\\d{2}-\\d{2}",
                message = "Data inválida. Use o formato AAAA-MM-DD.")
        String data
) {}
