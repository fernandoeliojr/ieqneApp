import { useState } from 'react';
import {
  Dimensions,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Images, X, Download } from 'lucide-react-native';
import * as Sharing from 'expo-sharing';
import { useEvents } from '../../context/EventsContext';

const { width } = Dimensions.get('window');

function formatAlbumDate(date: string) {
  return new Intl.DateTimeFormat('pt-BR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(`${date}T12:00:00`));
}

export default function EventosScreen() {
  const { albums } = useEvents();
  const [selectedAlbumId, setSelectedAlbumId] = useState<string | null>(null);
  const selectedAlbum = albums.find(album => album.id === selectedAlbumId);

  async function handleDownloadPhoto(photoUri: string) {
    try {
      if (!(await Sharing.isAvailableAsync())) {
        alert('Compartilhamento não disponível neste dispositivo.');
        return;
      }
      await Sharing.shareAsync(photoUri);
    } catch (err: any) {
      console.warn('Erro ao compartilhar foto', err);
      alert('Não foi possível baixar/compartilhar a foto.');
    }
  }

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>Eventos</Text>
          <Text style={styles.subtitle}>Álbuns de fotos dos nossos encontros</Text>
        </View>

        <View style={styles.introRow}>
          <View style={styles.introText}>
            <Text style={styles.eyebrow}>Memórias</Text>
            <Text style={styles.sectionTitle}>Álbuns de eventos</Text>
            <Text style={styles.description}>Reviva momentos especiais da nossa comunidade.</Text>
          </View>
          <Images size={28} color="#5C6BC0" />
        </View>

        <View style={styles.albumGrid}>
          {albums.map(album => (
            <TouchableOpacity
              key={album.id}
              style={styles.albumCard}
              onPress={() => setSelectedAlbumId(album.id)}
              accessibilityRole="button"
              accessibilityLabel={`Abrir álbum ${album.title}`}
            >
              <Image source={{ uri: album.coverUri }} style={styles.albumCover} />
              <View style={styles.albumInfo}>
                <Text style={styles.albumTitle} numberOfLines={2}>{album.title}</Text>
                <Text style={styles.albumDate}>{formatAlbumDate(album.date)}</Text>
                <Text style={styles.photoCount}>{album.photos.length} fotos</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      <Modal
        visible={Boolean(selectedAlbum)}
        transparent
        animationType="slide"
        onRequestClose={() => setSelectedAlbumId(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.albumModal}>
            <View style={styles.modalHeader}>
              <View style={styles.modalHeaderText}>
                <Text style={styles.modalTitle}>{selectedAlbum?.title}</Text>
                <Text style={styles.modalDate}>
                  {selectedAlbum && formatAlbumDate(selectedAlbum.date)}
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => setSelectedAlbumId(null)}
                accessibilityRole="button"
                accessibilityLabel="Fechar álbum"
              >
                <X size={24} color="#374151" />
              </TouchableOpacity>
            </View>
            <ScrollView contentContainerStyle={styles.photoGrid}>
              {selectedAlbum?.photos.map((photoUri, index) => (
                <View key={`${photoUri}-${index}`} style={styles.photoContainer}>
                  <Image source={{ uri: photoUri }} style={styles.photo} />
                  <TouchableOpacity
                    style={styles.downloadButton}
                    onPress={() => void handleDownloadPhoto(photoUri)}
                    accessibilityRole="button"
                    accessibilityLabel="Baixar ou compartilhar foto"
                  >
                    <Download size={16} color="#FFFFFF" />
                  </TouchableOpacity>
                </View>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F3F4F6' },
  content: { paddingBottom: 110 },
  header: {
    backgroundColor: '#5C6BC0',
    paddingBottom: 22,
    paddingHorizontal: 20,
    paddingTop: 60,
  },
  title: { color: '#fff', fontSize: 28, fontWeight: 'bold' },
  subtitle: { color: '#E0E7FF', fontSize: 16, marginTop: 5 },
  introRow: {
    alignItems: 'flex-start',
    backgroundColor: '#fff',
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 20,
  },
  introText: { flex: 1, paddingRight: 16 },
  eyebrow: { color: '#5C6BC0', fontSize: 13, fontWeight: '700', marginBottom: 3 },
  sectionTitle: { color: '#1F2937', fontSize: 22, fontWeight: '700' },
  description: { color: '#6B7280', fontSize: 14, marginTop: 6 },
  albumGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, padding: 20 },
  albumCard: {
    backgroundColor: '#fff',
    borderRadius: 14,
    overflow: 'hidden',
    width: (width - 52) / 2,
  },
  albumCover: { height: 120, width: '100%' },
  albumInfo: { padding: 10 },
  albumTitle: { color: '#1F2937', fontSize: 15, fontWeight: '700', lineHeight: 20 },
  albumDate: { color: '#6B7280', fontSize: 12, marginTop: 5 },
  photoCount: { color: '#5C6BC0', fontSize: 12, fontWeight: '700', marginTop: 5 },
  modalOverlay: { backgroundColor: 'rgba(15, 23, 42, 0.65)', flex: 1, justifyContent: 'flex-end' },
  albumModal: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '86%',
    padding: 20,
    flex: 1, // Ensure modal takes available space
  },
  modalHeader: { alignItems: 'flex-start', flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 },
  modalHeaderText: { flex: 1, paddingRight: 12 },
  modalTitle: { color: '#1F2937', fontSize: 20, fontWeight: '700' },
  modalDate: { color: '#6B7280', fontSize: 13, marginTop: 4 },
  photoGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, paddingBottom: 40 }, // Added paddingBottom
  photoContainer: {
    position: 'relative',
    width: (width - 50) / 2,
    height: 150,
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 10,
    backgroundColor: '#E5E7EB',
  },
  photo: { width: '100%', height: '100%' },
  downloadButton: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    backgroundColor: 'rgba(92, 107, 192, 0.9)',
    borderRadius: 18,
    padding: 8,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 3,
  },
});
