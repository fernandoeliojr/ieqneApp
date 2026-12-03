import { Text, View, StyleSheet, ScrollView, TouchableOpacity, Linking, Alert } from 'react-native';
import { Camera, MapPin, MessageSquare, BookOpen, HandHeart, Mail, Images, Moon, Sun } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { AuthRequired } from '../../components/AuthRequired';
import { useTheme } from '../../ThemeContext';

export default function MaisScreen() {
  const router = useRouter();
  const { mode, toggleTheme } = useTheme();

  const abrirInstagram = async () => {
    try {
      await Linking.openURL('https://www.instagram.com/ieq.sede.novaera/');
    } catch {
      Alert.alert('Não foi possível abrir o Instagram.');
    }
  };
  const items = [
    { title: 'Instagram', icon: Camera, action: abrirInstagram },
    { title: 'Endereço', icon: MapPin, action: () => router.push('/mais/endereco') },
    { title: 'Testemunho', icon: MessageSquare, action: () => router.push('/mais/testemunho') },
    { title: 'Bíblia', icon: BookOpen, action: () => router.push('/mais/biblia') },
    { title: 'Pedidos de Oração', icon: HandHeart, action: () => router.push('/mais/pedidos-oracao') },
    { title: 'Contato', icon: Mail, action: () => router.push('/mais/contato') },
    { title: 'Eventos', icon: Images, action: () => router.push('/mais/eventos') },
    { title: 'Modo Escuro', icon: mode === 'dark' ? Sun : Moon, action: toggleTheme },
  ];

  return (
    <AuthRequired>
      <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.titulo}>Mais</Text>
      </View>
      <View style={styles.grid}>
        {items.map((item, index) => (
          <TouchableOpacity key={index} style={styles.card} onPress={item.action}>
            <item.icon size={32} color="#5C6BC0" />
            <Text style={styles.cardText}>{item.title}</Text>
          </TouchableOpacity>
        ))}
      </View>
      </ScrollView>
    </AuthRequired>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F4F6' },
  header: { paddingTop: 60, paddingHorizontal: 20, paddingBottom: 20, backgroundColor: '#5C6BC0' },
  titulo: { fontSize: 28, fontWeight: 'bold', color: '#fff' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', padding: 10, justifyContent: 'space-around' },
  card: { width: '40%', backgroundColor: '#fff', padding: 20, borderRadius: 15, alignItems: 'center', margin: 10 },
  cardText: { marginTop: 10, fontWeight: '600', color: '#374151' },
});
