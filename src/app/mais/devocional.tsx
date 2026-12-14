import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, Image, ActivityIndicator, TouchableOpacity } from 'react-native';
import { PageHeader } from '../../components/PageHeader';
import { useRouter } from 'expo-router';
import { supabase } from '../../lib/supabase';

type Devocional = {
  id: string;
  data: string;
  titulo: string;
  texto: string;
  imagem_url: string;
};

export default function DevocionalScreen() {
  const [devocionais, setDevocionais] = useState<Devocional[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const now = new Date().toISOString();
      const { data, error } = await supabase
        .from('devocionais')
        .select('*')
        .lte('data', now) // Apenas devocionais que já devem estar públicos
        .order('data', { ascending: false });

      if (cancelled) return;
      if (error) {
        console.error('Erro ao buscar devocionais:', error);
      } else {
        setDevocionais(data || []);
      }
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const router = useRouter();

  const renderItem = ({ item }: { item: Devocional }) => (
    <View style={styles.card}>
      <Text style={styles.cardData}>{item.data}</Text>
      <Text style={styles.cardTitulo}>{item.titulo}</Text>
      {item.imagem_url ? (
        <TouchableOpacity
          onPress={() => router.push(`/mais/devocional/${item.id}`)}
          style={styles.link}
        >
          <Image source={{ uri: item.imagem_url }} style={styles.imagem} />
        </TouchableOpacity>
      ) : null}
      <Text style={styles.cardTexto}>{item.texto}</Text>
    </View>
  );

  if (loading) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#5C6BC0" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <PageHeader title="Devocional Diário" />
      <FlatList
        data={devocionais}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.lista}
        ListEmptyComponent={<Text style={styles.vazio}>Nenhum devocional encontrado.</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F4F6' },
  center: { justifyContent: 'center', alignItems: 'center' },
  lista: { padding: 15 },
  card: { backgroundColor: '#fff', padding: 20, borderRadius: 10, marginBottom: 15, elevation: 3 },
  cardData: { fontSize: 12, color: '#6B7280', marginBottom: 5 },
  cardTitulo: { fontSize: 18, fontWeight: 'bold', color: '#1F2937', marginBottom: 10 },
  imagem: { width: '100%', height: 200, borderRadius: 10, marginBottom: 10 },
  cardTexto: { fontSize: 16, color: '#374151', lineHeight: 22 },
  vazio: { textAlign: 'center', marginTop: 20, color: '#6B7280' },
  link: { marginVertical: 5 },
});