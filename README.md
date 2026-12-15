# Prática III - Firebase com React Native

Aula prática 3 de PSA II. App em Expo com login, cadastro e recuperação de senha pelo Firebase Authentication, dados do usuário no Cloud Firestore e telas feitas com React Native Paper.

Aluno: Douglas

## O que tem no projeto

O Firebase é iniciado em `src/config/firebase-init.js`, igual no roteiro: `initializeAuth` com `getReactNativePersistence(AsyncStorage)`, pra sessão continuar depois que o app fecha. As chaves ficam em `src/config/firebase-credentials.js`, que lê do arquivo `.env`. Assim elas não vão pro GitHub.

O modelo fica em `src/models/Usuario.js`. A classe `Usuario` já arruma os dados no construtor: tira espaço do nome, deixa o e-mail em minúsculo e guarda o telefone só com números. O `usuarioConverter` tem as duas funções do Firestore. O `toFirestore` monta o objeto que vai pro banco e deixa a senha de fora. O `fromFirestore` lê o snapshot, converte o `criadoEm` de Timestamp pra Date com `.toDate()` e devolve um `Usuario` com o id do documento.

O serviço é o `src/services/useAuthService.js`. A coleção `Usuarios` é aberta com `.withConverter(usuarioConverter)`, então tudo que entra e sai passa pelo modelo.

- `cadastrarEmailSenha` cria a conta com `createUserWithEmailAndPassword`, salva nome, e-mail, telefone e data no Firestore com `setDoc` usando o uid, manda o e-mail de confirmação e faz `signOut` logo em seguida.
- `loginEmailSenha` entra com `signInWithEmailAndPassword`. Se o e-mail ainda não foi confirmado, sai da conta e mostra o aviso. Se foi, busca o documento do usuário com `getDoc`.
- `recuperarSenha` chama o `sendPasswordResetEmail`.

Além das três do roteiro, coloquei `buscarUsuario` (que o login e o perfil usam) e `sair`.

As telas ficam em `src/pages`: `PageLogin`, `PageCadastro`, `PageRecuperarSenha`, `PageInicio` e `PagePerfil`. Todas usam `ScrollView` com um `Card` do Paper. Os campos são `TextInput` ligados num `useState` com `{ ...usuario, campo: texto }`, e o botão mostra o `loading` enquanto espera o Firebase. O e-mail usa `keyboardType="email-address"` e a senha usa `secureTextEntry`. Os erros do Firebase aparecem em português embaixo do formulário (`src/utils/erros.js`).

Também coloquei `accessibilityLabel` em cada campo. O Paper mostra o rótulo na tela, mas não passa ele pro leitor de tela, então sem isso quem usa TalkBack só ouvia "caixa de texto".

## Navegação condicional

Fica em `src/app/_layout.js`. Um `useEffect` registra o `onAuthStateChanged` e guarda se tem alguém logado com e-mail confirmado. Também tem um estado de carregando, pra não mostrar nada antes do Firebase responder.

Usei o Expo Router, então em vez de trocar um `DrawerNavigator` por um `LoginStackNavigator` na mão, usei o `Stack.Protected`, que faz a mesma coisa:

- logado: só o grupo `(drawer)` fica liberado, com Início e Perfil no menu lateral;
- deslogado: só login, cadastro e recuperar senha.

Se alguém tenta abrir `/perfil` sem estar logado, cai no login. Quando faz login ou sai, o app troca de tela sozinho.

## Desafios

Desafio 1: o campo novo é o telefone. Entrou no modelo `Usuario`, no conversor e na `PageCadastro`, com máscara enquanto digita, por exemplo (45) 99999-1234. Precisa ter DDD, ou seja, 10 ou 11 números. No Firestore ele fica salvo só com os números.

Desafio 2: a `PagePerfil` está no menu lateral. Ela pega o `auth.currentUser.uid`, busca o documento na coleção `Usuarios` e mostra tudo com componentes do Paper: `Card`, `Avatar.Text` com as iniciais e um `List.Item` pra cada dado (nome, e-mail, telefone e data do cadastro). Também tem o botão de sair.

## Como rodar

Precisa do Node.js 22 ou mais novo e do Expo Go (SDK 58) no celular.

1. No console do Firebase, crie um projeto e registre um app da Web pra pegar o `firebaseConfig`.
2. Em Authentication, ative o login por e-mail e senha.
3. Crie o banco no Firestore.
4. Copie o `.env.example` pra `.env` e preencha com os dados do `firebaseConfig`.
5. Publique as regras do banco. Elas deixam cada usuário ler e gravar só o próprio documento:

   ```bash
   npx firebase-tools deploy --only firestore:rules
   ```

6. Instale e rode:

   ```bash
   npm install
   npx expo start
   ```

Depois é só ler o QR code com o Expo Go.

## Testes

```bash
npm test
```

São 13 testes com Jest. Uma parte testa o modelo e o conversor (a senha não vai pro banco, o Timestamp vira Date), as validações do cadastro e a máscara do telefone. A outra abre o app com o Firebase simulado e confere a navegação: sem login vai pro login, com e-mail não confirmado continua no login, depois do login aparece o menu, o perfil busca os dados pelo uid e o botão sair volta pro login.
