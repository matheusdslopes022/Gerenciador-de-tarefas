package com.example.gerenciadordetarefas.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record RegistroRequest(
        @NotBlank(message = "Por favor, preencha seu nome!")
        @Size(max = 100, message = "O nome deve ter no máximo 100 caracteres.")
        String nome,

        @NotBlank(message = "Por favor, digite um e-mail válido!")
        @Pattern(regexp = "^\\s*[^\\s@]+@[^\\s@]+\\.[^\\s@]+\\s*$",
                message = "Por favor, digite um e-mail válido!")
        String email,

        @NotBlank(message = "A senha precisa ter pelo menos 6 caracteres!")
        @Size(min = 6, max = 100, message = "A senha precisa ter pelo menos 6 caracteres!")
        String senha
) {}
