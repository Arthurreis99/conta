const ITERATIONS = 310000;
const encoder = new TextEncoder();
const decoder = new TextDecoder();

function toBase64(bytes) {
  let binary = "";
  bytes.forEach(byte => binary += String.fromCharCode(byte));
  return btoa(binary);
}
function fromBase64(value) {
  const binary = atob(value);
  return Uint8Array.from(binary, char => char.charCodeAt(0));
}
async function deriveKey(password, salt) {
  const material = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey({name:"PBKDF2",salt,iterations:ITERATIONS,hash:"SHA-256"},material,{name:"AES-GCM",length:256},false,["encrypt","decrypt"]);
}
export async function encryptStatement(statement, password) {
  if (!password || password.length < 10) throw new Error("Use uma senha com pelo menos 10 caracteres.");
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(password, salt);
  const plaintext = encoder.encode(JSON.stringify(statement));
  const ciphertext = await crypto.subtle.encrypt({name:"AES-GCM",iv},key,plaintext);
  return JSON.stringify({version:1,algorithm:"AES-256-GCM",kdf:"PBKDF2-SHA256",iterations:ITERATIONS,salt:toBase64(salt),iv:toBase64(iv),ciphertext:toBase64(new Uint8Array(ciphertext))},null,2);
}
export async function decryptStatement(envelope, password) {
  const data = typeof envelope === "string" ? JSON.parse(envelope) : envelope;
  if (data.version !== 1 || data.algorithm !== "AES-256-GCM" || data.kdf !== "PBKDF2-SHA256") throw new Error("Formato de arquivo não reconhecido.");
  const key = await deriveKey(password, fromBase64(data.salt));
  const plaintext = await crypto.subtle.decrypt({name:"AES-GCM",iv:fromBase64(data.iv)},key,fromBase64(data.ciphertext));
  const result = JSON.parse(decoder.decode(plaintext));
  if (!result || !Array.isArray(result.expenses) || typeof result.month !== "string") throw new Error("O conteúdo da prestação é inválido.");
  return result;
}
export function formatCurrency(value) {
  return new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL"}).format(value);
}
export function monthLabel(value) {
  const [year,month] = value.split("-");
  return new Intl.DateTimeFormat("pt-BR",{month:"long",year:"numeric"}).format(new Date(Number(year),Number(month)-1,1));
}