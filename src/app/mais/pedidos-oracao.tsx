import { Text, View, StyleSheet, ScrollView, TextInput, TouchableOpacity, Alert, Switch, Linking } from 'react-native';
import { useState } from 'react';
import { TextInputMask } from 'react-native-masked-text';
import { PageHeader } from '../../components/PageHeader';

const AREAS = ['Área Espiritual', 'Casamento', 'Família', 'Saúde', 'Trabalho', 'Vida Financeira', 'Vida Ministerial', 'Outros'];

export default function PedidosOracaoScreen() {
  const [area, setArea] = useState(AREAS[0]);
  const [pedido, setPedido] = useState('');
  const [nome, setNome] = useState('');
  const [permitirContato, setPermitirContato] = useState(false);
  const [telefone, setTelefone] = useState('');

  const handleSubmit = async () => {
    if (!pedido || !nome || (permitirContato && telefone.replace(/\D/g, '').length < 10)) {
      Alert.alert('Erro', permitirContato ? 'Preencha o pedido, nome e o número de celular.' : 'Preencha o pedido de oração e o seu nome.');
      return;
    }
    const fullMessage = `Pedido de Oração: ${pedido}\nÁrea: ${area}\nNome: ${nome}\nTelefone: ${permitirContato ? telefone : 'Não informado'}`;
    try {
      await Linking.openURL(`https://wa.me/5532999404714?text=${encodeURIComponent(fullMessage)}`);
    } catch {
      Alert.alert('Erro', 'Não foi possível abrir o WhatsApp.');
      return;
    }
    setPedido('');
    setNome('');
    setTelefone('');
    setPermitirContato(false);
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
        <View style={styles.switchRow}>
          <Text style={styles.switchText}>Permitir contato via WhatsApp</Text>
          <Switch value={permitirContato} onValueChange={setPermitirContato} trackColor={{ true: '#9FA8DA' }} thumbColor="#5C6BC0" />
        </View>
        {permitirContato && (
            <TextInputMask
                style={styles.input}
                type={'cel-phone'}
                options={{
                    maskType: 'BRL',
                    withDDD: true,
                    dddMask: '(99) '
                }}
                placeholder="Telefone: (xx) xxxxx-xxxx"
                value={telefone}
                onChangeText={setTelefone}
                keyboardType="phone-pad"
            />
        )}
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
  switchRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  switchText: { color: '#374151', flex: 1, marginRight: 12 },
  botao: { backgroundColor: '#5C6BC0', padding: 15, borderRadius: 10, alignItems: 'center', marginTop: 10 },
  botaoTexto: { color: '#fff', fontWeight: 'bold' },
});
