import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, Baby, Flame, Heart, Plane, Users } from 'lucide-react-native';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const GRUPOS = {
  homens: {
    nome: 'Homens',
    sigla: 'Grupo Missionário de Homens (GMH)',
    icon: Users,
    cor: '#3B82F6',
    descricao: 'É o departamento da Igreja do Evangelho Quadrangular (IEQ) voltado para reunir, discipular e treinar homens para o serviço cristão e a vida em família.',
    culto: 'Culto toda última quarta-feira do mês, às 19h30.',
  },
  criancas: {
    nome: 'Crianças',
    sigla: 'Grupo Missionário de Crianças (GMC)',
    icon: Baby,
    cor: '#F59E0B',
    descricao: 'Funciona como um órgão de administração direta da igreja local, voltado para o ensino bíblico, o discipulado e a formação missionária infantil.',
    culto: 'Culto todas as quintas-feiras, às 19h30.',
  },
  jovens: {
    nome: 'Jovens',
    sigla: 'Grupo Missionário de Jovens (GMJ) e Geração Forte',
    icon: Flame,
    cor: '#EF4444',
    descricao: 'O Grupo Missionário de Jovens (GMJ) atua junto ao movimento nacional Geração Forte.',
    culto: 'Culto todos os sábados, às 20h.',
  },
  mulheres: {
    nome: 'Mulheres',
    sigla: 'Grupo Missionário de Mulheres (GMM)',
    icon: Heart,
    cor: '#EC4899',
    descricao: 'É o departamento missionário de mulheres da Igreja do Evangelho Quadrangular.',
    culto: 'Culto todas as 3ª quartas-feiras do mês, às 19h30.',
  },
  casais: {
    nome: 'Casais',
    sigla: 'Ministério de Casais',
    icon: Users,
    cor: '#10B981',
    descricao: 'Ministério dedicado ao fortalecimento dos casais através da Palavra de Deus, comunhão e aconselhamento bíblico, visando o bem-estar da família.',
  },
  missoes: {
    nome: 'Missões',
    sigla: 'Secretaria Geral de Missões (SGM)',
    icon: Plane,
    cor: '#8B5CF6',
    descricao: 'Funciona por meio de grupos e projetos que envolvem todas as faixas etárias e ministérios da igreja local.',
    culto: 'Culto no 3º domingo de cada mês, às 9h e às 18h30.',
  },
} as const;

type GrupoSlug = keyof typeof GRUPOS;

export default function GrupoScreen() {
  const router = useRouter();
  const { grupo } = useLocalSearchParams<{ grupo?: string }>();
  const dados = grupo && grupo in GRUPOS ? GRUPOS[grupo as GrupoSlug] : undefined;

  if (!dados) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorTitle}>Grupo não encontrado</Text>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backButtonText}>Voltar</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const Icon = dados.icon;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={[styles.hero, { backgroundColor: dados.cor }]}>
        <TouchableOpacity
          style={styles.backIconButton}
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Voltar para a Home"
        >
          <ArrowLeft color="#fff" size={24} />
        </TouchableOpacity>
        <View style={styles.iconCircle}>
          <Icon color={dados.cor} size={40} />
        </View>
        <Text style={styles.heroTitle}>{dados.nome}</Text>
      </View>

      <View style={styles.detailsCard}>
        <Text style={styles.sigla}>{dados.sigla}</Text>
        <Text style={styles.sectionTitle}>Sobre o grupo</Text>
        <Text style={styles.description}>{dados.descricao}</Text>

        {'culto' in dados && (
          <View style={styles.scheduleBox}>
            <Text style={styles.scheduleLabel}>Horário do culto</Text>
            <Text style={styles.schedule}>{(dados as { culto: string }).culto}</Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  content: {
    paddingBottom: 40,
  },
  hero: {
    alignItems: 'center',
    minHeight: 280,
    paddingBottom: 32,
    paddingHorizontal: 20,
    paddingTop: 56,
  },
  backIconButton: {
    alignSelf: 'flex-start',
    padding: 8,
  },
  iconCircle: {
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 50,
    height: 92,
    justifyContent: 'center',
    marginTop: 20,
    width: 92,
  },
  heroTitle: {
    color: '#fff',
    fontSize: 30,
    fontWeight: '700',
    marginTop: 18,
  },
  detailsCard: {
    backgroundColor: '#fff',
    borderRadius: 18,
    margin: 16,
    padding: 20,
  },
  sigla: {
    color: '#5C6BC0',
    fontSize: 18,
    fontWeight: '700',
    lineHeight: 25,
    marginBottom: 24,
  },
  sectionTitle: {
    color: '#1F2937',
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 10,
  },
  description: {
    color: '#4B5563',
    fontSize: 16,
    lineHeight: 25,
  },
  scheduleBox: {
    backgroundColor: '#EEF2FF',
    borderRadius: 12,
    marginTop: 24,
    padding: 16,
  },
  scheduleLabel: {
    color: '#4F46E5',
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 6,
  },
  schedule: {
    color: '#312E81',
    fontSize: 16,
    lineHeight: 24,
  },
  errorTitle: {
    color: '#1F2937',
    fontSize: 22,
    fontWeight: '700',
    margin: 24,
  },
  backButton: {
    alignItems: 'center',
    backgroundColor: '#5C6BC0',
    borderRadius: 10,
    marginHorizontal: 24,
    padding: 14,
  },
  backButtonText: {
    color: '#fff',
    fontWeight: '700',
  },
});
