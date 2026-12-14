import { Text, View, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { Users, Baby, Flame, Heart as HeartIcon, Plane, ChevronDown, ChevronUp, Heart, LogIn } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useEvents } from '../../context/EventsContext';
import { useAuth } from '../../context/AuthContext';

export default function HomeScreen() {
  const router = useRouter();
  const [agendaExpanded, setAgendaExpanded] = useState(true);
  const [proximosExpanded, setProximosExpanded] = useState(true);
  const { events, favoriteEventIds } = useEvents();
  const { isAuthenticated } = useAuth();

  // Usar porcentagem para responsividade
  const CARD_WIDTH = '100%';

  const grupos = [
    { nome: 'Homens', slug: 'homens', icon: Users, cor: '#3B82F6' },
    { nome: 'Crianças', slug: 'criancas', icon: Baby, cor: '#F59E0B' },
    { nome: 'Jovens', slug: 'jovens', icon: Flame, cor: '#EF4444' },
    { nome: 'Mulheres', slug: 'mulheres', icon: HeartIcon, cor: '#EC4899' },
    { nome: 'Missões', slug: 'missoes', icon: Plane, cor: '#8B5CF6' },
    { nome: 'Casais', slug: 'casais', icon: Users, cor: '#10B981' },
  ];

  // Filtrar eventos dos próximos 4 dias
  const getEventosProximos4Dias = () => {
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);

    const em4Dias = new Date(hoje);
    em4Dias.setDate(em4Dias.getDate() + 4);

    return events.filter(evento => {
      const dataEvento = new Date(evento.date);
      return dataEvento >= hoje && dataEvento < em4Dias;
    });
  };

  const favoritos = events.filter(e => favoriteEventIds.includes(e.id));
  const proximos = getEventosProximos4Dias();

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <View style={styles.header}>
        <Text style={styles.titulo}>IEQ NE - SEDE 43/2</Text>
      </View>

      {!isAuthenticated && (
        <TouchableOpacity style={styles.loginBanner} onPress={() => router.push('/auth/login')}>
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
              onPress={() => {
                if (!isAuthenticated) {
                  router.push('/auth/login');
                } else {
                  router.push(`/grupos/${grupo.slug}`);
                }
              }}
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
          {favoritos.length > 0 && (
            <View style={styles.sectionContainer}>
              <TouchableOpacity style={styles.sectionHeader} onPress={() => setAgendaExpanded(!agendaExpanded)}>
                <Text style={styles.sectionTitle}>Minha Agenda</Text>
                {agendaExpanded ? <ChevronUp size={20} color="#333" /> : <ChevronDown size={20} color="#333" />}
              </TouchableOpacity>

              {agendaExpanded && (
                <View style={styles.sectionContent}>
                  {favoritos.map(evento => (
                    <View key={evento.id} style={styles.favoritoCard}>
                      <Heart size={20} color="#EF4444" fill="#EF4444" />
                      <View style={styles.favoritoInfo}>
                        <Text style={styles.favoritoTitulo}>{evento.title}</Text>
                        <Text style={styles.favoritoData}>{evento.date} · {evento.time}</Text>
                      </View>
                    </View>
                  ))}
                </View>
              )}
            </View>
          )}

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
  container: { flex: 1, backgroundColor: '#F3F4F6' },
  contentContainer: { paddingBottom: 120 },
  header: { paddingTop: 60, paddingHorizontal: 20, paddingBottom: 20, backgroundColor: '#5C6BC0' },
  titulo: { fontSize: 24, fontWeight: 'bold', color: '#fff', textAlign: 'center' },
  loginBanner: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 20, marginTop: 18, padding: 16, borderRadius: 14, borderWidth: 1, backgroundColor: '#E8EAF6', borderColor: '#C5CAE9' },
  loginBannerTexto: { flex: 1, marginLeft: 12 },
  loginBannerTitulo: { fontSize: 16, fontWeight: '700', color: '#303F9F' },
  loginBannerSubtitulo: { fontSize: 13, lineHeight: 19, marginTop: 4, color: '#4B5563' },
  gruposContainer: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-around', padding: 20, marginTop: 20 },
  grupoItem: { alignItems: 'center', marginHorizontal: 6, marginVertical: 10 },
  grupoCirculo: { width: 60, height: 60, borderRadius: 30, justifyContent: 'center', alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.35, shadowRadius: 5, elevation: 8 },
  grupoNome: { fontSize: 14, fontWeight: '700', marginTop: 8, textAlign: 'center', color: '#1F2937' },
  sectionContainer: { marginBottom: 20, paddingHorizontal: 20 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  sectionTitle: { fontSize: 18, fontWeight: '600', color: '#1F2937' },
  sectionContent: { backgroundColor: '#fff', padding: 15, borderRadius: 10 },
  emptyText: { color: '#666', fontStyle: 'italic' },
  favoritoCard: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  favoritoInfo: { marginLeft: 10 },
  favoritoTitulo: { fontWeight: '500', color: '#1F2937' },
  favoritoData: { fontSize: 12, color: '#666' },
  gridContainer: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  eventoCard: { backgroundColor: '#5C6BC0', padding: 15, borderRadius: 10, marginBottom: 10, height: 100, justifyContent: 'center' },
  cardTitulo: { color: '#fff', fontWeight: 'bold', textAlign: 'center' },
});
