const mensagens = {
  'auth/invalid-credential': 'E-mail ou senha incorretos.',
  'auth/invalid-email': 'Informe um e-mail válido.',
  'auth/missing-email': 'Informe o e-mail.',
  'auth/email-already-in-use': 'Já existe uma conta com esse e-mail.',
  'auth/weak-password': 'A senha precisa ter pelo menos 6 caracteres.',
  'auth/too-many-requests': 'Muitas tentativas seguidas. Espere um pouco e tente de novo.',
  'auth/network-request-failed': 'Sem conexão com a internet.',
  'permission-denied': 'Sem permissão para acessar esses dados.',
  unavailable: 'Sem conexão com o banco de dados.',
};

export function mensagemDeErro(e) {
  if (e?.code) return mensagens[e.code] ?? 'Algo deu errado. Tente de novo.';
  return e?.message || 'Algo deu errado. Tente de novo.';
}
