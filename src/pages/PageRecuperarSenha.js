import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, ScrollView } from 'react-native';
import { Button, Card, HelperText, TextInput } from 'react-native-paper';
import { useAuthService } from '../services/useAuthService';
import { mensagemDeErro } from '../utils/erros';
import { estilos } from './estilos';

export default function PageRecuperarSenha() {
  const { recuperarSenha } = useAuthService();
  const [email, setEmail] = useState('');
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);

  async function enviar() {
    setErro('');
    setCarregando(true);
    try {
      await recuperarSenha(email);
      Alert.alert('E-mail enviado', 'Se existir uma conta com esse e-mail, chega um link para criar uma senha nova.');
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
        <Card.Title title="Recuperar senha" subtitle="Vamos mandar um link para o seu e-mail" />
        <Card.Content>
          <TextInput
            label="E-mail"
            accessibilityLabel="E-mail"
            mode="outlined"
            keyboardType="email-address"
            autoCapitalize="none"
            value={email}
            onChangeText={setEmail}
            style={estilos.campo}
          />
          <HelperText type="error" visible={!!erro}>
            {erro}
          </HelperText>
          <Button mode="contained" onPress={enviar} loading={carregando} disabled={carregando}>
            Enviar link
          </Button>
        </Card.Content>
      </Card>
    </ScrollView>
  );
}
