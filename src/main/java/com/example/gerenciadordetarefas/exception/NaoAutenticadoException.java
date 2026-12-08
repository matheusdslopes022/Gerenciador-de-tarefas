package com.example.gerenciadordetarefas.exception;

/** Usuário sem login válido ou com credenciais incorretas (HTTP 401). */
public class NaoAutenticadoException extends RuntimeException {
    public NaoAutenticadoException(String mensagem) { super(mensagem); }
}
