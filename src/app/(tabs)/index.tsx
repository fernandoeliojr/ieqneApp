import { Text, View, StyleSheet, TouchableOpacity, ScrollView, Dimensions } from 'react-native';
import { Users, Baby, Flame, Heart as HeartIcon, Plane, ChevronDown, ChevronUp, Heart, LogIn } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useEvents } from '../../context/EventsContext';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../ThemeContext';

const themeColors = {
  light: {
    background: '#F3F4F6',
    surface: '#ffffff',
    textPrimary: '#1F2937',
    textSecondary: '#666',
    headerBg: '#5C6BC0',
    headerText: '#fff',
    loginBannerBg: '#E8EAF6',
    loginBannerBorder: '#C5CAE9',
    loginBannerTitle: '#303F9F',
    loginBannerSubtitle: '#4B5563',
    emptyText: '#666',
    sectionTitle: '#1F2937',
    cardBg: '#5C6BC0',
    cardText: '#fff',
  },
  dark: {
    background: '#0f172a',
    surface: '#1e293b',
    textPrimary: '#f1f5f9',
    textSecondary: '#94a3b8',
    headerBg: '#3730a3',
    headerText: '#fff',
    loginBannerBg: '#1e293b',
    loginBannerBorder: '#475569',
    loginBannerTitle: '#c7d2fe',
    loginBannerSubtitle: '#94a3b8',
    emptyText: '#94a3b8',
    sectionTitle: '#f1f5f9',
    cardBg: '#5C6BC0',
    cardText: '#fff',
  },
} as const;

