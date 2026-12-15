import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { ActivityIndicator, Avatar, Button, Card, HelperText, List } from 'react-native-paper';
import { auth } from '../config/firebase-init';
import { Usuario } from '../models/Usuario';
import { useAuthService } from '../services/useAuthService';
import { mensagemDeErro } from '../utils/erros';
import { formatarTelefone } from '../utils/validacao';
import { estilos } from './estilos';

const iniciais = (nome) =>
  nome
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((parte) => parte[0].toUpperCase())
    .join('');

export default function PagePerfil() {
  const { buscarUsuario, sair } = useAuthService();
  const [usuario, setUsuario] = useState(null);
  const [erro, setErro] = useState('');

  useEffect(() => {
    const { uid, email } = auth.currentUser;
    buscarUsuario(uid)
      .then((dados) => setUsuario(dados ?? new Usuario({ id: uid, email })))
      .catch((e) => setErro(mensagemDeErro(e)));
  }, [buscarUsuario]);

  if (erro) {
    return (
      <ScrollView contentContainerStyle={estilos.tela}>
        <HelperText type="error">{erro}</HelperText>
      </ScrollView>
    );
  }

  if (!usuario) return <ActivityIndicator style={styles.carregando} size="large" />;

  return (
    <ScrollView contentContainerStyle={estilos.tela}>
      <Card>
        <Card.Title
          title={usuario.nome || 'Sem nome'}
          subtitle={usuario.email}
          left={(props) => <Avatar.Text {...props} label={iniciais(usuario.nome || usuario.email)} />}
        />
        <Card.Content>
          <List.Item title={usuario.nome || '-'} description="Nome" left={(props) => <List.Icon {...props} icon="account" />} />
          <List.Item title={usuario.email} description="E-mail" left={(props) => <List.Icon {...props} icon="email" />} />
          <List.Item
            title={formatarTelefone(usuario.telefone) || '-'}
            description="Telefone"
            left={(props) => <List.Icon {...props} icon="phone" />}
          />
          <List.Item
            title={usuario.criadoEm.toLocaleDateString('pt-BR')}
            description="Conta criada em"
            left={(props) => <List.Icon {...props} icon="calendar" />}
          />
        </Card.Content>
        <Card.Actions>
          <Button icon="logout" onPress={sair}>
            Sair
          </Button>
        </Card.Actions>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  carregando: { flex: 1 },
});
