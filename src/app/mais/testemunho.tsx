import { useState, useEffect } from 'react';
import { Alert, Linking, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { PageHeader } from '../../components/PageHeader';
import { useAuth } from '../../context/AuthContext';

export default function TestemunhoScreen() {
  const { user } = useAuth();
  const [nome, setNome] = useState('');
  const [telefone, setTelefone] = useState('');
  const [texto, setTexto] = useState('');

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
    if (!nome.trim() || !texto.trim()) {
      Alert.alert('Erro', 'Por favor, preencha seu nome e o testemunho.');
      return;
    }
    const fullMessage = `Testemunho de ${nome.trim()}:\nTelefone: ${telefone || 'Não informado'}\n\n${texto.trim()}`;
    try {
      await Linking.openURL(`https://wa.me/5532999404714?text=${encodeURIComponent(fullMessage)}`);
    } catch {
      Alert.alert('Erro', 'Não foi possível abrir o WhatsApp.');
      return;
    }
    setTexto('');
  };

  return (
    <View style={styles.screen}>
      <PageHeader title="Testemunho" />
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <Text style={styles.titulo}>Enviar testemunho</Text>
        <TextInput style={styles.input} placeholder={Platform.OS === 'ios' ? "Seu nome" : ""} value={nome} onChangeText={setNome} autoCapitalize="words" />
        <TextInput style={[styles.input, styles.textArea]} placeholder={Platform.OS === 'ios' ? "Seu testemunho" : ""} value={texto} onChangeText={setTexto} multiline numberOfLines={6} />
        <TouchableOpacity style={styles.botao} onPress={handleSubmit} accessibilityRole="button">
          <Text style={styles.botaoTexto}>Enviar</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F3F4F6' },
  container: { flex: 1 },
  content: { padding: 20, paddingBottom: 110 },
  titulo: { fontSize: 24, fontWeight: 'bold', marginBottom: 20, color: '#1F2937' },
  input: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#D1D5DB', padding: 15, borderRadius: 10, marginBottom: 15 },
  textArea: { height: 150, textAlignVertical: 'top' },
  botao: { backgroundColor: '#5C6BC0', padding: 15, borderRadius: 10, alignItems: 'center' },
  botaoTexto: { color: '#fff', fontWeight: 'bold' },
});
