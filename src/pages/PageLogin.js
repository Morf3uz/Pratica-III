import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView } from 'react-native';
import { Button, Card, HelperText, TextInput } from 'react-native-paper';
import { useAuthService } from '../services/useAuthService';
import { mensagemDeErro } from '../utils/erros';
import { estilos } from './estilos';

export default function PageLogin() {
  const { loginEmailSenha } = useAuthService();
  const [usuario, setUsuario] = useState({ email: '', senha: '' });
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);

  async function entrar() {
    setErro('');
    setCarregando(true);
    try {
      await loginEmailSenha(usuario.email, usuario.senha);
    } catch (e) {
      setErro(mensagemDeErro(e));
      setCarregando(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={estilos.tela} keyboardShouldPersistTaps="handled">
      <Card>
        <Card.Title title="Entrar" subtitle="Use o e-mail e a senha do cadastro" />
        <Card.Content>
          <TextInput
            label="E-mail"
            accessibilityLabel="E-mail"
            mode="outlined"
            keyboardType="email-address"
            autoCapitalize="none"
            value={usuario.email}
            onChangeText={(texto) => setUsuario({ ...usuario, email: texto })}
            style={estilos.campo}
          />
          <TextInput
            label="Senha"
            accessibilityLabel="Senha"
            mode="outlined"
            secureTextEntry
            value={usuario.senha}
            onChangeText={(texto) => setUsuario({ ...usuario, senha: texto })}
            style={estilos.campo}
          />
          <HelperText type="error" visible={!!erro}>
            {erro}
          </HelperText>
          <Button mode="contained" onPress={entrar} loading={carregando} disabled={carregando}>
            Entrar
          </Button>
          <Button style={estilos.botao} onPress={() => router.push('/cadastro')}>
            Criar conta
          </Button>
          <Button onPress={() => router.push('/recuperar-senha')}>Esqueci minha senha</Button>
        </Card.Content>
      </Card>
    </ScrollView>
  );
}
