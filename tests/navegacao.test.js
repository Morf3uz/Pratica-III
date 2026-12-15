import { act, fireEvent, renderRouter, screen, waitFor } from 'expo-router/testing-library';
import { Usuario } from '../src/models/Usuario';

const mockAuth = { currentUser: null };
let mockOuvinte = () => {};

// o Drawer depende do Reanimated, que não roda no Jest; aqui só importa a regra de navegação
jest.mock('expo-router/drawer', () => ({ Drawer: require('expo-router').Stack }));
jest.mock('../src/config/firebase-init', () => ({ auth: mockAuth, db: {} }));
jest.mock('firebase/auth', () => ({
  onAuthStateChanged: (auth, ouvinte) => {
    mockOuvinte = ouvinte;
    ouvinte(auth.currentUser);
    return () => {};
  },
}));

const ana = { uid: 'ana', email: 'ana@teste.com', emailVerified: true };

function mudarUsuario(usuario) {
  mockAuth.currentUser = usuario;
  act(() => mockOuvinte(usuario));
}

const mockServico = {
  loginEmailSenha: jest.fn(async () => mudarUsuario(ana)),
  cadastrarEmailSenha: jest.fn(async () => {}),
  recuperarSenha: jest.fn(async () => {}),
  buscarUsuario: jest.fn(async () => new Usuario({ id: 'ana', nome: 'Ana Souza', email: 'ana@teste.com', telefone: '45999991234' })),
  sair: jest.fn(async () => mudarUsuario(null)),
};
jest.mock('../src/services/useAuthService', () => ({ useAuthService: () => mockServico }));

beforeEach(() => {
  mockAuth.currentUser = null;
  jest.clearAllMocks();
});

const botao = (nome) => screen.getByRole('button', { name: nome });

test('sem sessão o app abre no login', async () => {
  const app = await renderRouter('./src/app');
  await waitFor(() => expect(app.getPathname()).toBe('/login'));
  expect(botao('Criar conta')).toBeVisible();
});

test('quem não está logado não chega no perfil pela URL', async () => {
  const app = await renderRouter('./src/app', { initialUrl: '/perfil' });
  await waitFor(() => expect(app.getPathname()).toBe('/login'));
});

test('depois do login o drawer aparece', async () => {
  const app = await renderRouter('./src/app');
  await waitFor(() => expect(app.getPathname()).toBe('/login'));
  await fireEvent.press(botao('Entrar'));
  await waitFor(() => expect(screen.getByText('Você entrou como ana@teste.com.')).toBeVisible());
  expect(app.getPathname()).toBe('/');
});

test('conta com e-mail não confirmado continua no login', async () => {
  mockAuth.currentUser = { ...ana, emailVerified: false };
  const app = await renderRouter('./src/app');
  await waitFor(() => expect(app.getPathname()).toBe('/login'));
});

test('o perfil busca os dados pelo uid e o botão sair volta pro login', async () => {
  mockAuth.currentUser = ana;
  const app = await renderRouter('./src/app', { initialUrl: '/perfil' });
  await waitFor(() => expect(screen.getByText('(45) 99999-1234')).toBeVisible());
  expect(mockServico.buscarUsuario).toHaveBeenCalledWith('ana');
  expect(screen.getAllByText('Ana Souza').length).toBeGreaterThan(0);

  await fireEvent.press(screen.getByText('Sair'));
  await waitFor(() => expect(app.getPathname()).toBe('/login'));
});

test('o cadastro valida antes e envia o telefone', async () => {
  const app = await renderRouter('./src/app', { initialUrl: '/cadastro' });
  await waitFor(() => expect(app.getPathname()).toBe('/cadastro'));

  await fireEvent.press(botao('Cadastrar'));
  expect(screen.getByText('Informe seu nome.')).toBeOnTheScreen();
  expect(mockServico.cadastrarEmailSenha).not.toHaveBeenCalled();

  await fireEvent.changeText(screen.getByLabelText('Nome'), 'Ana Souza');
  await fireEvent.changeText(screen.getByLabelText('E-mail'), 'ana@teste.com');
  await fireEvent.changeText(screen.getByLabelText('Telefone'), '45999991234');
  await fireEvent.changeText(screen.getByLabelText('Senha'), '123456');
  await fireEvent.press(botao('Cadastrar'));

  await waitFor(() =>
    expect(mockServico.cadastrarEmailSenha).toHaveBeenCalledWith({
      nome: 'Ana Souza',
      email: 'ana@teste.com',
      telefone: '(45) 99999-1234',
      senha: '123456',
    }),
  );
});
