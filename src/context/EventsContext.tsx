import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from './AuthContext';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import {
  buildAttendanceSummaries,
  toggleAttendanceState,
  type AttendanceSummaries,
} from '../utils/attendanceUtils';
import { createFavoriteReminderMessage } from '../utils/favoriteReminder';

export type ChurchEvent = {
  id: string;
  title: string;
  date: string;       // ISO local: YYYY-MM-DD
  time: string;       // HH:mm
  description: string;
  imageUri: string;
  location: string;
};

export type ChurchAlbum = {
  id: string;
  title: string;
  date: string;       // ISO local: YYYY-MM-DD
  coverUri: string;
  photos: string[];
};

type EventsContextType = {
  events: ChurchEvent[];
  albums: ChurchAlbum[];
  favoriteEventIds: string[];
  attendanceSummaries: AttendanceSummaries;
  toggleFavorite: (eventId: string) => void;
  toggleAttendance: (eventId: string) => Promise<void>;
  getEvent: (eventId: string) => ChurchEvent | undefined;
};

const EventsContext = createContext<EventsContextType | undefined>(undefined);

// Imagens de exemplo para o carrossel da Agenda.
// As URLs usam imagens públicas do Unsplash com parâmetros de tamanho e recorte.
const IMG_BASE = 'https://images.unsplash.com';

function generateRecurringServices(year: number, month: number): ChurchEvent[] {
  const events: ChurchEvent[] = [];
  const daysInMonth = new Date(year, month, 0).getDate();

  for (let day = 1; day <= daysInMonth; day++) {
    const dateObj = new Date(year, month - 1, day);
    const dayOfWeek = dateObj.getDay(); // 0 = Sun, 3 = Wed, 5 = Fri
    const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

    if (dayOfWeek === 0) {
      // Domingo: EBD 08:00, Culto da Família 09:15 e 18:30
      events.push(
        {
          id: `ebd-${dateStr}`,
          title: 'Escola Bíblica Dominical',
          date: dateStr,
          time: '08:00',
          description: 'Estudo da palavra e comunhão',
          imageUri: `${IMG_BASE}/1490914439169-c6158223d06e?auto=format&fit=crop&w=900&q=80`,
          location: 'Salas de aula',
        },
        {
          id: `culto-familia-manha-${dateStr}`,
          title: 'Culto da Família (Manhã)',
          date: dateStr,
          time: '09:15',
          description: 'Culto de louvor, adoração e palavra',
          imageUri: `${IMG_BASE}/1511671782682-948830132172?auto=format&fit=crop&w=900&q=80`,
          location: 'Templo Principal',
        },
        {
          id: `culto-familia-noite-${dateStr}`,
          title: 'Culto da Família (Noite)',
          date: dateStr,
          time: '18:30',
          description: 'Culto de louvor, adoração e palavra',
          imageUri: `${IMG_BASE}/1508392949669-72f5339d10e8?auto=format&fit=crop&w=900&q=80`,
          location: 'Templo Principal',
        }
      );
    } else if (dayOfWeek === 3) {
      // Quarta-feira: Culto de Oração às 15:00 e às 19:30
      events.push(
        {
          id: `culto-quarta-15-${dateStr}`,
          title: 'Culto de Oração',
          date: dateStr,
          time: '15:00',
          description: 'Culto de edificação e oração',
          imageUri: `${IMG_BASE}/1507722187391-744533033008?auto=format&fit=crop&w=900&q=80`,
          location: 'Templo Principal',
        },
        {
          id: `culto-quarta-1930-${dateStr}`,
          title: 'Culto de Oração',
          date: dateStr,
          time: '19:30',
          description: 'Culto de edificação e oração',
          imageUri: `${IMG_BASE}/1504052434569-70ad5836ab65?auto=format&fit=crop&w=900&q=80`,
          location: 'Templo Principal',
        }
      );
    } else if (dayOfWeek === 5) {
      // Sexta-feira: Culto de Libertação às 19:30
      events.push({
        id: `culto-sexta-${dateStr}`,
        title: 'Culto de Libertação',
        date: dateStr,
        time: '19:30',
        description: 'Culto especial de oração e comunhão',
        imageUri: `${IMG_BASE}/1511512578083-99887754388e?auto=format&fit=crop&w=900&q=80`,
        location: 'Templo Principal',
      });
    }
  }

  return events;
}

