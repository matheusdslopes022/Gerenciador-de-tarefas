TaskFlow — Gerenciador de Tarefas

Origem do projeto: esta aplicação foi desenvolvida na residência de Front-end do Instituto Hardware e, depois, aproveitada e adaptada para a realização dos dois trabalhos finais acima (Back-end II e Front-end III). Por isso um único projeto atende aos requisitos das duas disciplinas.

Trabalho final das disciplinas Desenvolvimento Back-end II (TSI-4AN) e Desenvolvimento Front-end III, com a Prof.ª Maria Eduarda Carvalho.

Integrante: Matheus Dos Santos Lopes
Disciplinas atendidas: Back-end II (Java + Spring Boot) e Front-end III (JavaScript, DOM, eventos e fetch)



1. Objetivo

Aplicação web para organizar tarefas pessoais. Cada usuário cria uma conta, entra no sistema e gerencia somente as suas tarefas: cadastra, consulta, filtra, busca, conclui, exclui e exporta a lista em JSON ou XML. A tela principal tem painel com totais e gráficos por situação (pendente, concluída, atrasada) e por categoria, além de tema claro/escuro.

2. Tecnologias
Camada	Tecnologia
Back-end	Java, Spring Boot (Web, Validation, Spring Data MongoDB)
Banco de dados	MongoDB (local ou MongoDB Atlas)
Front-end	HTML5 semântico, CSS3 (responsivo) e JavaScript puro
Gráficos	Chart.js (via CDN, precisa de internet)
Segurança	Senha com PBKDF2 e cookie de login assinado com HMAC (somente JDK)

A versão do Java e do Spring Boot está definida no pom.xml.

3. Decisões do projeto
Por que MongoDB e não um banco relacional?

O enunciado do Back-end II cita bancos relacionais (H2, MySQL, PostgreSQL) com JPA. Foi usado MongoDB, conforme combinado com a professora, pelos seguintes motivos:

Os dados são simples: duas coleções, sem consultas complexas com joins.
Os documentos do Mongo são parecidos com o JSON que a API e a interface já trocam.
O esquema flexível facilita evoluir o projeto sem migrações.
O MongoDB Atlas tem plano gratuito na nuvem, o que facilitou publicar o projeto.
O Spring Data MongoDB mantém o mesmo padrão Repository do Spring Data JPA, então a arquitetura em camadas continua igual.

O que muda com isso: o Mongo não tem chave estrangeira. O relacionamento entre usuarios e tarefas é feito pelo campo usuarioId e a integridade é garantida na camada Service (TarefaService.obter() só devolve a tarefa se ela pertencer ao usuário logado).

API pública

O Front-end III pede o consumo de uma API pública. Aqui o fetch() consome a API REST própria do projeto (Spring Boot), conforme combinado com a professora. As requisições reais estão em static/js/api.js.

4. Estrutura do projeto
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
5. Como executar
Pré-requisitos
JDK instalado (versão indicada no pom.xml)
Maven (ou o mvnw do projeto, se existir)
MongoDB local ou uma conta no MongoDB Atlas
Configuração
Copie o arquivo .env.example para .env na raiz do projeto.
Preencha as variáveis:
Variável	Descrição	Padrão
MONGODB_URI	Endereço de conexão do MongoDB	mongodb://localhost:27017/gerenciador_tarefas
AUTH_SECRET	Segredo para assinar o cookie de login (mínimo 16 caracteres)	segredo temporário (os logins são perdidos ao reiniciar)
PORT	Porta do servidor	8080

Com MongoDB local, basta tê-lo rodando e não é preciso definir MONGODB_URI. As coleções usuarios e tarefas são criadas automaticamente no primeiro uso.

O arquivo .env está no .gitignore. Nunca envie credenciais reais para o repositório.

Rodando
bash
mvn spring-boot:run

(ou ./mvnw spring-boot:run, se o projeto tiver o wrapper)

Depois acesse http://localhost:8080/login.html, crie uma conta e entre.

6. API REST

