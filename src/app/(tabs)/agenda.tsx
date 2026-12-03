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
import * as Linking from 'expo-linking';
import { Heart, Calendar, Clock, Search, X, Share2, ThumbsUp } from 'lucide-react-native';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { ScrollViewInstance } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useEvents } from '../../context/EventsContext';
import { useAuth } from '../../context/AuthContext';
import { filterEvents } from '../../utils/eventSearch';
import { getMonthCalendar, getDaysWithEvents } from '../../utils/calendarUtils';
import { createWhatsAppUrl } from '../../utils/eventShare';

const { width } = Dimensions.get('window');
const CAROUSEL_WIDTH = width - 40;

function formatDate(date: string) {
  const [year, month, day] = date.split('-');
  return `${day}/${month}/${year}`;
}

function shareEventOnWhatsApp(event: { title: string; date: string; time: string; location: string }) {
  Linking.openURL(createWhatsAppUrl(event)).catch(() => {
    console.warn('Não foi possível abrir o WhatsApp');
  });
}

export default function AgendaScreen() {
  const {
    events,
    favoriteEventIds,
    attendanceSummaries,
    toggleFavorite,
    toggleAttendance,
  } = useEvents();
  const { isAuthenticated } = useAuth();
  const { eventId } = useLocalSearchParams<{ eventId?: string }>();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const carouselRef = useRef<ScrollViewInstance>(null);

  // Get current month for calendar display
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;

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
  const calendarWeeks = useMemo(
    () => getMonthCalendar(currentYear, currentMonth),
    [currentYear, currentMonth]
  );
  const daysWithEvents = useMemo(
    () => getDaysWithEvents(eventosAtualizados, currentYear, currentMonth),
    [eventosAtualizados, currentYear, currentMonth]
  );

  const eventosFiltrados = useMemo(() => {
    let result = filterEvents(eventosAtualizados, searchQuery);

    // If a calendar day is selected, filter to only that day's events
    if (selectedDay !== null) {
      const selectedDate = `${currentYear}-${String(currentMonth).padStart(2, '0')}-${String(selectedDay).padStart(2, '0')}`;
      result = result.filter(event => event.date === selectedDate);
    }

    return result;
  }, [eventosAtualizados, searchQuery, selectedDay, currentYear, currentMonth]);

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

      <View style={styles.calendarSection}>
        <View style={styles.calendarHeader}>
          <Text style={styles.calendarMonth}>
            {new Date(currentYear, currentMonth - 1, 1).toLocaleDateString('pt-BR', {
              month: 'long',
              year: 'numeric',
            })}
          </Text>
          {selectedDay !== null && (
            <TouchableOpacity
              onPress={() => setSelectedDay(null)}
              accessibilityRole="button"
              accessibilityLabel="Limpar filtro de dia"
            >
              <X size={20} color="#6B7280" />
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.calendarGrid}>
          {['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sab'].map((day, idx) => (
            <Text key={`day-${idx}`} style={styles.calendarDayLabel}>
              {day}
            </Text>
          ))}

          {calendarWeeks.map((week, weekIdx) =>
            week.map((day, dayIdx) => {
              const hasEvents = day > 0 && daysWithEvents.has(day);
              const isSelected = day === selectedDay;

              return (
                <TouchableOpacity
                  key={`day-${weekIdx}-${dayIdx}`}
                  style={[
                    styles.calendarDay,
                    day === 0 && styles.calendarDayEmpty,
                    isSelected && styles.calendarDaySelected,
                  ]}
                  onPress={() => (day > 0 ? setSelectedDay(isSelected ? null : day) : null)}
                  accessibilityRole="button"
                  accessibilityLabel={
                    day > 0
                      ? `${day} de ${new Date(currentYear, currentMonth - 1, 1).toLocaleDateString('pt-BR', {
                          month: 'long',
                        })}${hasEvents ? ', com eventos' : ''}`
                      : undefined
                  }
                  disabled={day === 0}
                >
                  <Text style={[styles.calendarDayText, isSelected && styles.calendarDayTextSelected]}>
                    {day > 0 ? day : ''}
                  </Text>
                  {hasEvents && day > 0 && <View style={[styles.eventDot, isSelected && styles.eventDotSelected]} />}
                </TouchableOpacity>
              );
            })
          )}
        </View>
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
          const attendance = attendanceSummaries[event.id] ?? {
            count: 0,
            userAttending: false,
          };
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
                {isAuthenticated && (
                  <TouchableOpacity
                    style={styles.attendanceButton}
                    onPress={() => void toggleAttendance(event.id)}
                    accessibilityRole="button"
                    accessibilityLabel={`${attendance.userAttending ? 'Não vou mais' : 'Vou ir'}: ${event.title}. ${attendance.count} ${attendance.count === 1 ? 'pessoa' : 'pessoas'} confirmadas`}
                  >
                    <ThumbsUp
                      size={16}
                      color={attendance.userAttending ? '#FFFFFF' : '#5C6BC0'}
                      fill={attendance.userAttending ? '#5C6BC0' : 'transparent'}
                    />
                    <Text style={[styles.attendanceText, attendance.userAttending && styles.attendanceTextActive]}>
                      {attendance.userAttending ? 'Vou ir' : 'Vou ir'} · {attendance.count}
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
              <View style={styles.eventoActions}>
                <TouchableOpacity
                  onPress={() => shareEventOnWhatsApp(event)}
                  accessibilityRole="button"
                  accessibilityLabel={`Compartilhar ${event.title} no WhatsApp`}
                >
                  <Share2 size={24} color="#25D366" />
                </TouchableOpacity>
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
  calendarSection: {
    marginHorizontal: 20,
    marginTop: 16,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  calendarHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  calendarMonth: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    textTransform: 'capitalize',
  },
  calendarGrid: {
    display: 'flex',
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  calendarDayLabel: {
    width: '14.28%',
    textAlign: 'center',
    fontSize: 11,
    fontWeight: '600',
    color: '#6B7280',
    paddingVertical: 4,
  },
  calendarDay: {
    width: '14.28%',
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 6,
    marginBottom: 2,
    position: 'relative',
  },
  calendarDayEmpty: {
    backgroundColor: 'transparent',
  },
  calendarDaySelected: {
    backgroundColor: '#5C6BC0',
  },
  calendarDayText: {
    fontSize: 14,
    color: '#1F2937',
    fontWeight: '500',
  },
  calendarDayTextSelected: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  eventDot: {
    position: 'absolute',
    bottom: 4,
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#EF4444',
  },
  eventDotSelected: {
    backgroundColor: '#FFFFFF',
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
  eventoActions: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  attendanceButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    marginTop: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#5C6BC0',
  },
  attendanceText: {
    marginLeft: 6,
    color: '#5C6BC0',
    fontSize: 13,
    fontWeight: '600',
  },
  attendanceTextActive: {
    color: '#FFFFFF',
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
