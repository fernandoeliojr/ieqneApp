import { Text, View, StyleSheet, ScrollView, TouchableOpacity, Linking, Alert } from 'react-native';
import { ExternalLink } from 'lucide-react-native';
import { PageHeader } from '../../components/PageHeader';

const PASSAGENS = [
  {
    referencia: 'Salmo 23:1',
    texto: 'O Senhor é o meu pastor; nada me faltará.',
  },
  {
    referencia: 'João 3:16',
    texto: 'Porque Deus amou o mundo de tal maneira que deu o seu Filho unigênito, para que todo aquele que nele crê não pereça, mas tenha a vida eterna.',
  },
  {
    referencia: 'Filipenses 4:13',
    texto: 'Posso todas as coisas naquele que me fortalece.',
  },
];

const BIBLIA_ONLINE_URL = 'https://www.bibliaonline.com.br/';

export default function BibliaScreen() {
  const abrirBibliaOnline = async () => {
    try {
      await Linking.openURL(BIBLIA_ONLINE_URL);
    } catch {
      Alert.alert('Não foi possível abrir a Bíblia online.');
    }
  };

  return (
    <View style={styles.screen}>
      <PageHeader title="Bíblia" subtitle="Leia uma seleção de passagens mesmo sem conexão." />
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        {PASSAGENS.map(passagem => (
          <View key={passagem.referencia} style={styles.card}>
            <Text style={styles.referencia}>{passagem.referencia}</Text>
            <Text style={styles.versiculo}>{passagem.texto}</Text>
          </View>
        ))}

        <TouchableOpacity style={styles.botao} onPress={abrirBibliaOnline}>
          <ExternalLink size={20} color="#fff" />
          <Text style={styles.botaoTexto}>Abrir Bíblia online</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F3F4F6' },
  container: { flex: 1 },
  content: { padding: 20, paddingBottom: 110 },
  card: { backgroundColor: '#fff', borderRadius: 14, padding: 18, marginBottom: 14 },
  referencia: { color: '#5C6BC0', fontSize: 16, fontWeight: '700', marginBottom: 8 },
  versiculo: { color: '#374151', fontSize: 17, lineHeight: 26 },
  botao: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, backgroundColor: '#5C6BC0', padding: 15, borderRadius: 10, marginTop: 8 },
  botaoTexto: { color: '#fff', fontWeight: '700' },
});
