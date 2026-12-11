import { Text, View, StyleSheet, ScrollView, TextInput, TouchableOpacity, Alert, Linking } from 'react-native';
import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { PageHeader } from '../../components/PageHeader';
import { useAuth } from '../../context/AuthContext';

const AREAS = ['Área Espiritual', 'Casamento', 'Família', 'Saúde', 'Trabalho', 'Vida Financeira', 'Vida Ministerial', 'Outros'];

export default function PedidosOracaoScreen() {
  const { user } = useAuth();
  const [area, setArea] = useState(AREAS[0]);
  const [pedido, setPedido] = useState('');
  const [nome, setNome] = useState('');
  const [telefone, setTelefone] = useState('');

  useEffect(() => {
    (async () => {
      if (user) {
        const savedProfile = await AsyncStorage.getItem(`user_profile_${user.id}`);
        if (savedProfile) {
          const parsed = JSON.parse(savedProfile);
          setNome(parsed.nome || '');
          setTelefone(parsed.celular || '');
        }
      }
    })();
  }, [user]);

  const handleSubmit = async () => {
    if (!pedido.trim() || !nome.trim()) {
      Alert.alert('Erro', 'Preencha o pedido de oração e o seu nome.');
      return;
    }
    const fullMessage = `Pedido de Oração: ${pedido.trim()}\nÁrea: ${area}\nNome: ${nome.trim()}\nTelefone: ${telefone || 'Não informado'}`;
    try {
      await Linking.openURL(`https://wa.me/5532999404714?text=${encodeURIComponent(fullMessage)}`);
    } catch {
      Alert.alert('Erro', 'Não foi possível abrir o WhatsApp.');
      return;
    }
    setPedido('');
  };

  return (
    <View style={styles.screen}>
      <PageHeader title="Pedidos de Oração" />
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <Text style={styles.label}>Área da oração</Text>
        <View style={styles.areas}>
          {AREAS.map(item => (
            <TouchableOpacity key={item} style={[styles.area, area === item && styles.areaSelected]} onPress={() => setArea(item)}>
              <Text style={[styles.areaText, area === item && styles.areaTextSelected]}>{item}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <TextInput style={styles.input} placeholder="Seu nome" placeholderTextColor="#9CA3AF" value={nome} onChangeText={setNome} autoCapitalize="words" />
        <TextInput style={[styles.input, styles.textArea]} placeholder="Escreva seu pedido de oração" placeholderTextColor="#9CA3AF" value={pedido} onChangeText={setPedido} multiline numberOfLines={6} />
        <TouchableOpacity style={styles.botao} onPress={handleSubmit}>
          <Text style={styles.botaoTexto}>Enviar pedido</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F3F4F6' },
  container: { flex: 1 },
  content: { padding: 20, paddingBottom: 110 },
  label: { fontWeight: '600', marginBottom: 10, color: '#374151' },
  areas: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 18 },
  area: { borderWidth: 1, borderColor: '#D1D5DB', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 9, backgroundColor: '#fff' },
  areaSelected: { backgroundColor: '#5C6BC0', borderColor: '#5C6BC0' },
  areaText: { color: '#374151', fontSize: 13 },
  areaTextSelected: { color: '#fff' },
  input: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#D1D5DB', borderRadius: 10, padding: 14, marginBottom: 14 },
  textArea: { height: 140, textAlignVertical: 'top' },
  botao: { backgroundColor: '#5C6BC0', padding: 15, borderRadius: 10, alignItems: 'center', marginTop: 10 },
  botaoTexto: { color: '#fff', fontWeight: 'bold' },
});