const DEMO_ALBUMS: ChurchAlbum[] = [
  {
    id: 'conferencia-familia-2026',
    title: 'Conferência da Família',
    date: '2026-11-15',
    coverUri: `${IMG_BASE}/1492684223066-81342ee5ff30?auto=format&fit=crop&w=900&q=80`,
    photos: [
      `${IMG_BASE}/1492684223066-81342ee5ff30?auto=format&fit=crop&w=900&q=80`,
      `${IMG_BASE}/1511632735406-88062f83141f?auto=format&fit=crop&w=900&q=80`,
      `${IMG_BASE}/1504150558162-7f38a3a9b8e1?auto=format&fit=crop&w=900&q=80`,
    ],
  },
  {
    id: 'culto-missoes-2026',
    title: 'Culto de Missões',
    date: '2026-10-18',
    coverUri: `${IMG_BASE}/1504052434569-70ad5836ab65?auto=format&fit=crop&w=900&q=80`,
    photos: [
      `${IMG_BASE}/1504052434569-70ad5836ab65?auto=format&fit=crop&w=900&q=80`,
      `${IMG_BASE}/1475721027785-f74eccf877e2?auto=format&fit=crop&w=900&q=80`,
      `${IMG_BASE}/1529070538774-1843cb3265df?auto=format&fit=crop&w=900&q=80`,
    ],
  },
  {
    id: 'encontro-jovens-2026',
    title: 'Encontro de Jovens',
    date: '2026-09-12',
    coverUri: `${IMG_BASE}/1529156069898-49953e39b3ac?auto=format&fit=crop&w=900&q=80`,
    photos: [
      `${IMG_BASE}/1529156069898-49953e39b3ac?auto=format&fit=crop&w=900&q=80`,
      `${IMG_BASE}/1517245386807-bb43f82c33c4?auto=format&fit=crop&w=900&q=80`,
      `${IMG_BASE}/1529156069898-49953e39b3ac?auto=format&fit=crop&w=900&q=80`,
    ],
  },
];

const DEMO_EVENTS: ChurchEvent[] = [
  {
    id: 'reuniao-oracao',
    title: 'Culto de Oração',
    date: '2026-12-02', // Quarta
    time: '19:30',
    description: 'Noite de oração',
    imageUri: `${IMG_BASE}/1507722187391-744533033008?auto=format&fit=crop&w=900&q=80`,
    location: 'Templo Principal',
  },
  {
    id: 'reuniao-jovens',
    title: 'Reunião de Jovens',
    date: '2026-12-05', // Sábado
    time: '20:00',
    description: 'Encontro da juventude',
    imageUri: `${IMG_BASE}/1511512578083-99887754388e?auto=format&fit=crop&w=900&q=80`,
    location: 'Salão de eventos',
  },
  {
    id: 'ministerio-infantil',
    title: 'Ministério Infantil',
    date: '2026-12-03', // Quinta
    time: '19:30',
    description: 'Atividades para crianças',
    imageUri: `${IMG_BASE}/1488521193811-30d226d9a9f4?auto=format&fit=crop&w=900&q=80`,
    location: 'Área kids',
  },
  {
    id: 'reuniao-homens',
    title: 'Reunião dos Homens',
    date: '2026-12-23', // 4ª quarta do mês
    time: '19:30',
    description: 'Reunião do GMH',
    imageUri: `${IMG_BASE}/1522075469781-d106191b702e?auto=format&fit=crop&w=900&q=80`,
    location: 'Salão Principal',
  },
  {
    id: 'reuniao-mulheres',
    title: 'Reunião das Mulheres',
    date: '2026-12-16', // 3ª quarta do mês
    time: '19:30',
    description: 'Reunião do GMM',
    imageUri: `${IMG_BASE}/1511632735406-88062f83141f?auto=format&fit=crop&w=900&q=80`,
    location: 'Salão Principal',
  },
];

const DEFAULT_EVENTS: ChurchEvent[] = [
  ...generateRecurringServices(2026, 11),
  ...generateRecurringServices(2026, 12),
  ...generateRecurringServices(2027, 1),
  ...generateRecurringServices(2027, 2),
  ...DEMO_EVENTS,
];

