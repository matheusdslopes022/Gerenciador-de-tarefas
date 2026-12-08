package com.example.gerenciadordetarefas.service;

import com.example.gerenciadordetarefas.auth.SenhaHasher;
import com.example.gerenciadordetarefas.dto.LoginRequest;
import com.example.gerenciadordetarefas.dto.RegistroRequest;
import com.example.gerenciadordetarefas.exception.ConflitoException;
import com.example.gerenciadordetarefas.exception.NaoAutenticadoException;
import com.example.gerenciadordetarefas.model.Usuario;
import com.example.gerenciadordetarefas.repository.UsuarioRepository;
import org.springframework.stereotype.Service;

/** Regras de cadastro e login. O controller só cuida de HTTP e cookie. */
@Service
public class AuthService {

    private final UsuarioRepository usuarios;

    public AuthService(UsuarioRepository usuarios) {
        this.usuarios = usuarios;
    }

    public Usuario cadastrar(RegistroRequest req) {
        String email = req.email().trim().toLowerCase();
        if (usuarios.findByEmail(email).isPresent()) {
            throw new ConflitoException("Este e-mail já está cadastrado!");
        }
        Usuario u = new Usuario();
        u.setNome(req.nome().trim());
        u.setEmail(email);
        u.setSenhaHash(SenhaHasher.gerar(req.senha()));
        return usuarios.save(u);
    }

    public Usuario entrar(LoginRequest req) {
        String email = req.email().trim().toLowerCase();
        return usuarios.findByEmail(email)
                .filter(u -> SenhaHasher.confere(req.senha(), u.getSenhaHash()))
                .orElseThrow(() -> new NaoAutenticadoException("E-mail ou senha incorretos."));
    }

    public Usuario buscarPorId(String id) {
        return usuarios.findById(id)
                .orElseThrow(() -> new NaoAutenticadoException("Não autenticado"));
    }
}
