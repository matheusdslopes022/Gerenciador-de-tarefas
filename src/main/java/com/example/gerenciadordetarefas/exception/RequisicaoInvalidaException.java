package com.example.gerenciadordetarefas.exception;

/** Regra de negócio violada, por exemplo data inexistente (HTTP 400). */
public class RequisicaoInvalidaException extends RuntimeException {
    public RequisicaoInvalidaException(String mensagem) { super(mensagem); }
}
