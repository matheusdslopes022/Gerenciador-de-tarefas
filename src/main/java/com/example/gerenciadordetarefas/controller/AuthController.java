package com.example.gerenciadordetarefas.controller;

import com.example.gerenciadordetarefas.auth.AuthHelper;
import com.example.gerenciadordetarefas.dto.LoginRequest;
import com.example.gerenciadordetarefas.dto.RegistroRequest;
import com.example.gerenciadordetarefas.dto.UsuarioResponse;
import com.example.gerenciadordetarefas.exception.NaoAutenticadoException;
import com.example.gerenciadordetarefas.model.Usuario;
import com.example.gerenciadordetarefas.service.AuthService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService service;
    private final AuthHelper auth;

    public AuthController(AuthService service, AuthHelper auth) {
        this.service = service;
        this.auth = auth;
    }

    @PostMapping("/register")
    public ResponseEntity<UsuarioResponse> cadastrar(@Valid @RequestBody RegistroRequest req,
                                                     HttpServletRequest http) {
        Usuario u = service.cadastrar(req);
        return comCookie(http, u);
    }

    @PostMapping("/login")
    public ResponseEntity<UsuarioResponse> entrar(@Valid @RequestBody LoginRequest req,
                                                  HttpServletRequest http) {
        Usuario u = service.entrar(req);
        return comCookie(http, u);
    }

    @PostMapping("/logout")
    public ResponseEntity<Map<String, Boolean>> sair(HttpServletRequest http) {
        return ResponseEntity.ok()
                .header(AuthHelper.cabecalho(), auth.cookieLogout(http))
                .body(Map.of("ok", true));
    }

    @GetMapping("/me")
    public UsuarioResponse eu(HttpServletRequest http) {
        String uid = auth.usuarioId(http)
                .orElseThrow(() -> new NaoAutenticadoException("Não autenticado"));
        return UsuarioResponse.de(service.buscarPorId(uid));
    }

    private ResponseEntity<UsuarioResponse> comCookie(HttpServletRequest http, Usuario u) {
        return ResponseEntity.ok()
                .header(AuthHelper.cabecalho(), auth.cookieLogin(http, u.getId()))
                .body(UsuarioResponse.de(u));
    }
}
