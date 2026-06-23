const express = require("express");
const path = require("path");
const db = require("./db"); // Importando o banco simulado

const app = express();
const PORT = 3000;

// Configuração para processar JSON no corpo da requisição (req.body) //
app.use(express.json());


// Middleware de Registro (Log)
app.use((req, res, next) => {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] ${req.method} feito em: ${req.url}`);
  next();
});


// Servir Arquivos Estáticos
app.use(express.static(path.join(__dirname, "public")));


// Rota raiz servindo o index.html explicitamente
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});


// Servidor Básico
app.get("/hello", (req, res) => {
  res.status(200).send("Olá, Mundo!");
});


// Roteamento de Tarefas (Memória)
let tarefas = [{ id: 1, nome: "Estudar Express.js" }];


// GET /tarefas - Lista todas
app.get("/tarefas", (req, res) => {
  res.status(200).json(tarefas);
});

// POST /tarefas - Adiciona nova tarefa
app.post("/tarefas", (req, res) => {
  const { nome } = req.body;

  if (!nome) {
    return res
      .status(400)
      .json({ erro: "O campo 'nome' é obrigatório para criar uma tarefa." });
  }

  const novaTarefa = {
    id: tarefas.length > 0 ? Math.max(...tarefas.map((t) => t.id)) + 1 : 1,
    nome,
  };
  tarefas.push(novaTarefa);
  res.status(201).json(novaTarefa);
});

// DELETE /tarefas/:id - Remove tarefa com validação
app.delete("/tarefas/:id", (req, res, next) => {
  const id = parseInt(req.params.id);

  // Validação analítica: verifica se o ID é um número válido
  if (isNaN(id)) {
    const erro = new Error("O ID fornecido é inválido. Deve ser um número.");
    erro.status = 400;
    return next(erro); // Encaminha para o middleware de erro
  }

  const indice = tarefas.findIndex((t) => t.id === id);

  // Validação analítica: se não encontrar o ID da tarefa
  if (indice === -1) {
    const erro = new Error("Tarefa não encontrada.");
    erro.status = 404;
    return next(erro);
  }

  const deletada = tarefas.splice(indice, 1);
  res
    .status(200)
    .json({ mensagem: "Tarefa removida com sucesso.", item: deletada[0] });
});


// API RESTful de Usuários //

// GET /usuarios - Retorna todos
app.get("/usuarios", (req, res) => {
  res.status(200).json(db.buscarTodos());
});

// GET /usuarios/:id - Retorna específico por ID
app.get("/usuarios/:id", (req, res, next) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) {
    const erro = new Error("ID de usuário inválido.");
    erro.status = 400;
    return next(erro);
  }

  const usuario = db.buscarPorId(id);
  if (!usuario) {
    const erro = new Error("Usuário não encontrado.");
    erro.status = 404;
    return next(erro);
  }
  res.status(200).json(usuario);
});

// POST /usuarios - Adiciona novo usuário
app.post("/usuarios", (req, res) => {
  const { nome } = req.body;
  if (!nome) {
    return res
      .status(400)
      .json({ erro: "O campo 'nome' é obrigatório no corpo da requisição." });
  }
  const novoUsuario = db.adicionar(nome);
  res.status(201).json(novoUsuario);
});

// PUT /usuarios/:id - Atualiza o nome de um usuário
app.put("/usuarios/:id", (req, res, next) => {
  const id = parseInt(req.params.id);
  const { nome } = req.body;

  if (isNaN(id)) {
    const erro = new Error("ID de usuário inválido.");
    erro.status = 400;
    return next(erro);
  }

  if (!nome) {
    return res
      .status(400)
      .json({ erro: "O novo 'nome' deve ser enviado no corpo da requisição." });
  }

  const usuarioAtualizado = db.atualizar(id, nome);
  if (!usuarioAtualizado) {
    const erro = new Error(
      "Não foi possível atualizar. Usuário não encontrado.",
    );
    erro.status = 404;
    return next(erro);
  }

  res.status(200).json(usuarioAtualizado);
});

// DELETE /usuarios/:id - Remove usuário específico
app.delete("/usuarios/:id", (req, res, next) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) {
    const erro = new Error("ID de usuário inválido.");
    erro.status = 400;
    return next(erro);
  }

  const usuarioDeletado = db.deletar(id);
  if (!usuarioDeletado) {
    const erro = new Error("Não foi possível deletar. Usuário não encontrado.");
    erro.status = 404;
    return next(erro);
  }

  res
    .status(200)
    .json({
      mensagem: "Usuário removido com sucesso.",
      usuario: usuarioDeletado,
    });
});


// Middleware de Tratamento de Erros
app.use((err, req, res, next) => {
  const status = err.status || 500;
  res.status(status).json({
    erro: {
      mensagem: err.message || "Erro interno do servidor.",
      status: status,
    },
  });
});


// Inicialização do Servidor
app.listen(PORT, () => {
  console.log(`Servidor rodando com sucesso na porta ${PORT}`);
});
