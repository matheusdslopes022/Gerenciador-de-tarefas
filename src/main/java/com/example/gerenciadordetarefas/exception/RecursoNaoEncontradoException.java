package com.example.gerenciadordetarefas.exception;

/** Registro inexistente ou que pertence a outro usuário (HTTP 404). */
public class RecursoNaoEncontradoException extends RuntimeException {
    public RecursoNaoEncontradoException(String mensagem) { super(mensagem); }
}
