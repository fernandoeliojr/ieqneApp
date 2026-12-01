import { ReactNode, useEffect } from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { LogIn } from 'lucide-react-native';
import { useAuth } from '../context/AuthContext';

type AuthRequiredProps = {
  children: ReactNode;
};

export function AuthRequired({ children }: AuthRequiredProps) {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace('/auth/login');
    }
  }, [isAuthenticated, isLoading, router]);

  if (isLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#5C6BC0" />
      </View>
    );
  }

  if (!isAuthenticated) {
    return (
      <View style={styles.centered}>
        <LogIn size={32} color="#5C6BC0" />
        <Text style={styles.title}>Login necessário</Text>
        <Text style={styles.message}>Entre na sua conta para acessar esta área.</Text>
        <TouchableOpacity style={styles.button} onPress={() => router.replace('/auth/login')}>
          <Text style={styles.buttonText}>Entrar ou criar conta</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return <>{children}</>;
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F3F4F6',
    padding: 24,
  },
  title: {
    color: '#1F2937',
    fontSize: 20,
    fontWeight: '700',
    marginTop: 14,
  },
  message: {
    color: '#6B7280',
    fontSize: 15,
    marginTop: 8,
    textAlign: 'center',
  },
  button: {
    backgroundColor: '#5C6BC0',
    borderRadius: 10,
    marginTop: 20,
    paddingHorizontal: 20,
    paddingVertical: 13,
  },
  buttonText: {
    color: '#fff',
    fontWeight: '700',
  },
});
