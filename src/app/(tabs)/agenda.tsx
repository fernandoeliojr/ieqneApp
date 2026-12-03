import {
  Text,
  View,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Dimensions,
  TextInput,
} from 'react-native';
import { Heart, Calendar, Clock, Search } from 'lucide-react-native';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { ScrollViewInstance } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useEvents } from '../../context/EventsContext';
import { useAuth } from '../../context/AuthContext';
import { filterEvents } from '../../utils/eventSearch';

const { width } = Dimensions.get('window');
const CAROUSEL_WIDTH = width - 40;

function formatDate(date: string) {
  const [year, month, day] = date.split('-');
  return `${day}/${month}/${year}`;
}

export default function AgendaScreen() {
  const { events, favoriteEventIds, toggleFavorite } = useEvents();
  const { isAuthenticated } = useAuth();
  const { eventId } = useLocalSearchParams<{ eventId?: string }>();
  const [searchQuery, setSearchQuery] = useState('');
  const carouselRef = useRef<ScrollViewInstance>(null);

  // Filtrar eventos a partir de hoje em diante
  const getEventosAPartirDeHoje = () => {
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);

    return events.filter(evento => {
      const dataEvento = new Date(evento.date);
      return dataEvento >= hoje;
    });
  };

  const eventosAtualizados = getEventosAPartirDeHoje();
  const eventosFiltrados = useMemo(
    () => filterEvents(eventosAtualizados, searchQuery),
    [eventosAtualizados, searchQuery]
  );

  useEffect(() => {
    if (!eventId) return;

    const selectedIndex = eventosFiltrados.findIndex(event => event.id === eventId);
    if (selectedIndex < 0) return;

    const timer = setTimeout(() => {
      carouselRef.current?.scrollTo({
        x: selectedIndex * width,
        animated: false,
      });
    }, 0);

    return () => clearTimeout(timer);
  }, [eventId, eventosFiltrados]);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <View style={styles.header}>
        <Text style={styles.titulo}>Agenda</Text>
        <Text style={styles.subtitulo}>Acompanhe os próximos compromissos da igreja</Text>
      </View>

      <View style={styles.searchContainer}>
        <Search size={20} color="#6B7280" />
        <TextInput
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Buscar por evento..."
          placeholderTextColor="#9CA3AF"
          style={styles.searchInput}
          accessibilityLabel="Buscar por evento"
          returnKeyType="search"
        />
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
          {eventosFiltrados.map(event => (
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
          {eventosFiltrados.map(event => (
            <View key={event.id} style={styles.paginationDot} />
          ))}
        </View>
      </View>

      <View style={styles.eventosLista}>
        {eventosFiltrados.length === 0 ? (
          <Text style={styles.emptyText}>Nenhum evento encontrado</Text>
        ) : eventosFiltrados.map(event => {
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
              {isAuthenticated && (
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
              )}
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
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginTop: 16,
    paddingHorizontal: 14,
    minHeight: 48,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  searchInput: {
    flex: 1,
    marginLeft: 10,
    color: '#1F2937',
    fontSize: 16,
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
  eventosLista: {
    paddingHorizontal: 20,
  },
  emptyText: {
    paddingVertical: 24,
    color: '#6B7280',
    fontSize: 16,
    textAlign: 'center',
  },
  eventoCard: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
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
