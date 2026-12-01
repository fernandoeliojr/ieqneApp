import { Text, View, StyleSheet, TouchableOpacity, Modal, Image } from 'react-native';
import { Heart, X } from 'lucide-react-native';
import { useState } from 'react';
import { AuthRequired } from '../../components/AuthRequired';

export default function ContribuaScreen() {
  const [modalVisivel, setModalVisivel] = useState(false);

  return (
    <AuthRequired>
      <View style={styles.container}>
      <View style={styles.header}>
        <Heart size={48} color="#fff" />
        <Text style={styles.titulo}>Contribua</Text>
        <Text style={styles.subtitulo}>Sua oferta faz a diferença</Text>
      </View>

      <View style={styles.conteudo}>
        <Text style={styles.secaoTitulo}>Transferência Bancária</Text>

        <TouchableOpacity
          style={styles.botao}
          onPress={() => setModalVisivel(true)}
        >
          <Text style={styles.botaoTexto}>Veja nossas contas</Text>
        </TouchableOpacity>
      </View>

      <Modal
        visible={modalVisivel}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setModalVisivel(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalConteudo}>
            <TouchableOpacity
              style={styles.modalFechar}
              onPress={() => setModalVisivel(false)}
            >
              <X size={24} color="#666" />
            </TouchableOpacity>

            <Image
              source={{ uri: 'https://via.placeholder.com/300x400/5C6BC0/ffffff?text=CNPJ+%26+PIX' }}
              style={styles.modalImagem}
              resizeMode="contain"
            />

            <View style={styles.modalInfo}>
              <Text style={styles.modalTexto}>CNPJ: 62955505340693</Text>
              <Text style={styles.modalTexto}>Chave PIX: 62955505340693</Text>
            </View>
          </View>
        </View>
      </Modal>
      </View>
    </AuthRequired>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  header: {
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 40,
    backgroundColor: '#5C6BC0',
    alignItems: 'center',
  },
  titulo: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 15,
  },
  subtitulo: {
    fontSize: 16,
    color: '#E0E7FF',
    marginTop: 5,
  },
  conteudo: {
    padding: 20,
    alignItems: 'center',
    marginTop: 40,
  },
  secaoTitulo: {
    fontSize: 24,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 30,
  },
  botao: {
    backgroundColor: '#5C6BC0',
    paddingHorizontal: 40,
    paddingVertical: 15,
    borderRadius: 25,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  botaoTexto: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalConteudo: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
    width: '85%',
    maxHeight: '80%',
  },
  modalFechar: {
    alignSelf: 'flex-end',
    padding: 5,
  },
  modalImagem: {
    width: '100%',
    height: 300,
    marginVertical: 20,
  },
  modalInfo: {
    alignItems: 'center',
    paddingVertical: 10,
  },
  modalTexto: {
    fontSize: 16,
    color: '#374151',
    marginVertical: 5,
    fontWeight: '500',
  },
});
