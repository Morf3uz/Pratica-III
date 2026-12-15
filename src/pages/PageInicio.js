import { ScrollView } from 'react-native';
import { Card, Text } from 'react-native-paper';
import { auth } from '../config/firebase-init';
import { estilos } from './estilos';

export default function PageInicio() {
  return (
    <ScrollView contentContainerStyle={estilos.tela}>
      <Card>
        <Card.Title title="Bem-vindo" />
        <Card.Content>
          <Text variant="bodyLarge">Você entrou como {auth.currentUser?.email}.</Text>
          <Text variant="bodyMedium" style={estilos.botao}>
            Abra o menu lateral para ver o seu perfil.
          </Text>
        </Card.Content>
      </Card>
    </ScrollView>
  );
}
