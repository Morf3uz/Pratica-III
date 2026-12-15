export const somenteDigitos = (texto = '') => texto.replace(/\D/g, '');

export function formatarTelefone(texto) {
  const d = somenteDigitos(texto).slice(0, 11);
  if (d.length <= 2) return d;
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  const meio = d.length === 11 ? 7 : 6;
  return `(${d.slice(0, 2)}) ${d.slice(2, meio)}-${d.slice(meio)}`;
}

export function validarCadastro({ nome, email, telefone, senha }) {
  if (nome.trim().length < 2) return 'Informe seu nome.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return 'Informe um e-mail válido.';
  const tel = somenteDigitos(telefone);
  if (tel.length < 10 || tel.length > 11) return 'Informe o telefone com DDD.';
  if (senha.length < 6) return 'A senha precisa ter pelo menos 6 caracteres.';
  return '';
}
