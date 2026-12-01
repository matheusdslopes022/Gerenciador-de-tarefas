# Gerenciador de Tarefas

**Integrantes:** _(preencher)_
**Disciplinas:** Back-end II e Front-end III

## Objetivo

Aplicação web para organizar tarefas pessoais. Cada usuário cria uma conta, faz login e gerencia apenas as próprias tarefas (criar, listar, editar, concluir, excluir), com filtros, busca, gráficos, tema escuro e exportação em JSON ou XML.

## Tecnologias

- Java 17, Spring Boot (Web MVC, Data MongoDB, Validation)
- MongoDB (Atlas ou local)
- HTML, CSS e JavaScript puro (`fetch`, `async/await`), Chart.js

## Requisitos

- JDK 17 ou superior
- MongoDB local **ou** uma conta gratuita no MongoDB Atlas
- Maven (já incluso pelo wrapper `mvnw`)

## Configuração do banco

1. Copie `.env.example` para `.env` (mesma pasta do `pom.xml`).
2. Preencha `spring.mongodb.uri` com a sua string de conexão e `app.auth.secret` com um texto aleatório de pelo menos 16 caracteres.
3. Sem `.env`, a aplicação usa `mongodb://localhost:27017/gerenciador_tarefas`.

O `.env` está no `.gitignore` e **nunca deve ser enviado ao repositório**. As coleções (`usuarios` e `tarefas`) são criadas automaticamente no primeiro uso.

## Como rodar

```bash
./mvnw spring-boot:run        # Linux/macOS
mvnw.cmd spring-boot:run      # Windows
```

Abra http://localhost:8080 e crie uma conta em `login.html`.

## API própria (REST, JSON)

Autenticação por cookie `tf_auth` (HttpOnly, assinado com HMAC). Rotas de tarefas exigem login.

| Método | Rota | Descrição |
|---|---|---|
| POST | `/api/auth/register` | Cadastra usuário e já faz login |
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/logout` | Logout |
| GET | `/api/auth/me` | Usuário logado |
| GET | `/api/tarefas` | Lista as tarefas do usuário |
| GET | `/api/tarefas/{id}` | Busca uma tarefa |
| POST | `/api/tarefas` | Cria (retorna 201) |
| PUT | `/api/tarefas/{id}` | Atualiza (parcial: só os campos enviados) |
| DELETE | `/api/tarefas/{id}` | Exclui (204) |
| GET | `/api/tarefas/exportar?formato=json\|xml` | Baixa o arquivo `tarefas.json` ou `tarefas.xml` |

Corpo de criação: `{"descricao": "...", "categoria": "Pessoal|Estudos|Trabalho|Outros", "prioridade": "baixa|media|alta", "data": "AAAA-MM-DD"}`

Erros voltam sempre em JSON: `{"status": 400, "erro": "mensagem", "timestamp": "...", "campos": {"campo": "mensagem"}}`.

## Back-end II: onde está cada requisito

| Requisito | Onde |
|---|---|
| API REST / CRUD | `controller/TarefaController.java`, `controller/AuthController.java` |
| Camada Service | `service/TarefaService.java`, `service/AuthService.java` |
| DTOs | pacote `dto/` (`TarefaRequest`, `TarefaAtualizacao`, `TarefaResponse`, `RegistroRequest`, `LoginRequest`, `UsuarioResponse`) |
| Validação | anotações do Bean Validation nos DTOs (`@NotBlank`, `@Size`, `@Pattern`) + `@Valid` nos controllers; dependência `spring-boot-starter-validation` no `pom.xml` |
| Tratamento de erros | `exception/GlobalExceptionHandler.java` (`@RestControllerAdvice`) e exceções em `exception/` |
| Exportação JSON/XML | `TarefaController#exportar` e `TarefaService#exportarXml` |
| Autenticação | `auth/` (PBKDF2 para senha, cookie assinado com HMAC-SHA256) |
| Banco de dados | `model/` (`@Document`) e `repository/` (`MongoRepository`) |

## Por que MongoDB (e não banco relacional)

O MongoDB é um banco **orientado a documentos**: cada registro é um documento JSON-like dentro de uma coleção, sem esquema rígido nem tabelas com chaves estrangeiras obrigatórias. Isso combina bem com tarefas, que são objetos pequenos e independentes.

- Em vez de JPA/Hibernate, usamos Spring Data MongoDB: `@Document` marca a classe que vira documento, `@Id` o identificador, e `MongoRepository` entrega o CRUD pronto (`save`, `findById`, `delete`...), além de consultas derivadas do nome do método, como `findByUsuarioId`.
- Há duas coleções: `usuarios` e `tarefas`. Não existe relacionamento imposto pelo banco; a ligação é feita por **referência**: cada tarefa guarda o `usuarioId` do dono. A garantia de que um usuário só acessa as próprias tarefas é feita na camada Service.
- Não há JOIN: para listar as tarefas de alguém, consultamos `tarefas` filtrando por `usuarioId`.
- Por ser flexível, campos novos podem ser adicionados sem migração.

## Front-end III: onde está cada requisito

Arquivos em `src/main/resources/static/`:

| Arquivo | Papel |
|---|---|
| `index.html` | Página principal (HTML semântico e responsivo) |
| `js/config.js` | **Objetos literais** `config` (rotas, categorias, cores, textos) e `estado` (tarefas, carregando, erro, gráficos) |
| `js/tarefa.js` | **Classe `Tarefa`** (construtor, `situacao()`, `situacaoTexto()`, `dataFormatada()`, `contem()`, métodos estáticos `dataDeHoje()` e `deLista()`) |
| `js/api.js` | Objeto `api`: todas as chamadas `fetch` com `async/await` e `try/catch` nos chamadores |
| `js/graficos.js` | Gráficos com Chart.js |
| `js/ui.js` | Desenho da tela: lista, cards, dashboard, filtros, formulário, mensagens |
| `js/app.js` | Liga eventos e orquestra API + interface |
| `estado.css` | Estilos de carregamento, erro e avisos |

| Requisito | Onde |
|---|---|
| Classe/função construtora | `class Tarefa` em `js/tarefa.js`; a API devolve objetos `Tarefa` (`api.listar`) |
| Objetos literais | `config` e `estado` em `js/config.js`; `api` em `js/api.js`; `elementos` em `js/ui.js` |
| Mensagem de carregamento | `mostrarCarregando()` em `js/ui.js` ("Carregando tarefas…") |
| Mensagem de erro visível | `mostrarErroDeCarregamento()` (com botão "Tentar novamente"), `mostrarAviso()` (aviso no canto da tela) e `mostrarErroCampo()` (erro ao lado do campo do formulário) |
| Ausência de resultados | `mostrarTarefas()` em `js/ui.js` |
| Consumo da API | `js/api.js` |
| Exportação | Botões "JSON" e "XML" no topo; `api.exportar()` e `exportarTarefas()` |
| Tema escuro, filtros, busca, gráficos | `js/ui.js` e `js/graficos.js` |
