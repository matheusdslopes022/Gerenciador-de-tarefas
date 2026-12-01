package com.example.gerenciadordetarefas.dto;

import com.example.gerenciadordetarefas.model.Usuario;

public record UsuarioResponse(String nome, String email) {
    public static UsuarioResponse de(Usuario u) {
        return new UsuarioResponse(u.getNome(), u.getEmail());
    }
}
