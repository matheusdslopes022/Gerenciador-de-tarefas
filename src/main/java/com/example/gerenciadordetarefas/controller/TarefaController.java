package com.example.gerenciadordetarefas.controller;

import com.example.gerenciadordetarefas.auth.AuthHelper;
import com.example.gerenciadordetarefas.dto.TarefaAtualizacao;
import com.example.gerenciadordetarefas.dto.TarefaRequest;
import com.example.gerenciadordetarefas.dto.TarefaResponse;
import com.example.gerenciadordetarefas.exception.NaoAutenticadoException;
import com.example.gerenciadordetarefas.exception.RequisicaoInvalidaException;
import com.example.gerenciadordetarefas.service.TarefaService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/** Todas as rotas exigem login e só mexem nas tarefas do usuário logado. */
@RestController
@RequestMapping("/api/tarefas")
public class TarefaController {

    private final TarefaService service;
    private final AuthHelper auth;

    public TarefaController(TarefaService service, AuthHelper auth) {
        this.service = service;
        this.auth = auth;
    }

    @GetMapping
    public List<TarefaResponse> listar(HttpServletRequest http) {
        return service.listar(usuarioLogado(http));
    }

    // Exportação: GET /api/tarefas/exportar?formato=json  (ou xml). Baixa como arquivo.
    @GetMapping("/exportar")
    public ResponseEntity<?> exportar(@RequestParam(defaultValue = "json") String formato,
                                      HttpServletRequest http) {
        String uid = usuarioLogado(http);
        return switch (formato.toLowerCase()) {
            case "json" -> ResponseEntity.ok()
                    .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"tarefas.json\"")
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(service.listar(uid));
            case "xml" -> ResponseEntity.ok()
                    .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"tarefas.xml\"")
                    .contentType(MediaType.APPLICATION_XML)
                    .body(service.exportarXml(uid));
            default -> throw new RequisicaoInvalidaException("Formato inválido. Use json ou xml.");
        };
    }

    @GetMapping("/{id}")
    public TarefaResponse buscar(@PathVariable String id, HttpServletRequest http) {
        return service.buscar(usuarioLogado(http), id);
    }

    @PostMapping
    public ResponseEntity<TarefaResponse> criar(@Valid @RequestBody TarefaRequest req,
                                                HttpServletRequest http) {
        return ResponseEntity.status(201).body(service.criar(usuarioLogado(http), req));
    }

    // Atualização parcial: só altera os campos enviados.
    // O botão "Concluir" do front envia apenas {"concluida": true}.
    @PutMapping("/{id}")
    public TarefaResponse atualizar(@PathVariable String id,
                                    @Valid @RequestBody TarefaAtualizacao dados,
                                    HttpServletRequest http) {
        return service.atualizar(usuarioLogado(http), id, dados);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> excluir(@PathVariable String id, HttpServletRequest http) {
        service.excluir(usuarioLogado(http), id);
        return ResponseEntity.noContent().build();
    }

    private String usuarioLogado(HttpServletRequest http) {
        return auth.usuarioId(http).orElseThrow(() -> new NaoAutenticadoException("Não autenticado"));
    }
}
