import { somenteDigitos } from '../utils/validacao';

export class Usuario {
  constructor({ id = '', nome = '', email = '', senha = '', telefone = '', criadoEm = new Date() } = {}) {
    this.id = id;
    this.nome = nome.trim();
    this.email = email.trim().toLowerCase();
    this.senha = senha;
    this.telefone = somenteDigitos(telefone);
    this.criadoEm = criadoEm;
  }
}

export const usuarioConverter = {
  toFirestore: (usuario) => ({
    nome: usuario.nome,
    email: usuario.email,
    telefone: usuario.telefone,
    criadoEm: usuario.criadoEm,
  }),
  fromFirestore: (snapshot, options) => {
    const dados = snapshot.data(options);
    return new Usuario({ ...dados, id: snapshot.id, criadoEm: dados.criadoEm?.toDate() });
  },
};
