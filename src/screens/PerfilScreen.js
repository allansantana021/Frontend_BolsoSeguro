import React, { useContext } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { GestoesContext, AuthContext } from '../../App'; // Importa a memória central do app

export default function PerfilScreen() {
  // Puxa a lista de gestões em tempo real
  const { gestoes, setGestoes } = useContext(GestoesContext);
  const { usuario, setUsuario } = useContext(AuthContext);
  const navigation = useNavigation();

  // LÓGICA DAS ESTATÍSTICAS:
  // Total de gestões é simplesmente o tamanho da lista
  const totalGestoes = gestoes.length;
  
  // Gestões ativas: conta quantas gestões possuem saldo maior que R$ 0,00
  const gestoesAtivas = gestoes.filter(g => {
    const saldoNum = parseFloat(g.valor.replace(',', '.'));
    return saldoNum > 0;
  }).length;

  const sair = () => {
    Alert.alert("Sair", "Deseja realmente sair da sua conta?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Sair",
        style: "destructive",
        onPress: () => {
          setUsuario(null);
          setGestoes([]);
          navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
        }
      }
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.tituloPagina}>Perfil</Text>

      {/* Bloco do Usuário */}
      <View style={styles.cardBranco}>
        <View style={styles.avatarArea}>
          <Ionicons name="person-circle" size={65} color="#cbd5e1" />
        </View>
        <View style={styles.usuarioInfo}>
          <Text style={styles.nomeUsuario}>{usuario?.nome || 'Usuário'}</Text>
          <Text style={styles.subtextoUsuario}>{usuario?.email || 'Bolso Seguro'}</Text>
        </View>
      </View>

      {/* Bloco de Estatísticas Dinâmicas */}
      <View style={styles.cardBranco}>
        <Text style={styles.secaoTitulo}>Estatísticas</Text>
        
        <View style={styles.linhaEstatistica}>
          <Text style={styles.labelEstatistica}>Total de gestões</Text>
          <Text style={styles.valorEstatistica}>{totalGestoes}</Text>
        </View>
        
        <View style={styles.linhaEstatistica}>
          <Text style={styles.labelEstatistica}>Gestões ativas</Text>
          {/* Se tiver gestão ativa mostra em verde, senão mostra cinza */}
          <Text style={[styles.valorEstatistica, { color: gestoesAtivas > 0 ? '#2a9d8f' : '#6c757d' }]}>
            {gestoesAtivas}
          </Text>
        </View>
      </View>

      {/* Menu de Opções Adicionais */}
      <View style={styles.cardBranco}>
        <TouchableOpacity style={styles.botaoMenu}>
          <Ionicons name="settings-outline" size={22} color="#6c757d" style={styles.iconMenu} />
          <Text style={styles.textoMenu}>Configurações</Text>
        </TouchableOpacity>
        
        <View style={styles.divisor} />
        
        <TouchableOpacity style={styles.botaoMenu}>
          <Ionicons name="information-circle-outline" size={22} color="#6c757d" style={styles.iconMenu} />
          <Text style={styles.textoMenu}>Sobre o App</Text>
        </TouchableOpacity>

        <View style={styles.divisor} />

        <TouchableOpacity style={styles.botaoMenu} onPress={sair}>
          <Ionicons name="log-out-outline" size={22} color="#e63946" style={styles.iconMenu} />
          <Text style={[styles.textoMenu, { color: '#e63946' }]}>Sair da Conta</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.versaoTexto}>Bolso Seguro v1.0.0</Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa', paddingHorizontal: 20 },
  tituloPagina: { fontSize: 28, fontWeight: 'bold', color: '#131921', marginTop: 40, marginBottom: 25 },
  cardBranco: { backgroundColor: '#fff', borderRadius: 20, padding: 20, marginBottom: 20, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', elevation: 1 },
  avatarArea: { marginRight: 15 },
  usuarioInfo: { justifyContent: 'center' },
  nomeUsuario: { fontSize: 20, fontWeight: 'bold', color: '#131921' },
  subtextoUsuario: { fontSize: 14, color: '#9ca3af', marginTop: 2 },
  secaoTitulo: { width: '100%', fontSize: 18, fontWeight: 'bold', color: '#131921', marginBottom: 15 },
  linhaEstatistica: { width: '100%', flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8 },
  labelEstatistica: { fontSize: 15, color: '#4b5563' },
  valorEstatistica: { fontSize: 16, fontWeight: 'bold', color: '#131921' },
  botaoMenu: { width: '100%', flexDirection: 'row', alignItems: 'center', paddingVertical: 12 },
  iconMenu: { marginRight: 15 },
  textoMenu: { fontSize: 16, color: '#131921', fontWeight: '500' },
  divisor: { width: '100%', height: 1, backgroundColor: '#f1f5f9', my: 5 },
  versaoTexto: { textAlign: 'center', color: '#9ca3af', fontSize: 12, marginTop: 10 }
});