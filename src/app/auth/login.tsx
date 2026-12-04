import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../../context/AuthContext';
import { Lock, Mail } from 'lucide-react-native';
import { validateEmail, validatePassword } from '../../utils/validation';

function getAuthErrorMessage(error: Error) {
  const messages: Record<string, string> = {
    'Invalid login credentials': 'Email ou senha inválidos. Verifique seus dados e tente novamente.',
    'Email not confirmed': 'Confirme seu email antes de entrar na conta.',
    'User already registered': 'Este email já está cadastrado. Tente entrar na sua conta.',
    'Password should be at least 6 characters': 'A senha deve ter pelo menos 6 caracteres.',
  };

  return messages[error.message] ?? error.message;
}

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [loading, setLoading] = useState(false);
  const { signIn, signUp } = useAuth();
  const router = useRouter();

  const handleSubmit = async () => {
    // Verifica se os campos estão vazios antes de qualquer outra validação
    if (!email.trim() || !password.trim()) {
      Alert.alert('Erro', 'Por favor, preencha o email e a senha.');
      return;
    }

    if (!validateEmail(email)) {
      Alert.alert('Erro', 'Digite um email válido (ex: seu@email.com).');
      return;
    }

    if (!validatePassword(password)) {
      Alert.alert('Erro', 'A senha deve ter pelo menos 6 caracteres.');
      return;
    }


    setLoading(true);
    const { error } = isSignUp ? await signUp(email, password) : await signIn(email, password);
    setLoading(false);

    if (error) {
      Alert.alert('Erro', getAuthErrorMessage(error));
      return;
    }

    if (isSignUp) {
      Alert.alert(
        'Sucesso',
        'Cadastro realizado com sucesso! Faça o login para acessar sua conta.',
        [{ text: 'Entrar', onPress: () => setIsSignUp(false) }]
      );
    } else {
      router.replace('/(tabs)');
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.titulo}>IEQ NE - SEDE 43/2</Text>
          <Text style={styles.subtitulo}>
            {isSignUp ? 'Criar nova conta' : 'Entre na sua conta'}
          </Text>
        </View>

        <View style={styles.form}>
          <View style={styles.inputGroup}>
            <Mail size={20} color="#5C6BC0" />
            <TextInput
              style={styles.input}
              placeholder="Email"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
            />
          </View>

          <View style={styles.inputGroup}>
            <Lock size={20} color="#5C6BC0" />
            <TextInput
              style={styles.input}
              placeholder="Senha"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />
          </View>

          <TouchableOpacity
            style={[styles.botao, loading && styles.botaoDisabled]}
            onPress={handleSubmit}
            disabled={loading}
          >
            <Text style={styles.botaoTexto}>
              {loading ? 'Aguarde...' : isSignUp ? 'Criar conta' : 'Entrar'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.linkContainer}
            onPress={() => setIsSignUp(!isSignUp)}
          >
            <Text style={styles.linkTexto}>
              {isSignUp ? 'Já tem conta? Entrar' : 'Não tem conta? Criar agora'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.voltarContainer}
            onPress={() => router.back()}
          >
            <Text style={styles.voltarTexto}>Voltar para a Home</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  titulo: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#5C6BC0',
    marginBottom: 10,
  },
  subtitulo: {
    fontSize: 18,
    color: '#374151',
  },
  form: {
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  inputGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 10,
    paddingHorizontal: 15,
    marginBottom: 15,
  },
  input: {
    flex: 1,
    paddingVertical: 15,
    paddingLeft: 10,
    fontSize: 16,
    color: '#1F2937',
  },
  botao: {
    backgroundColor: '#5C6BC0',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
  },
  botaoDisabled: {
    opacity: 0.6,
  },
  botaoTexto: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  linkContainer: {
    marginTop: 20,
    alignItems: 'center',
  },
  linkTexto: {
    color: '#5C6BC0',
    fontSize: 14,
    fontWeight: '600',
  },
  voltarContainer: {
    marginTop: 15,
    alignItems: 'center',
  },
  voltarTexto: {
    color: '#6B7280',
    fontSize: 14,
  },
});
