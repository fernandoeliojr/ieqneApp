import {
  Text,
  View,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Dimensions,
  Modal,
} from 'react-native';
import { Heart, Calendar, Clock, Images, X } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import type { ScrollViewInstance } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useEvents } from '../../context/EventsContext';

const { width } = Dimensions.get('window');
const CAROUSEL_WIDTH = width - 40;

function formatDate(date: string) {
  const [year, month, day] = date.split('-');
  return `${day}/${month}/${year}`;
}

function formatAlbumDate(date: string) {
  return new Intl.DateTimeFormat('pt-BR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(`${date}T12:00:00`));
}

export default function AgendaScreen() {
  const { events, albums, favoriteEventIds, toggleFavorite } = useEvents();
  const { eventId } = useLocalSearchParams<{ eventId?: string }>();
  const carouselRef = useRef<ScrollViewInstance>(null);
  const [selectedAlbumId, setSelectedAlbumId] = useState<string | null>(null);
  const selectedAlbum = albums.find(album => album.id === selectedAlbumId);

  useEffect(() => {
    if (!eventId) return;

    const selectedIndex = events.findIndex(event => event.id === eventId);
    if (selectedIndex < 0) return;

    const timer = setTimeout(() => {
      carouselRef.current?.scrollTo({
        x: selectedIndex * width,
        animated: false,
      });
    }, 0);

    return () => clearTimeout(timer);
  }, [eventId, events]);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <View style={styles.header}>
        <Text style={styles.titulo}>Eventos</Text>
        <Text style={styles.subtitulo}>Agenda da igreja e memórias dos nossos encontros</Text>
      </View>

      <View style={styles.carouselWrapper}>
        <ScrollView
          ref={carouselRef}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          decelerationRate="fast"
          snapToInterval={width}
          style={styles.carousel}
          accessibilityLabel="Carrossel de eventos da semana"
        >
          {events.map(event => (
            <View key={event.id} style={styles.carouselPage}>
              <Image
                source={{ uri: event.imageUri }}
                style={styles.bannerImagem}
                accessibilityLabel={`Banner de ${event.title}`}
              />
              <View style={styles.bannerCaption}>
                <Text style={styles.bannerTitle} numberOfLines={1}>{event.title}</Text>
                <Text style={styles.bannerDate}>{formatDate(event.date)} · {event.time}</Text>
              </View>
            </View>
          ))}
        </ScrollView>

        <View style={styles.pagination} accessibilityLabel="Posições do carrossel">
          {events.map(event => (
            <View key={event.id} style={styles.paginationDot} />
          ))}
        </View>
      </View>

      <View style={styles.albumSection}>
        <View style={styles.albumHeading}>
          <View>
            <Text style={styles.albumEyebrow}>Memórias</Text>
            <Text style={styles.albumTitle}>Álbuns de eventos</Text>
          </View>
          <Images size={24} color="#5C6BC0" />
        </View>
        <Text style={styles.albumIntro}>Reviva momentos especiais da nossa comunidade.</Text>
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
              <View style={styles.albumCardInfo}>
                <Text style={styles.albumCardTitle} numberOfLines={2}>{album.title}</Text>
                <Text style={styles.albumCardDate}>{formatAlbumDate(album.date)}</Text>
                <Text style={styles.albumPhotoCount}>{album.photos.length} fotos</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </View>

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
                <Text style={styles.modalDate}>{selectedAlbum && formatAlbumDate(selectedAlbum.date)}</Text>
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
                <Image key={`${photoUri}-${index}`} source={{ uri: photoUri }} style={styles.albumPhoto} />
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      <View style={styles.eventosLista}>
        {events.map(event => {
          const isFavorite = favoriteEventIds.includes(event.id);
          const isSelected = event.id === eventId;

          return (
            <View key={event.id} style={[styles.eventoCard, isSelected && styles.eventoCardSelected]}>
              <View style={styles.eventoInfo}>
                <Text style={styles.eventoTitulo}>{event.title}</Text>
                <View style={styles.eventoDetalhes}>
                  <Calendar size={16} color="#666" />
                  <Text style={styles.eventoTexto}>{formatDate(event.date)}</Text>
                  <Clock size={16} color="#666" style={styles.clockIcon} />
                  <Text style={styles.eventoTexto}>{event.time}</Text>
                </View>
                <Text style={styles.eventoLocal}>{event.location}</Text>
              </View>
              <TouchableOpacity
                onPress={() => toggleFavorite(event.id)}
                accessibilityRole="button"
                accessibilityLabel={isFavorite ? `Remover lembrete de ${event.title}` : `Adicionar lembrete de ${event.title}`}
              >
                <Heart
                  size={24}
                  color={isFavorite ? '#EF4444' : '#999'}
                  fill={isFavorite ? '#EF4444' : 'transparent'}
                />
              </TouchableOpacity>
            </View>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  contentContainer: {
    paddingBottom: 100,
  },
  header: {
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 20,
    backgroundColor: '#5C6BC0',
  },
  titulo: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
  },
  subtitulo: {
    fontSize: 16,
    color: '#E0E7FF',
    marginTop: 5,
  },
  carouselWrapper: {
    marginVertical: 20,
  },
  carousel: {
    width,
  },
  carouselPage: {
    width,
    paddingHorizontal: 20,
  },
  bannerImagem: {
    width: CAROUSEL_WIDTH,
    height: 170,
    borderRadius: 15,
  },
  bannerCaption: {
    width: CAROUSEL_WIDTH,
    marginTop: 8,
  },
  bannerTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
  },
  bannerDate: {
    fontSize: 13,
    color: '#666',
    marginTop: 2,
  },
  pagination: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 10,
    gap: 6,
  },
  paginationDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#9FA8DA',
  },
  albumSection: {
    backgroundColor: '#fff',
    marginBottom: 20,
    padding: 20,
  },
  albumHeading: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  albumEyebrow: {
    color: '#5C6BC0',
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 3,
  },
  albumTitle: {
    color: '#1F2937',
    fontSize: 22,
    fontWeight: '700',
  },
  albumIntro: {
    color: '#6B7280',
    fontSize: 14,
    marginTop: 6,
  },
  albumGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: 16,
  },
  albumCard: {
    backgroundColor: '#F9FAFB',
    borderRadius: 14,
    overflow: 'hidden',
    width: (width - 52) / 2,
  },
  albumCover: {
    height: 120,
    width: '100%',
  },
  albumCardInfo: {
    padding: 10,
  },
  albumCardTitle: {
    color: '#1F2937',
    fontSize: 15,
    fontWeight: '700',
    lineHeight: 20,
  },
  albumCardDate: {
    color: '#6B7280',
    fontSize: 12,
    marginTop: 5,
  },
  albumPhotoCount: {
    color: '#5C6BC0',
    fontSize: 12,
    fontWeight: '700',
    marginTop: 5,
  },
  modalOverlay: {
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
    flex: 1,
    justifyContent: 'flex-end',
  },
  albumModal: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '86%',
    padding: 20,
  },
  modalHeader: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  modalHeaderText: {
    flex: 1,
    paddingRight: 12,
  },
  modalTitle: {
    color: '#1F2937',
    fontSize: 20,
    fontWeight: '700',
  },
  modalDate: {
    color: '#6B7280',
    fontSize: 13,
    marginTop: 4,
  },
  photoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  albumPhoto: {
    borderRadius: 12,
    height: 150,
    width: (width - 50) / 2,
  },
  eventosLista: {
    paddingHorizontal: 20,
  },
  eventoCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 15,
    marginBottom: 15,
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 3,
  },
  eventoCardSelected: {
    borderWidth: 2,
    borderColor: '#5C6BC0',
  },
  eventoInfo: {
    flex: 1,
  },
  eventoTitulo: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 8,
  },
  eventoDetalhes: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  eventoTexto: {
    fontSize: 14,
    color: '#666',
    marginLeft: 5,
  },
  clockIcon: {
    marginLeft: 10,
  },
  eventoLocal: {
    fontSize: 13,
    color: '#666',
    marginTop: 6,
  },
});
