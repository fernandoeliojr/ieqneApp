import { Text, View, StyleSheet, ScrollView, TextInput, TouchableOpacity, Alert, Linking, Modal, Dimensions } from 'react-native';
import { useState, useEffect, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { PageHeader } from '../../components/PageHeader';
import { useAuth } from '../../context/AuthContext';
import { ChevronDown, ChevronUp, Check } from 'lucide-react-native';

const AREAS = ['Área Espiritual', 'Casamento', 'Família', 'Saúde', 'Trabalho', 'Vida Financeira', 'Vida Ministerial', 'Outros'];

export default function PedidosOracaoScreen() {
  const { user } = useAuth();
  const [area, setArea] = useState(AREAS[0]);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [fieldLayout, setFieldLayout] = useState<{ x: number; y: number; width: number; height: number } | null>(null);
  const fieldRef = useRef<any>(null);
  const windowHeight = Dimensions.get('window').height;
  const windowWidth = Dimensions.get('window').width;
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
        <View ref={fieldRef} style={styles.dropdownWrapper}>
          <TouchableOpacity
            style={styles.dropdownField}
            onPress={() => {
              if (dropdownOpen) {
                setDropdownOpen(false);
                return;
              }
              fieldRef.current?.measureInWindow?.((x: number, y: number, width: number, height: number) => {
                setFieldLayout({ x, y, width, height });
                setDropdownOpen(true);
              });
              // Fallback se measureInWindow nao estiver disponivel (ex: web)
              if (!fieldRef.current?.measureInWindow) {
                setFieldLayout({ x: 20, y: 150, width: windowWidth - 40, height: 48 });
                setDropdownOpen(true);
              }
            }}
            accessibilityRole="button"
            accessibilityLabel={`Área da oração: ${area}. Toque para ${dropdownOpen ? 'fechar' : 'abrir'} a lista`}
            accessibilityState={{ expanded: dropdownOpen }}
          >
            <Text style={styles.dropdownText}>{area}</Text>
            {dropdownOpen ? <ChevronUp size={20} color="#374151" /> : <ChevronDown size={20} color="#374151" />}
          </TouchableOpacity>
        </View>

        <Modal
          visible={dropdownOpen}
          transparent
          animationType="fade"
          onRequestClose={() => setDropdownOpen(false)}
        >
          <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={() => setDropdownOpen(false)}>
            {fieldLayout && (
              <View
                style={[
                  styles.dropdownList,
                  {
                    position: 'absolute',
                    left: fieldLayout.x,
                    width: fieldLayout.width,
                    ...(fieldLayout.y + fieldLayout.height + 8 + AREAS.length * 48 > windowHeight
                      ? { bottom: windowHeight - fieldLayout.y + 8, maxHeight: fieldLayout.y - 16 }
                      : { top: fieldLayout.y + fieldLayout.height + 6 }),
                  },
                ]}
                onStartShouldSetResponder={() => true}
              >
                <ScrollView style={{ maxHeight: '100%' }} nestedScrollEnabled>
                  {AREAS.map((item, index) => (
                    <TouchableOpacity
                      key={item}
                      style={[
                        styles.dropdownItem,
                        index === AREAS.length - 1 && styles.dropdownItemLast,
                        area === item && styles.dropdownItemSelected,
                      ]}
                      onPress={() => {
                        setArea(item);
                        setDropdownOpen(false);
                      }}
                      accessibilityRole="button"
                      accessibilityLabel={`${item}${area === item ? ', selecionado' : ''}`}
                      accessibilityState={{ selected: area === item }}
                    >
                      <Text style={[styles.dropdownItemText, area === item && styles.dropdownItemTextSelected]}>{item}</Text>
                      {area === item && <Check size={18} color="#fff" />}
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            )}
          </TouchableOpacity>
        </Modal>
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
  dropdownWrapper: { marginBottom: 14, zIndex: 1 },
  dropdownField: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#fff', borderWidth: 1, borderColor: '#D1D5DB', borderRadius: 10, padding: 14 },
  dropdownText: { color: '#374151', fontSize: 15 },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.15)' },
  dropdownList: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#D1D5DB', borderRadius: 10, overflow: 'hidden', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.15, shadowRadius: 8, elevation: 8 },
  dropdownItem: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 14, paddingVertical: 13, height: 48, borderBottomWidth: 1, borderBottomColor: '#E5E7EB' },
  dropdownItemLast: { borderBottomWidth: 0 },
  dropdownItemSelected: { backgroundColor: '#5C6BC0' },
  dropdownItemText: { color: '#374151', fontSize: 15 },
  dropdownItemTextSelected: { color: '#fff', fontWeight: '600' },
  input: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#D1D5DB', borderRadius: 10, padding: 14, marginBottom: 14 },
  textArea: { height: 140, textAlignVertical: 'top' },
  botao: { backgroundColor: '#5C6BC0', padding: 15, borderRadius: 10, alignItems: 'center', marginTop: 10 },
  botaoTexto: { color: '#fff', fontWeight: 'bold' },
});
