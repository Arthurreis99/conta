import {encryptStatement,decryptStatement,formatCurrency,monthLabel} from "./crypto.js";
const $ = id => document.getElementById(id);
let password = "";
let expenses = [];
const money = value => Number(String(value).replace(",","."));
function todayMonth(){const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")}
function addExpense(name="",amount=""){
  const row=document.createElement("div");row.className="expense-editor-row";
  const nameWrap=document.createElement("div");nameWrap.className="field-group";
  const nameLabel=document.createElement("label");nameLabel.textContent="Descrição";
  const nameInput=document.createElement("input");nameInput.type="text";nameInput.maxLength=80;nameInput.required=true;nameInput.placeholder="Ex.: Aluguel";nameInput.value=name;
  nameWrap.append(nameLabel,nameInput);
  const valueWrap=document.createElement("div");valueWrap.className="field-group";
  const valueLabel=document.createElement("label");valueLabel.textContent="Valor (R$)";
  const valueInput=document.createElement("input");valueInput.type="number";valueInput.min="0.01";valueInput.step="0.01";valueInput.required=true;valueInput.placeholder="0,00";valueInput.value=amount;
  valueWrap.append(valueLabel,valueInput);
  const remove=document.createElement("button");remove.type="button";remove.className="remove-expense";remove.textContent="×";remove.setAttribute("aria-label","Remover despesa");
  remove.addEventListener("click",()=>{row.remove();updateTotal()});
  nameInput.addEventListener("input",updateTotal);valueInput.addEventListener("input",updateTotal);
  row.append(nameWrap,valueWrap,remove);$("expense-editor").append(row);updateTotal();
}
function updateTotal(){
  const total=[...$("expense-editor").querySelectorAll(".expense-editor-row")].reduce((sum,row)=>sum+Math.max(0,money(row.querySelector('input[type="number"]').value)||0),0);
  $("admin-total").textContent=formatCurrency(total);
}
function fill(statement){
  $("month").value=statement.month;
  $("expense-editor").replaceChildren();
  statement.expenses.forEach(item=>addExpense(item.name,item.amount.toFixed(2)));
  $("pix-type").value=statement.pix.type||"Chave aleatória";
  $("pix-key-input").value=statement.pix.key||"";
  $("pix-holder-input").value=statement.pix.holder||"";
}
async function loadPublished(){
  const response=await fetch("./data/current.enc",{cache:"no-store"});
  if(response.status===404)return false;
  if(!response.ok)throw new Error("Não foi possível carregar o arquivo publicado.");
  const statement=await decryptStatement(await response.json(),password);
  fill(statement);return true;
}
$("admin-unlock-form").addEventListener("submit",async event=>{
  event.preventDefault();$("admin-error").textContent="";
  password=$("admin-password").value;
  if(password.length<10){$("admin-error").textContent="A senha deve ter pelo menos 10 caracteres.";return}
  $("admin-lock").classList.add("hidden");$("admin-app").classList.remove("hidden");
  $("month").value=todayMonth();
  addExpense();
  try{
    const loaded=await loadPublished();
    if(!loaded)$("publish-feedback").textContent="Nenhuma prestação existente foi encontrada. Você pode começar uma nova.";
  }catch{
    $("admin-app").classList.add("hidden");$("admin-lock").classList.remove("hidden");
    $("admin-error").textContent="Não foi possível abrir a prestação atual. Confira a senha ou o arquivo publicado.";
    password="";$("admin-password").value="";
  }
});
$("add-expense").addEventListener("click",()=>addExpense());
$("logout").addEventListener("click",()=>{
  password="";expenses=[];$("admin-password").value="";$("statement-form").reset();$("expense-editor").replaceChildren();$("admin-app").classList.add("hidden");$("admin-lock").classList.remove("hidden");$("publish-feedback").textContent="";
});
$("statement-form").addEventListener("submit",async event=>{
  event.preventDefault();$("publish-feedback").textContent="";
  const rows=[...$("expense-editor").querySelectorAll(".expense-editor-row")];
  const items=rows.map(row=>({name:row.querySelector('input[type="text"]').value.trim(),amount:money(row.querySelector('input[type="number"]').value)}));
  if(!items.length||items.some(item=>!item.name||!Number.isFinite(item.amount)||item.amount<=0)){ $("publish-feedback").textContent="Adicione ao menos uma despesa com descrição e valor válido.";return}
  const pixKey=$("pix-key-input").value.trim();
  if(!pixKey){$("publish-feedback").textContent="Informe a chave Pix.";return}
  const statement={month:$("month").value,expenses:items,pix:{type:$("pix-type").value,key:pixKey,holder:$("pix-holder-input").value.trim()},updatedAt:new Date().toISOString()};
  try{
    const encrypted=await encryptStatement(statement,password);
    const blob=new Blob([encrypted],{type:"application/json"});
    const url=URL.createObjectURL(blob);const link=document.createElement("a");link.href=url;link.download="current.enc";link.click();URL.revokeObjectURL(url);
    $("publish-feedback").textContent="Arquivo criptografado gerado. Para publicar, envie-o ao GitHub substituindo data/current.enc na branch main. A página pública só mudará depois dessa substituição.";
  }catch(error){$("publish-feedback").textContent=error.message}
});
$("month").value=todayMonth();