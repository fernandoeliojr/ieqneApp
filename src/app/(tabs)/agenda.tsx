import {
  Text,
  View,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { Heart, Calendar, Clock } from 'lucide-react-native';
import { useEffect, useRef } from 'react';
import type { ScrollViewInstance } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useEvents } from '../../context/EventsContext';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../ThemeContext';

const { width } = Dimensions.get('window');
const CAROUSEL_WIDTH = width - 40;

function formatDate(date: string) {
  const [year, month, day] = date.split('-');
  return `${day}/${month}/${year}`;
}

const themeColors = {
  light: {
    background: '#F3F4F6',
    surface: '#ffffff',
    textPrimary: '#1F2937',
    textSecondary: '#666',
    headerBg: '#5C6BC0',
    headerText: '#fff',
    headerSubtitle: '#E0E7FF',
    paginationDot: '#9FA8DA',
    cardBorder: '#5C6BC0',
  },
  dark: {
    background: '#0f172a',
    surface: '#1e293b',
    textPrimary: '#f1f5f9',
    textSecondary: '#94a3b8',
    headerBg: '#3730a3',
    headerText: '#fff',
    headerSubtitle: '#c7d2fe',
    paginationDot: '#475569',
    cardBorder: '#5C6BC0',
  },
} as const;

function getStyles(isDark: boolean) {
  const c = themeColors[isDark ? 'dark' : 'light'];
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: c.background,
    },
    contentContainer: {
      paddingBottom: 100,
    },
    header: {
      paddingTop: 60,
      paddingHorizontal: 20,
      paddingBottom: 20,
      backgroundColor: c.headerBg,
    },
    titulo: {
      fontSize: 28,
      fontWeight: 'bold',
      color: c.headerText,
    },
    subtitulo: {
      fontSize: 16,
      color: c.headerSubtitle,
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
      color: c.textPrimary,
    },
    bannerDate: {
      fontSize: 13,
      color: c.textSecondary,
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
      backgroundColor: c.paginationDot,
    },
    eventosLista: {
      paddingHorizontal: 20,
    },
    eventoCard: {
      flexDirection: 'row',
      backgroundColor: c.surface,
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
      borderColor: c.cardBorder,
    },
    eventoInfo: {
      flex: 1,
    },
    eventoTitulo: {
      fontSize: 18,
      fontWeight: '600',
      color: c.textPrimary,
      marginBottom: 8,
    },
    eventoDetalhes: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    eventoTexto: {
      fontSize: 14,
      color: c.textSecondary,
      marginLeft: 5,
    },
    clockIcon: {
      marginLeft: 10,
    },
    eventoLocal: {
      fontSize: 13,
      color: c.textSecondary,
      marginTop: 6,
    },
  });
}

export default function AgendaScreen() {
  const { events, favoriteEventIds, toggleFavorite } = useEvents();
  const { isAuthenticated } = useAuth();
  const { mode } = useTheme();
  const isDark = mode === 'dark';
  const styles = getStyles(isDark);
  const { eventId } = useLocalSearchParams<{ eventId?: string }>();
  const carouselRef = useRef<ScrollViewInstance>(null);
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
        <Text style={styles.titulo}>Agenda</Text>
        <Text style={styles.subtitulo}>Acompanhe os próximos compromissos da igreja</Text>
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