export default function HomeScreen() {
  const router = useRouter();
  const [agendaExpanded, setAgendaExpanded] = useState(true);
  const [proximosExpanded, setProximosExpanded] = useState(true);
  const { events, favoriteEventIds } = useEvents();
  const { isAuthenticated } = useAuth();
  const { mode } = useTheme();
  const isDark = mode === 'dark';

  const grupos = [
    { nome: 'Homens', slug: 'homens', icon: Users, cor: '#3B82F6' },
    { nome: 'Crianças', slug: 'criancas', icon: Baby, cor: '#F59E0B' },
    { nome: 'Jovens', slug: 'jovens', icon: Flame, cor: '#EF4444' },
    { nome: 'Mulheres', slug: 'mulheres', icon: HeartIcon, cor: '#EC4899' },
    { nome: 'Missões', slug: 'missoes', icon: Plane, cor: '#8B5CF6' },
  ];

  const favoritos = events.filter(e => favoriteEventIds.includes(e.id));
  const proximos = events;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <View style={styles.header}>
        <Text style={styles.titulo}>IEQ NE - SEDE 43/2</Text>
      </View>

      {/* Convite ao login para visitantes */}
      {!isAuthenticated && (
        <TouchableOpacity
          style={styles.loginBanner}
          onPress={() => router.push('/auth/login')}
        >
          <LogIn size={24} color="#5C6BC0" />
          <View style={styles.loginBannerTexto}>
            <Text style={styles.loginBannerTitulo}>Entre ou crie sua conta</Text>
            <Text style={styles.loginBannerSubtitulo}>
              Acesse seu perfil, pedidos de oração, testemunhos e outras funções
            </Text>
          </View>
        </TouchableOpacity>
      )}

      <View style={styles.gruposContainer}>
        {grupos.map((grupo, index) => {
          const Icon = grupo.icon;
          return (
            <TouchableOpacity
              key={index}
              style={styles.grupoItem}
              onPress={() => router.push(`/grupos/${grupo.slug}`)}
              accessibilityRole="button"
              accessibilityLabel={`Abrir grupo ${grupo.nome}`}
            >
              <View style={[styles.grupoCirculo, { backgroundColor: grupo.cor }]}>
                <Icon color="#fff" size={24} />
              </View>
              <Text style={styles.grupoNome}>{grupo.nome}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {isAuthenticated && (
        <>
          {/* Seção Minha Agenda */}
          <View style={styles.sectionContainer}>
            <TouchableOpacity style={styles.sectionHeader} onPress={() => setAgendaExpanded(!agendaExpanded)}>
              <Text style={styles.sectionTitle}>Minha Agenda</Text>
              {agendaExpanded ? <ChevronUp size={20} color="#333" /> : <ChevronDown size={20} color="#333" />}
            </TouchableOpacity>

            {agendaExpanded && (
              <View style={styles.sectionContent}>
                {favoritos.length === 0 ? (
                  <Text style={styles.emptyText}>Nenhum evento favoritado.</Text>
                ) : (
                  favoritos.map(evento => (
                    <View key={evento.id} style={styles.favoritoCard}>
                      <Heart size={20} color="#EF4444" fill="#EF4444" />
                      <View style={styles.favoritoInfo}>
                        <Text style={styles.favoritoTitulo}>{evento.title}</Text>
                        <Text style={styles.favoritoData}>{evento.date} · {evento.time}</Text>
                      </View>
                    </View>
                  ))
                )}
              </View>
            )}
          </View>

          {/* Seção Próximos Eventos */}
          <View style={styles.sectionContainer}>
            <TouchableOpacity style={styles.sectionHeader} onPress={() => setProximosExpanded(!proximosExpanded)}>
              <Text style={styles.sectionTitle}>Próximos eventos</Text>
              {proximosExpanded ? <ChevronUp size={20} color="#333" /> : <ChevronDown size={20} color="#333" />}
            </TouchableOpacity>

            {proximosExpanded && (
              <View style={styles.gridContainer}>
                {proximos.map(evento => (
                  <TouchableOpacity
                    key={evento.id}
                    style={[styles.eventoCard, { width: CARD_WIDTH }]}
                    onPress={() => router.push(`/(tabs)/agenda?eventId=${evento.id}`)}
                  >
                    <Text style={styles.cardTitulo} numberOfLines={2}>{evento.title}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: themeColors[isDark ? 'dark' : 'light'].background,
  },
  contentContainer: {
    paddingBottom: 120, // Aumentado para dar mais espaço no final
  },
  header: {
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 20,
    backgroundColor: themeColors[isDark ? 'dark' : 'light'].headerBg,
  },
  titulo: {
    fontSize: 24,
    fontWeight: 'bold',
    color: themeColors[isDark ? 'dark' : 'light'].headerText,
    textAlign: 'center',
  },
  loginBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginTop: 18,
    padding: 16,
    backgroundColor: themeColors[isDark ? 'dark' : 'light'].loginBannerBg,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: themeColors[isDark ? 'dark' : 'light'].loginBannerBorder,
  },
  loginBannerTexto: {
    flex: 1,
    marginLeft: 12,
  },
  loginBannerTitulo: {
    color: themeColors[isDark ? 'dark' : 'light'].loginBannerTitle,
    fontSize: 16,
    fontWeight: '700',
  },
  loginBannerSubtitulo: {
    color: themeColors[isDark ? 'dark' : 'light'].loginBannerSubtitle,
    fontSize: 13,
    lineHeight: 19,
    marginTop: 4,
  },
  gruposContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-around',
    padding: 20,
    marginTop: 20,
  },
  grupoItem: {
    alignItems: 'center',
    marginHorizontal: 6,
    marginVertical: 10,
  },
  grupoCirculo: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 5,
    elevation: 8,
  },
  grupoNome: {
    color: themeColors[isDark ? 'dark' : 'light'].textPrimary,
    fontSize: 14,
    fontWeight: '700',
    marginTop: 8,
    textAlign: 'center',
  },
  sectionContainer: { marginBottom: 20, paddingHorizontal: 20 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  sectionTitle: { fontSize: 18, fontWeight: '600', color: themeColors[isDark ? 'dark' : 'light'].sectionTitle },
  sectionContent: { backgroundColor: themeColors[isDark ? 'dark' : 'light'].surface, padding: 15, borderRadius: 10 },
  emptyText: { color: themeColors[isDark ? 'dark' : 'light'].emptyText, fontStyle: 'italic' },
  favoritoCard: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  favoritoInfo: { marginLeft: 10 },
  favoritoTitulo: { fontWeight: '500' },
  favoritoData: { fontSize: 12, color: themeColors[isDark ? 'dark' : 'light'].textSecondary },
  gridContainer: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  eventoCard: { backgroundColor: themeColors[isDark ? 'dark' : 'light'].cardBg, padding: 15, borderRadius: 10, marginBottom: 10, height: 100, justifyContent: 'center' },
  cardTitulo: { color: themeColors[isDark ? 'dark' : 'light'].cardText, fontWeight: 'bold', textAlign: 'center' },
});
