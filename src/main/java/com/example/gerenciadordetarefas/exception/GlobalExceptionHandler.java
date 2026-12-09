package com.example.gerenciadordetarefas.exception;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataAccessException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Tratamento de erros centralizado. Todo erro volta como JSON:
 * { "status": 404, "erro": "mensagem", "timestamp": "...", "campos": {...} }
 * A chave "erro" é a que o front-end já lê.
 */
@RestControllerAdvice
public class GlobalExceptionHandler {

    private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);

    @ExceptionHandler(NaoAutenticadoException.class)
    public ResponseEntity<Map<String, Object>> naoAutenticado(NaoAutenticadoException e) {
        return resposta(HttpStatus.UNAUTHORIZED, e.getMessage(), null);
    }

    @ExceptionHandler(RecursoNaoEncontradoException.class)
    public ResponseEntity<Map<String, Object>> naoEncontrado(RecursoNaoEncontradoException e) {
        return resposta(HttpStatus.NOT_FOUND, e.getMessage(), null);
    }

    @ExceptionHandler(ConflitoException.class)
    public ResponseEntity<Map<String, Object>> conflito(ConflitoException e) {
        return resposta(HttpStatus.CONFLICT, e.getMessage(), null);
    }

    @ExceptionHandler(RequisicaoInvalidaException.class)
    public ResponseEntity<Map<String, Object>> invalida(RequisicaoInvalidaException e) {
        return resposta(HttpStatus.BAD_REQUEST, e.getMessage(), null);
    }

    /** Falha nas anotações de validação (@NotBlank, @Pattern, ...) dos DTOs. */
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, Object>> validacao(MethodArgumentNotValidException e) {
        Map<String, String> campos = new LinkedHashMap<>();
        e.getBindingResult().getFieldErrors()
                .forEach(f -> campos.putIfAbsent(f.getField(), f.getDefaultMessage()));
        String primeira = campos.values().stream().findFirst().orElse("Dados inválidos.");
        return resposta(HttpStatus.BAD_REQUEST, primeira, campos);
    }

    /** JSON malformado ou ausente. */
    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<Map<String, Object>> corpoIlegivel(HttpMessageNotReadableException e) {
        return resposta(HttpStatus.BAD_REQUEST, "Corpo da requisição inválido ou ausente.", null);
    }

<<<<<<< HEAD
    /** Problema ao falar com o MongoDB. 503*/
    @ExceptionHandler({DataAccessException.class, com.mongodb.MongoException.class})
    public ResponseEntity<Map<String, Object>> banco(Exception e) {
=======
    /** Problema ao falar com o MongoDB. */
    @ExceptionHandler(DataAccessException.class)
    public ResponseEntity<Map<String, Object>> banco(DataAccessException e) {
>>>>>>> 06a192436e223427c39a9c56971d0f3cad0967b1
        log.error("Erro de acesso ao banco de dados", e);
        return resposta(HttpStatus.SERVICE_UNAVAILABLE,
                "Não foi possível acessar o banco de dados. Tente novamente.", null);
    }
<<<<<<< HEAD
 
=======

>>>>>>> 06a192436e223427c39a9c56971d0f3cad0967b1
    private static ResponseEntity<Map<String, Object>> resposta(HttpStatus status, String mensagem,
                                                                Map<String, String> campos) {
        Map<String, Object> corpo = new LinkedHashMap<>();
        corpo.put("status", status.value());
        corpo.put("erro", mensagem);
        corpo.put("timestamp", Instant.now().toString());
        if (campos != null && !campos.isEmpty()) corpo.put("campos", campos);
        return ResponseEntity.status(status).body(corpo);
    }
}
