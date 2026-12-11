import { View, StyleSheet, ScrollView, TextInput, TouchableOpacity, Alert, Text, Linking } from 'react-native';
import { useState } from 'react';
import { TextInputMask } from 'react-native-masked-text';
import { PageHeader } from '../../components/PageHeader';

export default function ContatoScreen() {
  const [assunto, setAssunto] = useState('');
  const [nome, setNome] = useState('');
  const [telefone, setTelefone] = useState('');
  const [telefoneRaw, setTelefoneRaw] = useState('');
  const [mensagem, setMensagem] = useState('');

  const handleSubmit = async () => {
    if (!assunto || !nome || !telefoneRaw || telefoneRaw.length < 10 || !mensagem) {
      Alert.alert('Erro', 'Preencha todos os campos corretamente.');
      return;
    }
    const fullMessage = `Assunto: ${assunto}\nNome: ${nome}\nTelefone: ${telefone}\n\n${mensagem}`;
    try {
      await Linking.openURL(`https://wa.me/5532999404714?text=${encodeURIComponent(fullMessage)}`);
    } catch {
      Alert.alert('Erro', 'Não foi possível abrir o WhatsApp.');
      return;
    }
    setAssunto('');
    setNome('');
    setTelefone('');
    setTelefoneRaw('');
    setMensagem('');
  };

  return (
    <View style={styles.screen}>
      <PageHeader title="Contato" subtitle="Fale conosco e envie sua mensagem." />
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <Text style={styles.titulo}>Enviar mensagem</Text>
        <TextInput style={styles.input} placeholder="Seu nome" placeholderTextColor="#9CA3AF" value={nome} onChangeText={setNome} autoCapitalize="words" />

        <TextInputMask
            style={styles.input}
            type={'cel-phone'}
            options={{
                maskType: 'BRL',
                withDDD: true,
                dddMask: '(99) '
            }}
            placeholder="Telefone: (xx) xxxxx-xxxx"
            placeholderTextColor="#9CA3AF"
            value={telefone}
            onChangeText={(text, raw) => {
                setTelefone(text);
                setTelefoneRaw(raw || '');
            }}
            keyboardType="phone-pad"
        />

        <TextInput style={styles.input} placeholder="Assunto" placeholderTextColor="#9CA3AF" value={assunto} onChangeText={setAssunto} />
        <TextInput style={[styles.input, styles.textArea]} placeholder="Mensagem" placeholderTextColor="#9CA3AF" value={mensagem} onChangeText={setMensagem} multiline numberOfLines={6} />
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
