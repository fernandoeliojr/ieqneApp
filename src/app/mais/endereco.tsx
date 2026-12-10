import { Text, View, StyleSheet, TouchableOpacity, Linking, Alert } from 'react-native';
import { MapPin, ExternalLink } from 'lucide-react-native';
import { PageHeader } from '../../components/PageHeader';

const MAPS_URL = 'https://www.google.com/maps/place/Igreja+do+Evangelho+Quadrangular+-+Sede+5%C2%BA+Regi%C3%A3o/@-21.7082193,-43.4183031,17z/data=!3m1!4b1!4m6!3m5!1s0x989f860acc9f99:0x4963628a9ac3fd63!8m2!3d-21.7082193!4d-43.4183031!16s%2Fg%2F11gxssnthy?hl=pt-PT&entry=ttu&g_ep=EgoyMDI2MTEyMy4wIKXMDSoASAFQAw%3D%3D';

export default function EnderecoScreen() {
  const abrirMapa = async () => {
    try {
      await Linking.openURL(MAPS_URL);
    } catch {
      Alert.alert('Não foi possível abrir o mapa.');
    }
  };

  return (
    <View style={styles.screen}>
      <PageHeader title="Endereço" subtitle="Localização da nossa igreja." />
      <View style={styles.container}>
        <MapPin size={56} color="#5C6BC0" />
        <Text style={styles.titulo}>Endereço</Text>
        <Text style={styles.endereco}>R. Sebastião Alves Marcato, 119{`\n`}Nova Era, Juiz de Fora - MG{`\n`}36087-060</Text>
        <TouchableOpacity style={styles.botao} onPress={abrirMapa}>
          <ExternalLink size={20} color="#fff" />
          <Text style={styles.botaoTexto}>Abrir no Maps</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F3F4F6' },
  container: { flex: 1, alignItems: 'center', padding: 24, paddingTop: 40 },
  titulo: { fontSize: 26, fontWeight: 'bold', color: '#1F2937', marginTop: 16 },
  endereco: { textAlign: 'center', color: '#4B5563', fontSize: 17, lineHeight: 26, marginTop: 20 },
  botao: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#5C6BC0', paddingHorizontal: 24, paddingVertical: 14, borderRadius: 12, marginTop: 30 },
  botaoTexto: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
