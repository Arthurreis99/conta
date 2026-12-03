import {decryptStatement,formatCurrency,monthLabel} from "./crypto.js";
const $ = id => document.getElementById(id);
const form = $("unlock-form");
form.addEventListener("submit", async event => {
  event.preventDefault();
  $("unlock-error").textContent = "";
  const button = form.querySelector("button");
  button.disabled = true; button.textContent = "Abrindo…";
  try {
    const response = await fetch("./data/current.enc",{cache:"no-store"});
    if (!response.ok) throw new Error(response.status === 404 ? "Ainda não há uma prestação publicada." : "Não foi possível carregar o demonstrativo.");
    const statement = await decryptStatement(await response.json(),$("password").value);
    render(statement);
    $("locked").classList.add("hidden");
    $("statement").classList.remove("hidden");
  } catch (error) {
    $("unlock-error").textContent = error.name === "OperationError" || error instanceof SyntaxError ? "Senha incorreta ou arquivo inválido." : error.message;
  } finally {
    button.disabled = false; button.textContent = "Acessar demonstrativo";
  }
});
function render(statement) {
  $("month-title").textContent = monthLabel(statement.month);
  $("updated-at").textContent = statement.updatedAt ? "Atualizado em " + new Intl.DateTimeFormat("pt-BR",{dateStyle:"long"}).format(new Date(statement.updatedAt)) : "";
  $("expense-count").textContent = statement.expenses.length + (statement.expenses.length === 1 ? " item" : " itens");
  const list = $("expense-list"); list.replaceChildren();
  statement.expenses.forEach(expense => {
    const row = document.createElement("div"); row.className = "expense-row";
    const name = document.createElement("span"); name.textContent = expense.name;
    const value = document.createElement("strong"); value.textContent = formatCurrency(expense.amount);
    row.append(name,value); list.append(row);
  });
  const total = statement.expenses.reduce((sum,item)=>sum+item.amount,0);
  $("total-value").textContent = formatCurrency(total);
  $("pix-holder").textContent = statement.pix.holder ? "Titular: " + statement.pix.holder : statement.pix.type;
  $("pix-key").textContent = statement.pix.key;
  $("copy-pix").addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(statement.pix.key); $("copy-feedback").textContent = "Chave Pix copiada."; }
    catch { $("copy-feedback").textContent = "Não foi possível copiar automaticamente. Selecione a chave acima."; }
  });
}