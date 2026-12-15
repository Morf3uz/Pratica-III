import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import { collection, doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db } from '../config/firebase-init';
import { Usuario, usuarioConverter } from '../models/Usuario';

const usuariosRef = collection(db, 'Usuarios').withConverter(usuarioConverter);

async function buscarUsuario(uid) {
  const snap = await getDoc(doc(usuariosRef, uid));
  return snap.exists() ? snap.data() : null;
}

async function cadastrarEmailSenha(dados) {
  const usuario = new Usuario(dados);
  const credencial = await createUserWithEmailAndPassword(auth, usuario.email, usuario.senha);
  try {
    usuario.id = credencial.user.uid;
    await setDoc(doc(usuariosRef, usuario.id), usuario);
    await sendEmailVerification(credencial.user);
  } finally {
    await signOut(auth);
  }
}

async function loginEmailSenha(email, senha) {
  const credencial = await signInWithEmailAndPassword(auth, email.trim(), senha);
  if (!credencial.user.emailVerified) {
    await signOut(auth);
    throw new Error('Você precisa confirmar o e-mail antes de entrar. Procure o link na caixa de entrada ou no spam.');
  }
  return buscarUsuario(credencial.user.uid);
}

async function recuperarSenha(email) {
  await sendPasswordResetEmail(auth, email.trim());
}

async function sair() {
  await signOut(auth);
}

const servico = { cadastrarEmailSenha, loginEmailSenha, recuperarSenha, buscarUsuario, sair };

export function useAuthService() {
  return servico;
}
