import { View, StyleSheet, ScrollView, TextInput, TouchableOpacity, Alert, Text, Linking } from 'react-native';
import { useState } from 'react';
import { PageHeader } from '../../components/PageHeader';
import { TextInputMask } from 'react-native-masked-text';

export default function ContatoScreen() {
  const [assunto, setAssunto] = useState('');
  const [nome, setNome] = useState('');
  const [telefone, setTelefone] = useState('');
  const [mensagem, setMensagem] = useState('');

  const handleSubmit = () => {
    if (!assunto || !nome || !telefone || !mensagem) {
      Alert.alert('Erro', 'Preencha todos os campos.');
      return;
    }
    const fullMessage = `Assunto: ${assunto}\nNome: ${nome}\nTelefone: ${telefone}\n\n${mensagem}`;
    Linking.openURL(`https://wa.me/5532999404714?text=${encodeURIComponent(fullMessage)}`);
    setAssunto('');
    setNome('');
    setTelefone('');
    setMensagem('');
  };

  return (
    <View style={styles.screen}>
      <PageHeader title="Contato" subtitle="Fale conosco e envie sua mensagem." />
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <Text style={styles.titulo}>Enviar mensagem</Text>
        <TextInput style={styles.input} placeholder="Seu nome" value={nome} onChangeText={setNome} autoCapitalize="words" />
        <TextInputMask type={'cel-phone'} options={{maskType: 'BRL', withDDD: true, dddMask: '(99) '}} style={styles.input} placeholder="Número do celular" value={telefone} onChangeText={setTelefone} keyboardType="phone-pad" />
        <TextInput style={styles.input} placeholder="Assunto" value={assunto} onChangeText={setAssunto} />
        <TextInput style={[styles.input, styles.textArea]} placeholder="Mensagem" value={mensagem} onChangeText={setMensagem} multiline numberOfLines={6} />
        <TouchableOpacity style={styles.botao} onPress={handleSubmit}>
          <Text style={styles.botaoTexto}>Enviar mensagem</Text>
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