export function EventsProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [favoriteEventIds, setFavoriteEventIds] = useState<string[]>([]);

  // Carregar favoritos do AsyncStorage ao iniciar ou quando o usuário mudar
  useEffect(() => {
    const loadFavorites = async () => {
      try {
        if (!user) {
          setFavoriteEventIds([]);
          return;
        }
        const savedFavorites = await AsyncStorage.getItem(`favoriteEventIds_${user.id}`);
        if (savedFavorites) {
          setFavoriteEventIds(JSON.parse(savedFavorites));
        } else {
          setFavoriteEventIds([]);
        }
      } catch (error) {
        console.error('Erro ao carregar favoritos:', error);
      }
    };
    loadFavorites();
  }, [user]);

  // Salvar favoritos no AsyncStorage sempre que mudar (vinculado ao usuário)
  useEffect(() => {
    const saveFavorites = async () => {
      try {
        if (!user) return;
        await AsyncStorage.setItem(`favoriteEventIds_${user.id}`, JSON.stringify(favoriteEventIds));
      } catch (error) {
        console.error('Erro ao salvar favoritos:', error);
      }
    };
    saveFavorites();
  }, [favoriteEventIds, user]);

  const [attendanceSummaries, setAttendanceSummaries] = useState<AttendanceSummaries>({});
  const [eventsData, setEventsData] = useState<ChurchEvent[]>(DEFAULT_EVENTS);
  const [albumsData, setAlbumsData] = useState<ChurchAlbum[]>(DEMO_ALBUMS);

  const isUUID = (id: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);

  useEffect(() => {
    let cancelled = false;

    async function loadAttendance() {
      if (!user || !isSupabaseConfigured) {
        setAttendanceSummaries({});
        return;
      }

      const { data, error } = await supabase
        .from('attendees')
        .select('event_id, user_id, attending');

      if (cancelled) return;

      if (error) {
        console.warn('Não foi possível carregar as presenças', error.message);
        return;
      }

      setAttendanceSummaries(buildAttendanceSummaries(data ?? [], user.id));
    }

    async function loadBackendData() {
      if (!isSupabaseConfigured) return;

      const [eventsRes, photosRes] = await Promise.all([
        supabase.from('events').select('*').order('date', { ascending: true }),
        supabase.from('event_photos').select('*').order('created_at', { ascending: false }),
      ]);

      if (cancelled) return;

      if (!eventsRes.error && eventsRes.data) {
        const loadedEvents: ChurchEvent[] = eventsRes.data.map((e: any) => ({
          id: e.id,
          title: e.title,
          date: e.date,
          time: e.time || '09:00',
          description: e.description || '',
          imageUri: e.image_url || 'https://images.unsplash.com/photo-1511671782682-948830132172?auto=format&fit=crop&w=900&q=80',
          location: e.location || 'Templo Principal',
        }));
        setEventsData([...DEFAULT_EVENTS, ...loadedEvents]);
      }

      if (!photosRes.error && photosRes.data && photosRes.data.length > 0) {
        const photosByEvent = new Map<string, Array<string>>();
        photosRes.data.forEach((p: any) => {
          if (!photosByEvent.has(p.event_id)) {
            photosByEvent.set(p.event_id, []);
          }
          const list = photosByEvent.get(p.event_id)!;
          if (!list.includes(p.image_url)) {
            list.push(p.image_url);
          }
        });

        const allEvents = eventsRes.data ?? [];
        const dynamicAlbums: ChurchAlbum[] = [];
        photosByEvent.forEach((photos, eventId) => {
          const ev = allEvents.find((e: any) => e.id === eventId) || DEMO_EVENTS.find(e => e.id === eventId);
          dynamicAlbums.push({
            id: eventId,
            title: ev?.title ?? 'Álbum do Evento',
            date: ev?.date ?? new Date().toISOString().slice(0, 10),
            coverUri: photos[0],
            photos: photos,
          });
        });

        if (dynamicAlbums.length > 0) {
          setAlbumsData(dynamicAlbums);
        }
      }
    }

    void loadAttendance();
    void loadBackendData();

    return () => {
      cancelled = true;
    };
  }, [user]);

  // Eventos ordenados por data e hora
  const events = [...eventsData].sort((a, b) => {
    const dateTimeA = `${a.date}T${a.time}`;
    const dateTimeB = `${b.date}T${b.time}`;
    return dateTimeA.localeCompare(dateTimeB);
  });

  const toggleFavorite = (eventId: string) => {
    const event = events.find(item => item.id === eventId);
    const isFavorite = favoriteEventIds.includes(eventId);

    setFavoriteEventIds(prev =>
      prev.includes(eventId)
        ? prev.filter(id => id !== eventId)
        : [...prev, eventId]
    );

    if (!isFavorite && event) {
      Alert.alert('Lembrete ativado', createFavoriteReminderMessage(event.title));
    }
  };

  const toggleAttendance = async (eventId: string) => {
    if (!user || !isSupabaseConfigured) return;

    const previousSummary = attendanceSummaries[eventId] ?? {
      count: 0,
      userAttending: false,
    };
    const nextSummary = toggleAttendanceState(previousSummary);

    setAttendanceSummaries(prev => ({ ...prev, [eventId]: nextSummary }));

    if (isUUID(eventId)) {
      const { error } = await supabase.from('attendees').upsert(
        {
          event_id: eventId,
          user_id: user.id,
          attending: nextSummary.userAttending,
        },
        { onConflict: 'event_id,user_id' }
      );

      if (error) {
        setAttendanceSummaries(prev => ({ ...prev, [eventId]: previousSummary }));
        console.warn('Não foi possível atualizar a presença', error.message);
      }
    }
  };

  const getEvent = (eventId: string) => {
    return events.find(event => event.id === eventId);
  };

  const albums = [...albumsData].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <EventsContext.Provider
      value={{
        events,
        albums,
        favoriteEventIds,
        attendanceSummaries,
        toggleFavorite,
        toggleAttendance,
        getEvent,
      }}
    >
      {children}
    </EventsContext.Provider>
  );
}

export function useEvents() {
  const context = useContext(EventsContext);
  if (!context) {
    throw new Error('useEvents must be used within EventsProvider');
  }
  return context;
}
