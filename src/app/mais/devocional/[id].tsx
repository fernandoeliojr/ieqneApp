import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Image, ActivityIndicator, Alert, TouchableOpacity, ScrollView } from 'react-native';
import { File, Paths } from 'expo-file-system';
import * as MediaLibrary from 'expo-media-library';
import { useLocalSearchParams } from 'expo-router';
import { supabase } from '../../../lib/supabase';
import { PageHeader } from '../../../components/PageHeader';

type Devocional = {
  id: string;
  data: string;
  titulo: string;
  texto: string;
  imagem_url: string;
};

export default function DevocionalDetailScreen() {
  const { id } = useLocalSearchParams();
  const [devocional, setDevocional] = useState<Devocional | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data, error } = await supabase
        .from('devocionais')
        .select('*')
        .eq('id', id)
        .single();

      if (cancelled) return;
      if (error) {
        console.error('Erro ao buscar devocional:', error);
        Alert.alert('Erro', 'Não foi possível carregar o devocional.');
        setLoading(false);
      } else {
        setDevocional(data);
        setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [id]);

  const saveImage = async () => {
    if (!devocional) return;

    const { status } = await MediaLibrary.requestPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permissão negada', 'Precisamos de acesso à galeria para salvar a imagem.');
      return;
    }

    try {
      const file = new File(Paths.cache, `devocional_${devocional.id}.jpg`);
      await File.downloadFileAsync(devocional.imagem_url, file);
      await MediaLibrary.Asset.create(file.uri);
      Alert.alert('Sucesso!', 'Imagem salva na galeria.');
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível salvar a imagem.');
      console.error(error);
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#5C6BC0" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <PageHeader title="Detalhes do Devocional" />
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        {devocional && devocional.imagem_url && (
          <Image source={{ uri: devocional.imagem_url }} style={styles.imagem} resizeMode="contain" />
        )}
        {devocional && (
          <View style={styles.infoContainer}>
            <Text style={styles.data}>{devocional.data}</Text>
            <Text style={styles.titulo}>{devocional.titulo}</Text>
            {devocional.texto ? (
              <Text style={styles.texto}>{devocional.texto}</Text>
            ) : (
              <Text style={styles.textoSem}>Nenhuma descrição disponível.</Text>
            )}
          </View>
        )}
        {devocional && devocional.imagem_url && (
          <TouchableOpacity style={styles.saveButton} onPress={saveImage}>
            <Text style={styles.saveButtonText}>Salvar imagem na galeria</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F4F6' },
  scrollView: { flexGrow: 1 },
  content: { padding: 16 },
  imagem: { width: '100%', height: 350, borderRadius: 12, marginBottom: 20, resizeMode: 'contain' },
  infoContainer: { paddingBottom: 20 },
  data: { fontSize: 14, color: '#6B7280', marginBottom: 10 },
  titulo: { fontSize: 24, fontWeight: 'bold', color: '#1F2937', marginBottom: 16 },
  texto: { fontSize: 18, color: '#374151', lineHeight: 28 },
  textoSem: { fontSize: 16, color: '#9CA3AF', fontStyle: 'italic' },
  saveButton: { backgroundColor: '#5C6BC0', padding: 16, borderRadius: 10, alignItems: 'center', marginTop: 20 },
  saveButtonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
});
