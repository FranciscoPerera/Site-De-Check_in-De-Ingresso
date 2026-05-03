// Lista de participantes simulando um banco de dados (mock)
const participantes = [
  { id: 1, nome: "João Silva", codigo: "C12345", email: "joao@example.com" },
  { id: 2, nome: "Maria Oliveira", codigo: "C23456", email: "maria@example.com" },
  { id: 3, nome: "Lucas Santos", codigo: "C34567", email: "lucas@example.com" },
  { id: 4, nome: "Ana Costa", codigo: "C45678", email: "ana@example.com" },
  { id: 5, nome: "Carlos Pereira", codigo: "C56789", email: "carlos@example.com" },
  { id: 6, nome: "Juliana Almeida", codigo: "C67890", email: "juliana@example.com" },
];

// Estado dos check-ins persistido no localStorage
let checkins = JSON.parse(localStorage.getItem("checkins")) || [];

// Elementos do DOM utilizados na aplicação
const form = document.getElementById("formCheckin");
const input = document.getElementById("inputBusca");
const lista = document.getElementById("listaCheckin");
const filtro = document.getElementById("filtroLista");
const contador = document.getElementById("contadorCheckins");
const mensagem = document.getElementById("mensagem");
const ano = document.getElementById("anoAtual");

// Inicialização da aplicação após carregamento da página
document.addEventListener("DOMContentLoaded", () => {
  ano.textContent = new Date().getFullYear();
  render();
  input.focus();
});

// Eventos principais da aplicação
form.addEventListener("submit", (e) => {
  e.preventDefault();
  handleCheckin();
});

filtro.addEventListener("input", render);

document.getElementById("btnExportar").addEventListener("click", exportCSV);
document.getElementById("btnLimpar").addEventListener("click", clearAll);

// Processa o check-in do participante
function handleCheckin() {
  const value = input.value.trim().toLowerCase();
  if (!value) return show("Digite um nome ou código!", "danger");

  const isCode = /^c\d{5}$/.test(value);

  const user = participantes.find(p =>
    isCode ? p.codigo.toLowerCase() === value : p.nome.toLowerCase().includes(value)
  );

  if (!user) return show("Participante não encontrado!", "danger");

  if (checkins.some(c => c.id === user.id)) {
    return show(`${user.nome} já fez check-in!`, "warning");
  }

  // Registra o check-in no início da lista
  checkins.unshift({
    id: user.id,
    nome: user.nome,
    codigo: user.codigo,
    time: new Date().toISOString()
  });

  save();
  input.value = "";
  render();
  show(`Check-in realizado: ${user.nome}`, "success");
}

// Renderiza a lista de check-ins na interface
function render() {
  const termo = filtro.value?.toLowerCase() || "";

  const data = checkins.filter(c =>
    c.nome.toLowerCase().includes(termo) ||
    c.codigo.toLowerCase().includes(termo)
  );

  contador.textContent = checkins.length;

  if (data.length === 0) {
    lista.innerHTML = `
      <li class="list-group-item text-center text-muted">
        Nenhum check-in encontrado
      </li>`;
    return;
  }

  lista.innerHTML = data.map(c => `
    <li class="list-group-item d-flex justify-content-between align-items-center">
      <span>${c.nome}</span>
      <small class="text-muted">${formatTime(c.time)}</small>
    </li>
  `).join("");
}

// Exibe feedback visual usando Bootstrap Alerts
function show(msg, type = "success") {
  mensagem.className = `alert alert-${type}`;
  mensagem.textContent = msg;
  mensagem.classList.remove("d-none");

  setTimeout(() => {
    mensagem.classList.add("d-none");
  }, 4000);
}

// Persiste os dados no localStorage
function save() {
  localStorage.setItem("checkins", JSON.stringify(checkins));
}

// Exporta os check-ins para arquivo CSV
function exportCSV() {
  if (!checkins.length) return show("Nada para exportar!", "warning");

  const csv = [
    "Nome,Código,Data",
    ...checkins.map(c =>
      `"${c.nome}","${c.codigo}","${new Date(c.time).toLocaleString()}"`
    )
  ].join("\n");

  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = `checkins_${Date.now()}.csv`;
  a.click();

  show("Exportado com sucesso!", "success");
}

// Remove todos os check-ins armazenados
function clearAll() {
  if (!checkins.length) return show("Lista vazia!", "warning");

  if (!confirm("Deseja realmente limpar tudo?")) return;

  checkins = [];
  save();
  render();
  show("Check-ins removidos!", "success");
}

// Formata a hora para exibição na interface
function formatTime(date) {
  return new Date(date).toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit"
  });
}