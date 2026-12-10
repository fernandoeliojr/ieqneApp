import { useState, useEffect } from 'react';
import * as ImagePicker from 'expo-image-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { TextInputMask } from 'react-native-masked-text';
import { Camera, LogOut, Mail, Phone, User } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { AuthRequired } from '../../components/AuthRequired';
import { useAuth } from '../../context/AuthContext';

export default function PerfilScreen() {
  const router = useRouter();
  const { user, signOut } = useAuth();
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState(user?.email || '');
  const [celular, setCelular] = useState('');
  const [sexo, setSexo] = useState('Masculino');
  const [image, setImage] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!user) return;
      const savedProfile = await AsyncStorage.getItem(`user_profile_${user.id}`);
      if (cancelled) return;
      if (savedProfile) {
        const parsed = JSON.parse(savedProfile);
        setNome(parsed.nome || '');
        setEmail(parsed.email || user.email || '');
        setCelular(parsed.celular || '');
        setSexo(parsed.sexo || 'Masculino');
        setImage(parsed.image || null);
      } else {
        setEmail(user.email || '');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user]);

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permissão negada', 'Precisamos de acesso à sua galeria para atualizar a foto.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  const savePerfil = async () => {
    if (!nome.trim()) {
      Alert.alert('Nome obrigatório', 'Informe seu nome para salvar o perfil.');
      return;
    }

    try {
      if (!user) return;
      const perfil = { nome, email, celular, sexo, image };
      await AsyncStorage.setItem(`user_profile_${user.id}`, JSON.stringify(perfil));
      Alert.alert('Sucesso', 'Perfil salvo no seu dispositivo!');
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível salvar os dados localmente.');
    }
  };

  const handleSignOut = async () => {
    await signOut();
  };

  return (
    <AuthRequired>
      <View style={styles.mainContainer}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.avatarContainer}
          onPress={pickImage}
          accessibilityRole="button"
          accessibilityLabel="Alterar foto do perfil"
        >
          <View style={styles.avatar}>
            {image ? (
              <Image source={{ uri: image }} style={styles.avatarImage} />
            ) : (
              <Text style={styles.avatarText}>{nome ? nome.charAt(0).toUpperCase() : 'U'}</Text>
            )}
          </View>
          <View style={styles.cameraIcon}>
            <Camera size={18} color="#fff" />
          </View>
        </TouchableOpacity>
        <Text style={styles.titulo}>{nome || 'Seu perfil'}</Text>
        <Text style={styles.subtitulo}>Membro ativo</Text>
      </View>

      <ScrollView style={styles.section} contentContainerStyle={styles.scrollContent}>
        <Text style={styles.sectionTitle}>Informações pessoais</Text>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Nome completo</Text>
          <View style={styles.inputContainer}>
            <User size={19} color="#5C6BC0" />
            <TextInput style={styles.input} value={nome} onChangeText={setNome} placeholder="Seu nome" />
          </View>
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>E-mail</Text>
          <View style={styles.inputContainer}>
            <Mail size={19} color="#5C6BC0" />
            <TextInput style={styles.input} value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" placeholder="seu@email.com" />
          </View>
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Celular</Text>
          <View style={styles.inputContainer}>
            <Phone size={19} color="#5C6BC0" />
            <TextInputMask type={'cel-phone'} options={{maskType: 'BRL', withDDD: true, dddMask: '(99) '}} style={styles.input} value={celular} onChangeText={setCelular} keyboardType="phone-pad" placeholder="(00) 00000-0000" />
          </View>
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Sexo</Text>
          <View style={styles.sexRow}>
            {['Masculino', 'Feminino'].map(option => (
              <TouchableOpacity
                key={option}
                style={[styles.sexOption, sexo === option && styles.sexOptionSelected]}
                onPress={() => setSexo(option)}
                accessibilityRole="radio"
                accessibilityState={{ selected: sexo === option }}
              >
                <Text style={[styles.sexText, sexo === option && styles.sexTextSelected]}>{option}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <TouchableOpacity style={styles.botao} onPress={savePerfil} accessibilityRole="button">
          <Text style={styles.botaoTexto}>Salvar alterações</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.botaoSair} onPress={handleSignOut} accessibilityRole="button">
          <LogOut size={18} color="#B91C1C" />
          <Text style={styles.botaoSairTexto}>Sair da conta</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
    </AuthRequired>
  );
}

const styles = StyleSheet.create({
  mainContainer: { flex: 1, backgroundColor: '#F9FAFB' },
  header: { alignItems: 'center', paddingTop: 36, paddingBottom: 28, paddingHorizontal: 20, backgroundColor: '#5C6BC0', borderBottomLeftRadius: 30, borderBottomRightRadius: 30 },
  avatarContainer: { position: 'relative', marginBottom: 14 },
  avatar: { width: 100, height: 100, borderRadius: 50, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center', overflow: 'hidden' },
  avatarImage: { width: '100%', height: '100%' },
  avatarText: { fontSize: 40, fontWeight: 'bold', color: '#5C6BC0' },
  cameraIcon: { position: 'absolute', bottom: 0, right: 0, backgroundColor: '#3F51B5', padding: 8, borderRadius: 20, borderWidth: 3, borderColor: '#fff' },
  titulo: { fontSize: 24, fontWeight: 'bold', color: '#fff' },
  subtitulo: { fontSize: 14, color: '#E0E7FF', marginTop: 5 },
  section: { flex: 1 },
  scrollContent: { padding: 20, paddingBottom: 110 },
  sectionTitle: { fontSize: 19, fontWeight: '700', marginBottom: 18, color: '#1F2937' },
  inputGroup: { marginBottom: 16 },
  label: { color: '#4B5563', fontSize: 13, fontWeight: '600', marginBottom: 7 },
  inputContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 12, paddingHorizontal: 14 },
  input: { flex: 1, color: '#1F2937', paddingVertical: 13, marginLeft: 10 },
  sexRow: { flexDirection: 'row', gap: 8 },
  sexOption: { flex: 1, borderWidth: 1, borderColor: '#D1D5DB', borderRadius: 10, paddingVertical: 11, alignItems: 'center' },
  sexOptionSelected: { backgroundColor: '#5C6BC0', borderColor: '#5C6BC0' },
  sexText: { color: '#4B5563', fontSize: 13 },
  sexTextSelected: { color: '#fff', fontWeight: '600' },
  botao: { backgroundColor: '#5C6BC0', padding: 15, borderRadius: 12, alignItems: 'center', marginTop: 10 },
  botaoTexto: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  botaoSair: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8, borderWidth: 1, borderColor: '#FCA5A5', borderRadius: 12, padding: 14, marginTop: 14 },
  botaoSairTexto: { color: '#B91C1C', fontWeight: '700', fontSize: 16 },
});
