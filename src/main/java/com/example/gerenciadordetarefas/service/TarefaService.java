package com.example.gerenciadordetarefas.service;

import com.example.gerenciadordetarefas.dto.TarefaAtualizacao;
import com.example.gerenciadordetarefas.dto.TarefaRequest;
import com.example.gerenciadordetarefas.dto.TarefaResponse;
import com.example.gerenciadordetarefas.exception.RecursoNaoEncontradoException;
import com.example.gerenciadordetarefas.exception.RequisicaoInvalidaException;
import com.example.gerenciadordetarefas.model.Tarefa;
import com.example.gerenciadordetarefas.repository.TarefaRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.List;

/** Regras de negócio das tarefas. Toda operação é restrita ao usuário dono da tarefa. */
@Service
public class TarefaService {

    private final TarefaRepository tarefas;

    public TarefaService(TarefaRepository tarefas) {
        this.tarefas = tarefas;
    }

    public List<TarefaResponse> listar(String usuarioId) {
        return tarefas.findByUsuarioId(usuarioId).stream().map(TarefaResponse::de).toList();
    }

    public TarefaResponse buscar(String usuarioId, String id) {
        return TarefaResponse.de(obter(usuarioId, id));
    }

    public TarefaResponse criar(String usuarioId, TarefaRequest req) {
        validarData(req.data());
        Tarefa t = new Tarefa();
        t.setDescricao(req.descricao().trim());
        t.setCategoria(req.categoria());
        t.setPrioridade(req.prioridade());
        t.setData(req.data());
        t.setConcluida(false);
        t.setUsuarioId(usuarioId); // a tarefa pertence a quem está logado
        return TarefaResponse.de(tarefas.save(t));
    }

    /** Atualiza somente os campos enviados (os nulos são ignorados). */
    public TarefaResponse atualizar(String usuarioId, String id, TarefaAtualizacao dados) {
        Tarefa t = obter(usuarioId, id);
        if (dados.descricao() != null) t.setDescricao(dados.descricao().trim());
        if (dados.categoria() != null) t.setCategoria(dados.categoria());
        if (dados.prioridade() != null) t.setPrioridade(dados.prioridade());
        if (dados.data() != null) {
            validarData(dados.data());
            t.setData(dados.data());
        }
        if (dados.concluida() != null) t.setConcluida(dados.concluida());
        return TarefaResponse.de(tarefas.save(t));
    }

    public void excluir(String usuarioId, String id) {
        tarefas.delete(obter(usuarioId, id));
    }

    /** Gera o conteúdo XML com todas as tarefas do usuário. */
    public String exportarXml(String usuarioId) {
        StringBuilder xml = new StringBuilder();
        xml.append("<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<tarefas>\n");
        for (TarefaResponse t : listar(usuarioId)) {
            xml.append("  <tarefa id=\"").append(esc(t.id())).append("\">\n");
            xml.append("    <descricao>").append(esc(t.descricao())).append("</descricao>\n");
            xml.append("    <categoria>").append(esc(t.categoria())).append("</categoria>\n");
            xml.append("    <prioridade>").append(esc(t.prioridade())).append("</prioridade>\n");
            xml.append("    <data>").append(esc(t.data())).append("</data>\n");
            xml.append("    <concluida>").append(t.concluida()).append("</concluida>\n");
            xml.append("  </tarefa>\n");
        }
        return xml.append("</tarefas>\n").toString();
    }

    // Busca a tarefa e confere o dono. Se for de outro usuário, responde 404 (não revela que existe).
    private Tarefa obter(String usuarioId, String id) {
        return tarefas.findById(id)
                .filter(t -> usuarioId.equals(t.getUsuarioId()))
                .orElseThrow(() -> new RecursoNaoEncontradoException("Tarefa não encontrada."));
    }

    private static void validarData(String data) {
        try {
            LocalDate.parse(data);
        } catch (DateTimeParseException e) {
            throw new RequisicaoInvalidaException("Data inválida. Use uma data real no formato AAAA-MM-DD.");
        }
    }

    private static String esc(String s) {
        if (s == null) return "";
        return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
                .replace("\"", "&quot;").replace("'", "&apos;");
    }
}
