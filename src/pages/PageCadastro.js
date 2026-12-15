import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, ScrollView } from 'react-native';
import { Button, Card, HelperText, TextInput } from 'react-native-paper';
import { useAuthService } from '../services/useAuthService';
import { mensagemDeErro } from '../utils/erros';
import { formatarTelefone, validarCadastro } from '../utils/validacao';
import { estilos } from './estilos';

export default function PageCadastro() {
  const { cadastrarEmailSenha } = useAuthService();
  const [usuario, setUsuario] = useState({ nome: '', email: '', telefone: '', senha: '' });
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);

  async function cadastrar() {
    const problema = validarCadastro(usuario);
    if (problema) return setErro(problema);

    setErro('');
    setCarregando(true);
    try {
      await cadastrarEmailSenha(usuario);
      Alert.alert('Conta criada', `Mandamos um link de confirmação para ${usuario.email}. Confirme o e-mail e depois faça o login.`);
      router.back();
    } catch (e) {
      setErro(mensagemDeErro(e));
    } finally {
      setCarregando(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={estilos.tela} keyboardShouldPersistTaps="handled">
      <Card>
        <Card.Title title="Criar conta" />
        <Card.Content>
          <TextInput
            label="Nome"
            accessibilityLabel="Nome"
            mode="outlined"
            value={usuario.nome}
            onChangeText={(texto) => setUsuario({ ...usuario, nome: texto })}
            style={estilos.campo}
          />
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
            label="Telefone"
            accessibilityLabel="Telefone"
            mode="outlined"
            keyboardType="phone-pad"
            placeholder="(45) 99999-9999"
            value={usuario.telefone}
            onChangeText={(texto) => setUsuario({ ...usuario, telefone: formatarTelefone(texto) })}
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
          <Button mode="contained" onPress={cadastrar} loading={carregando} disabled={carregando}>
            Cadastrar
          </Button>
        </Card.Content>
      </Card>
    </ScrollView>
  );
}