Todas as respostas de erro seguem o formato { "status", "erro", "timestamp", "campos" }.

Autenticação — /api/auth
Método	Rota	Descrição
POST	/register	Cria a conta e já faz login (define o cookie)
POST	/login	Entra no sistema
POST	/logout	Sai (apaga o cookie)
GET	/me	Dados do usuário logado
Tarefas — /api/tarefas (exige login)
Método	Rota	Descrição	Sucesso
GET	/api/tarefas	Lista as tarefas do usuário	200
GET	/api/tarefas/{id}	Busca uma tarefa	200
POST	/api/tarefas	Cria uma tarefa	201
PUT	/api/tarefas/{id}	Atualiza (parcial: só altera os campos enviados)	200
DELETE	/api/tarefas/{id}	Exclui	204
GET	/api/tarefas/exportar?formato=json ou xml	Baixa o arquivo tarefas.json ou tarefas.xml	200

Códigos de erro: 400 (dados inválidos), 401 (não autenticado), 404 (tarefa não encontrada ou de outro usuário), 409 (e-mail já cadastrado), 503 (falha no banco).

7. Modelo de dados

Coleção usuarios: id, nome, email, senhaHash

Coleção tarefas: id, descricao, categoria (Pessoal, Estudos, Trabalho, Outros), prioridade (baixa, media, alta), data (AAAA-MM-DD), concluida, usuarioId

Relacionamento: um usuário tem várias tarefas (tarefas.usuarioId → usuarios.id).

8. Onde estão os requisitos
Back-end II
Requisito	Onde
Spring Boot em camadas	controller/, service/, repository/
Entidades	model/Usuario.java, model/Tarefa.java (@Document)
DTOs de entrada e saída	dto/
Validações	Anotações nos DTOs (@NotBlank, @Pattern, @Size, @Valid nos controllers) e TarefaService.validarData()
Endpoints REST e erros	TarefaController, AuthController, exception/GlobalExceptionHandler
Banco e relacionamento	MongoDB, Tarefa.usuarioId → Usuario.id
Persistência	Spring Data MongoDB (MongoRepository)
CRUD	TarefaController + TarefaService (criar, listar/buscar, atualizar, excluir)
Interface web	src/main/resources/static/
Exportação JSON/XML	GET /api/tarefas/exportar → TarefaController.exportar() e TarefaService.exportarXml(); botões "⬇ JSON" e "⬇ XML" na tela, tratados por exportarTarefas() (app.js) e api.exportar() (api.js)
Regras de negócio	Tarefa só acessível pelo dono; e-mail único; data precisa ser real; senha com hash e salt
Front-end III
Requisito	Onde
HTML semântico e responsivo	index.html (aside, nav, main, header, section, form) e responsivo.css
Objetos literais	config e estado em js/config.js; também api (api.js) e elementos (ui.js)
Classe e método	class Tarefa em js/tarefa.js: situacao(), situacaoTexto(), dataFormatada(), contem(). Usada em ui.js (filtrarTarefas, criarCard) e graficos.js (contarTarefas)
DOM	criarCard(), mostrarTarefas(), mostrarErroCampo() e limparErrosDoFormulario() em ui.js
Eventos	ligarEventos() em app.js (adicionar, filtros, busca, tema, exportar, sair)
fetch()	js/api.js
async/await	api.js e app.js
try/catch e feedback	carregarTarefas() e demais funções de app.js; mostrarCarregando(), mostrarErroDeCarregamento(), mostrarAviso() e mensagem "Nenhuma tarefa encontrada" em ui.js
Organização	HTML, CSS e JS em arquivos separados, com JS dividido por responsabilidade
9. Observações
Login e cadastro não eram obrigatórios nos enunciados, mas foram incluídos para que cada usuário veja apenas as suas tarefas.
Na interface, o botão Concluir usa o PUT parcial ({"concluida": true}). O endpoint aceita atualizar também descrição, categoria, prioridade e data.
O código está preparado para publicação no Render (porta via PORT e cookie Secure quando há HTTPS no proxy).