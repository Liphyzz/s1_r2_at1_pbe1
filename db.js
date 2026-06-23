// Banco de dados simulado em memória //
let usuarios = [
  { id: 1, nome: "Jorge Carneiro" },
  { id: 2, nome: "Diogo Takamori" },
];

// Funções de manipulação de dados //
const buscarTodos = () => usuarios;

const buscarPorId = (id) => usuarios.find((u) => u.id === id);

const adicionar = (nome) => {
  const novoUsuario = {
    id: usuarios.length > 0 ? Math.max(...usuarios.map((u) => u.id)) + 1 : 1,
    nome,
  };
  usuarios.push(novoUsuario);
  return novoUsuario;
};

const atualizar = (id, novoNome) => {
  const usuario = buscarPorId(id);
  if (usuario) {
    usuario.nome = novoNome;
    return usuario;
  }
  return null;
};

const deletar = (id) => {
  const indice = usuarios.findIndex((u) => u.id === id);
  if (indice !== -1) {
    const removido = usuarios.splice(indice, 1);
    return removido[0];
  }
  return null;
};

// Exportando as funções //
module.exports = {
  buscarTodos,
  buscarPorId,
  adicionar,
  atualizar,
  deletar,
};
