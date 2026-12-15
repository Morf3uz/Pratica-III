import { Drawer } from 'expo-router/drawer';

export default function LayoutDrawer() {
  return (
    <Drawer>
      <Drawer.Screen name="index" options={{ title: 'Início' }} />
      <Drawer.Screen name="perfil" options={{ title: 'Perfil' }} />
    </Drawer>
  );
}
