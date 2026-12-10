import { useState } from 'react';
import { Alert, Linking, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { PageHeader } from '../../components/PageHeader';
import { TextInputMask } from 'react-native-masked-text';

export default function TestemunhoScreen() {
  const [nome, setNome] = useState('');
  const [telefone, setTelefone] = useState('');
  const [texto, setTexto] = useState('');

  const handleSubmit = () => {
    if (!nome.trim() || !telefone || !texto.trim()) {
      Alert.alert('Erro', 'Por favor, preencha seu nome, número de celular e o testemunho.');
      return;
    }
    const fullMessage = `Testemunho de ${nome.trim()}:\nTelefone: ${telefone}\n\n${texto.trim()}`;
    Linking.openURL(`https://wa.me/5532999404714?text=${encodeURIComponent(fullMessage)}`);
    setNome('');
    setTelefone('');
    setTexto('');
  };

  return (
    <View style={styles.screen}>
      <PageHeader title="Testemunho" />
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <Text style={styles.titulo}>Enviar testemunho</Text>
        <TextInput style={styles.input} placeholder="Seu nome" value={nome} onChangeText={setNome} autoCapitalize="words" />
        <TextInputMask type={'cel-phone'} options={{maskType: 'BRL', withDDD: true, dddMask: '(99) '}} style={styles.input} placeholder="Número do celular" value={telefone} onChangeText={setTelefone} keyboardType="phone-pad" />
        <TextInput style={[styles.input, styles.textArea]} placeholder="Seu testemunho" value={texto} onChangeText={setTexto} multiline numberOfLines={6} />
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
