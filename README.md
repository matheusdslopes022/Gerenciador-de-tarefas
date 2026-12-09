# TaskFlow — Gerenciador de Tarefas

## Início rápido

Quer só rodar o projeto? Instale o [Docker Desktop](https://www.docker.com/products/docker-desktop) e, na pasta do projeto, execute:

```bash
docker compose up --build
```

Depois abra http://localhost:8080/login.html, crie uma conta e entre. Outras formas de rodar (com ou sem Docker) estão na [seção 5](#5-como-executar).

Origem do projeto: esta aplicação foi desenvolvida na residência de Front-end do Instituto Hardware e, depois, aproveitada e adaptada para a realização dos dois trabalhos finais acima (Back-end II e Front-end III). Por isso um único projeto atende aos requisitos das duas disciplinas.

Trabalho final das disciplinas Desenvolvimento Back-end II (TSI-4AN) e Desenvolvimento Front-end III, com a Prof.ª Maria Eduarda Carvalho.

- **Integrante:** Matheus Dos Santos Lopes
- **Disciplinas atendidas:** Back-end II (Java + Spring Boot) e Front-end III (JavaScript, DOM, eventos e fetch)

## 1. Objetivo

Aplicação web para organizar tarefas pessoais. Cada usuário cria uma conta, entra no sistema e gerencia somente as suas tarefas: cadastra, consulta, filtra, busca, conclui, exclui e exporta a lista em JSON ou XML. A tela principal tem painel com totais e gráficos por situação (pendente, concluída, atrasada) e por categoria, além de tema claro/escuro.

## 2. Tecnologias

| Camada | Tecnologia |
|---|---|
| Back-end | Java, Spring Boot (Web, Validation, Spring Data MongoDB) |
| Banco de dados | MongoDB (local ou MongoDB Atlas) |
| Front-end | HTML5 semântico, CSS3 (responsivo) e JavaScript puro |
| Gráficos | Chart.js (via CDN, precisa de internet) |
| Segurança | Senha com PBKDF2 e cookie de login assinado com HMAC (somente JDK) |

A versão do Java e do Spring Boot está definida no pom.xml.

## 3. Decisões do projeto

### Por que MongoDB e não um banco relacional?

O enunciado do Back-end II cita bancos relacionais (H2, MySQL, PostgreSQL) com JPA. Foi usado MongoDB, conforme combinado com a professora, pelos seguintes motivos:

- Os dados são simples: duas coleções, sem consultas complexas com joins.
- Os documentos do Mongo são parecidos com o JSON que a API e a interface já trocam.
- O esquema flexível facilita evoluir o projeto sem migrações.
- O MongoDB Atlas tem plano gratuito na nuvem, o que facilitou publicar o projeto.
- O Spring Data MongoDB mantém o mesmo padrão Repository do Spring Data JPA, então a arquitetura em camadas continua igual.

O que muda com isso: o Mongo não tem chave estrangeira. O relacionamento entre usuarios e tarefas é feito pelo campo usuarioId e a integridade é garantida na camada Service (TarefaService.obter() só devolve a tarefa se ela pertencer ao usuário logado).

### API pública

O Front-end III pede o consumo de uma API pública. Aqui o fetch() consome a API REST própria do projeto (Spring Boot), conforme combinado com a professora. As requisições reais estão em static/js/api.js.

## 4. Estrutura do projeto

```text
src/main/java/com/example/gerenciadordetarefas/
├── controller/   AuthController, TarefaController
├── service/      AuthService, TarefaService
├── repository/   UsuarioRepository, TarefaRepository
├── model/        Usuario, Tarefa (documentos do MongoDB)
├── dto/          TarefaRequest, TarefaAtualizacao, TarefaResponse,
│                 RegistroRequest, LoginRequest, UsuarioResponse
├── exception/    GlobalExceptionHandler + exceções de negócio
└── auth/         SenhaHasher, TokenService, AuthHelper

src/main/resources/
├── application.properties
└── static/       (interface web)
    ├── index.html, login.html
    ├── style.css, tema.css, responsivo.css, estado.css, login.css
    ├── login.js
    └── js/       config.js, tarefa.js, api.js, ui.js, graficos.js, app.js
```

## 5. Como executar

Cada pessoa roda o projeto no próprio computador, com o próprio banco de dados. **Não é preciso senha nem acesso ao banco do autor.**

### Antes de tudo: baixe o projeto

```bash
git clone https://github.com/matheusdslopes022/Gerenciador-de-tarefas.git
cd Gerenciador-de-tarefas
```

Ou use o botão verde **Code > Download ZIP** no GitHub, extraia e abra a pasta no terminal.

Escolha **uma** das opções abaixo.

### Opção A — Docker (a mais fácil, não precisa instalar Java nem Mongo)

1. Instale o [Docker Desktop](https://www.docker.com/products/docker-desktop) e deixe-o aberto.
2. No terminal, dentro da pasta do projeto:
   ```bash
   docker compose up --build
   ```
3. Espere aparecer `Started GerenciadorDeTarefasApplication` (a primeira vez demora alguns minutos).
4. Abra http://localhost:8080/login.html, crie uma conta e entre.

Para parar: `Ctrl+C`. Para apagar também os dados: `docker compose down -v`.

### Opção B — Sem Docker, com MongoDB Atlas (banco gratuito na nuvem)

Precisa de: **JDK 17 ou superior** (confira com `java -version`) e uma conta gratuita no [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).

1. No Atlas, crie um cluster gratuito (M0).
2. **Database Access > Add New Database User**: crie um usuário e uma senha (anote os dois).
3. **Network Access > Add IP Address**: escolha "Allow access from anywhere" (ou o seu IP).
4. **Clusters > Connect > Drivers**: copie a string de conexão, parecida com:
   ```
   mongodb+srv://USUARIO:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```
   Troque `<password>` pela sua senha e coloque o nome do banco antes do `?`:
   ```
   mongodb+srv://USUARIO:SUASENHA@cluster0.xxxxx.mongodb.net/gerenciador_tarefas?retryWrites=true&w=majority
   ```
5. Na pasta do projeto, copie o arquivo de exemplo para `.env`:
   - Windows: `copy .env.example .env`
   - Linux/macOS: `cp .env.example .env`
6. Abra o `.env` e troque o valor de `MONGODB_URI` pela string do passo 4. (Opcional: preencha `AUTH_SECRET` com um texto aleatório de 16+ caracteres.)
7. Rode:
   - Windows: `mvnw.cmd spring-boot:run`
   - Linux/macOS: `./mvnw spring-boot:run`
8. Abra http://localhost:8080/login.html.

### Opção C — Sem Docker, com MongoDB instalado na máquina

Precisa de: **JDK 17 ou superior** e o [MongoDB Community Server](https://www.mongodb.com/try/download/community) rodando em `localhost:27017`. Nesse caso **não precisa de `.env`**. Basta rodar:

- Windows: `mvnw.cmd spring-boot:run`
- Linux/macOS: `./mvnw spring-boot:run`

e abrir http://localhost:8080/login.html.

### Variáveis de ambiente (arquivo `.env`, todas opcionais)

| Variável | Descrição | Padrão |
|---|---|---|
| `MONGODB_URI` | Endereço de conexão do MongoDB | `mongodb://localhost:27017/gerenciador_tarefas` |
| `AUTH_SECRET` | Segredo para assinar o cookie de login (mínimo 16 caracteres) | segredo temporário (os logins são perdidos ao reiniciar) |
| `PORT` | Porta do servidor | `8080` |

O `.env` fica só no seu computador (está no `.gitignore`). **Nunca** coloque senhas no `.env.example` nem envie o `.env` para o GitHub.

### Problemas comuns

- **Erro de conexão / 503 / "Connection refused"**: o MongoDB não está acessível. Na Opção A confira se o Docker Desktop está aberto; na B confira a string no `.env` e o Network Access do Atlas; na C confira se o MongoDB está rodando.
- **"Authentication failed" (Atlas)**: usuário ou senha errados na string. Se a senha tiver caracteres especiais (`@`, `:`, `/`, `#`), troque por uma senha só com letras e números.
- **`mvnw` não funciona**: instale o JDK 17+ e abra um terminal novo.
- **Porta 8080 ocupada**: defina `PORT=8081` no `.env` e acesse http://localhost:8081/login.html.

## 6. API REST

Todas as respostas de erro seguem o formato `{ "status", "erro", "timestamp", "campos" }`.

### Autenticação — /api/auth

| Método | Rota | Descrição |
|---|---|---|
| POST | `/register` | Cria a conta e já faz login (define o cookie) |
| POST | `/login` | Entra no sistema |
| POST | `/logout` | Sai (apaga o cookie) |
| GET | `/me` | Dados do usuário logado |

### Tarefas — /api/tarefas (exige login)

| Método | Rota | Descrição | Sucesso |
|---|---|---|---|
| GET | `/api/tarefas` | Lista as tarefas do usuário | 200 |
| GET | `/api/tarefas/{id}` | Busca uma tarefa | 200 |
| POST | `/api/tarefas` | Cria uma tarefa | 201 |
| PUT | `/api/tarefas/{id}` | Atualiza (parcial: só altera os campos enviados) | 200 |
| DELETE | `/api/tarefas/{id}` | Exclui | 204 |
| GET | `/api/tarefas/exportar?formato=json ou xml` | Baixa o arquivo tarefas.json ou tarefas.xml | 200 |

Códigos de erro: 400 (dados inválidos), 401 (não autenticado), 404 (tarefa não encontrada ou de outro usuário), 409 (e-mail já cadastrado), 503 (falha no banco).

## 7. Modelo de dados

Coleção usuarios: id, nome, email, senhaHash

Coleção tarefas: id, descricao, categoria (Pessoal, Estudos, Trabalho, Outros), prioridade (baixa, media, alta), data (AAAA-MM-DD), concluida, usuarioId

Relacionamento: um usuário tem várias tarefas (tarefas.usuarioId → usuarios.id).

## 8. Onde estão os requisitos

### Back-end II

| Requisito | Onde |
|---|---|
| Spring Boot em camadas | controller/, service/, repository/ |
| Entidades | model/Usuario.java, model/Tarefa.java (@Document) |
| DTOs de entrada e saída | dto/ |
| Validações | Anotações nos DTOs (@NotBlank, @Pattern, @Size, @Valid nos controllers) e TarefaService.validarData() |
| Endpoints REST e erros | TarefaController, AuthController, exception/GlobalExceptionHandler |
| Banco e relacionamento | MongoDB, Tarefa.usuarioId → Usuario.id |
| Persistência | Spring Data MongoDB (MongoRepository) |
| CRUD | TarefaController + TarefaService (criar, listar/buscar, atualizar, excluir) |
| Interface web | src/main/resources/static/ |
| Exportação JSON/XML | GET /api/tarefas/exportar → TarefaController.exportar() e TarefaService.exportarXml(); botões "⬇ JSON" e "⬇ XML" na tela, tratados por exportarTarefas() (app.js) e api.exportar() (api.js) |
| Regras de negócio | Tarefa só acessível pelo dono; e-mail único; data precisa ser real; senha com hash e salt |

### Front-end III

| Requisito | Onde |
|---|---|
| HTML semântico e responsivo | index.html (aside, nav, main, header, section, form) e responsivo.css |
| Objetos literais | config e estado em js/config.js; também api (api.js) e elementos (ui.js) |
| Classe e método | class Tarefa em js/tarefa.js: situacao(), situacaoTexto(), dataFormatada(), contem(). Usada em ui.js (filtrarTarefas, criarCard) e graficos.js (contarTarefas) |
| DOM | criarCard(), mostrarTarefas(), mostrarErroCampo() e limparErrosDoFormulario() em ui.js |
| Eventos | ligarEventos() em app.js (adicionar, filtros, busca, tema, exportar, sair) |
| fetch() | js/api.js |
| async/await | api.js e app.js |
| try/catch e feedback | carregarTarefas() e demais funções de app.js; mostrarCarregando(), mostrarErroDeCarregamento(), mostrarAviso() e mensagem "Nenhuma tarefa encontrada" em ui.js |
| Organização | HTML, CSS e JS em arquivos separados, com JS dividido por responsabilidade |

## 9. Observações

- Login e cadastro não eram obrigatórios nos enunciados, mas foram incluídos para que cada usuário veja apenas as suas tarefas.
- Na interface, o botão Concluir usa o PUT parcial (`{"concluida": true}`). O endpoint aceita atualizar também descrição, categoria, prioridade e data.
- O código está preparado para publicação no Render (porta via PORT e cookie Secure quando há HTTPS no proxy).
