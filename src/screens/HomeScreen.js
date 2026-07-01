import React, { useState, useEffect, useContext } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, FlatList, ActivityIndicator, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { apiService } from '../services/api';
import { GestoesContext, AuthContext } from '../../App';

export default function HomeScreen({ navigation }) {
  // Usa o Context global em vez de estado local, para que a tela de
  // Perfil (e qualquer outra tela) também enxergue as gestões carregadas.
  const { gestoes, setGestoes } = useContext(GestoesContext);
  const { usuario } = useContext(AuthContext);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const carregarGestoes = async () => {
    if (!usuario) return;
    try {
      const dados = await apiService.listarGestoes(usuario.id);
      setGestoes(dados);
    } catch (err) {
      Alert.alert("Erro", "Não foi possível carregar as gestões do servidor.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      carregarGestoes();
    });
    return unsubscribe;
  }, [navigation, usuario]);

  const handleRefresh = () => {
    setRefreshing(true);
    carregarGestoes();
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity 
      style={styles.gestaoCard}
      onPress={() => navigation.navigate('DetalheGestao', { idGestao: item.id })} 
    >
      <View style={styles.iconCircleSmall}>
        <Ionicons name="layers" size={24} color="#fff" />
      </View>
      <View style={{ flex: 1, marginLeft: 15 }}>
        <Text style={styles.gestaoTitle}>{item.nome}</Text>
        <Text style={styles.gestaoValor}>Saldo: R$ {item.valor}</Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color="#ccc" />
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Bolso Seguro</Text>
        <Text style={styles.subtitle}>Visão Geral</Text>
      </View>

      <View style={styles.content}>
        {loading ? (
          <ActivityIndicator size="large" color="#131921" style={{ flex: 1 }} />
        ) : gestoes.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="wallet-outline" size={80} color="#eee" />
            <Text style={styles.emptyText}>Nenhuma gestão encontrada. Toque no + para criar!</Text>
          </View>
        ) : (
          <FlatList
            data={gestoes}
            renderItem={renderItem}
            keyExtractor={(item) => item.id.toString()} 
            contentContainerStyle={{ paddingBottom: 100 }}
            refreshing={refreshing}
            onRefresh={handleRefresh}
          />
        )}
      </View>

      <TouchableOpacity 
        style={styles.fab}
        onPress={() => navigation.navigate('Gestao', { idGestao: undefined })}
      >
        <Ionicons name="add" size={30} color="#fff" />
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa' },
  header: { paddingHorizontal: 25, paddingTop: 50, marginBottom: 20 },
  title: { fontSize: 28, fontWeight: 'bold', color: '#131921' },
  subtitle: { fontSize: 16, color: '#6c757d' },
  content: { flex: 1, paddingHorizontal: 20 },
  emptyState: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyText: { color: '#adb5bd', marginTop: 10, textAlign: 'center' },
  gestaoCard: { flexDirection: 'row', backgroundColor: '#fff', padding: 18, borderRadius: 18, marginBottom: 12, alignItems: 'center', elevation: 2 },
  iconCircleSmall: { width: 45, height: 45, borderRadius: 10, backgroundColor: '#131921', justifyContent: 'center', alignItems: 'center' },
  gestaoTitle: { fontWeight: 'bold', fontSize: 17 },
  gestaoValor: { color: '#2a9d8f', fontWeight: '600' },
  fab: { position: 'absolute', right: 25, bottom: 20, width: 60, height: 60, borderRadius: 30, backgroundColor: '#131921', justifyContent: 'center', alignItems: 'center', elevation: 5 }
});