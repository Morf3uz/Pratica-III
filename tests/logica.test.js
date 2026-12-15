import { Usuario, usuarioConverter } from '../src/models/Usuario';
import { mensagemDeErro } from '../src/utils/erros';
import { formatarTelefone, validarCadastro } from '../src/utils/validacao';

describe('Usuario e conversor', () => {
  test('o construtor limpa os campos', () => {
    const u = new Usuario({ nome: '  Ana  ', email: ' Ana@Teste.COM ', telefone: '(45) 99999-1234' });
    expect(u).toMatchObject({ nome: 'Ana', email: 'ana@teste.com', telefone: '45999991234' });
  });

  test('toFirestore não grava a senha nem o id', () => {
    const criadoEm = new Date(2026, 0, 10);
    const dados = usuarioConverter.toFirestore(
      new Usuario({ id: 'abc', nome: 'Ana', email: 'ana@teste.com', senha: '123456', telefone: '45999991234', criadoEm }),
    );
    expect(dados).toEqual({ nome: 'Ana', email: 'ana@teste.com', telefone: '45999991234', criadoEm });
  });

  test('fromFirestore converte o Timestamp e coloca o id do documento', () => {
    const data = new Date(2026, 0, 10);
    const snapshot = {
      id: 'abc',
      data: () => ({ nome: 'Ana', email: 'ana@teste.com', telefone: '45999991234', criadoEm: { toDate: () => data } }),
    };
    const u = usuarioConverter.fromFirestore(snapshot, {});
    expect(u).toBeInstanceOf(Usuario);
    expect(u).toMatchObject({ id: 'abc', nome: 'Ana', criadoEm: data, senha: '' });
  });
});

describe('validarCadastro', () => {
  const valido = { nome: 'Ana', email: 'ana@teste.com', telefone: '(45) 9999-1234', senha: '123456' };

  test('aceita um cadastro completo', () => {
    expect(validarCadastro(valido)).toBe('');
    expect(validarCadastro({ ...valido, telefone: '(45) 99999-1234' })).toBe('');
  });

  test('recusa campos faltando ou no limite errado', () => {
    expect(validarCadastro({ ...valido, nome: ' A ' })).toBe('Informe seu nome.');
    expect(validarCadastro({ ...valido, email: 'ana@teste' })).toBe('Informe um e-mail válido.');
    expect(validarCadastro({ ...valido, telefone: '999991234' })).toBe('Informe o telefone com DDD.');
    expect(validarCadastro({ ...valido, telefone: '459999912345' })).toBe('Informe o telefone com DDD.');
    expect(validarCadastro({ ...valido, senha: '12345' })).toBe('A senha precisa ter pelo menos 6 caracteres.');
  });
});

test('formatarTelefone monta a máscara enquanto a pessoa digita', () => {
  expect(formatarTelefone('45')).toBe('45');
  expect(formatarTelefone('459999')).toBe('(45) 9999');
  expect(formatarTelefone('4599991234')).toBe('(45) 9999-1234');
  expect(formatarTelefone('45999991234')).toBe('(45) 99999-1234');
  expect(formatarTelefone('45999991234999')).toBe('(45) 99999-1234');
});

test('mensagemDeErro traduz os códigos do Firebase', () => {
  expect(mensagemDeErro({ code: 'auth/invalid-credential' })).toBe('E-mail ou senha incorretos.');
  expect(mensagemDeErro({ code: 'auth/qualquer-coisa' })).toBe('Algo deu errado. Tente de novo.');
  expect(mensagemDeErro(new Error('Confirme o e-mail'))).toBe('Confirme o e-mail');
});
