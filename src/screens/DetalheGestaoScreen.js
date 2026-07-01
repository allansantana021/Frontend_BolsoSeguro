import React, { useState, useEffect, useContext } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, FlatList, TextInput, Alert, ActivityIndicator, Modal } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { apiService } from '../services/api';
import { AuthContext } from '../../App';

export default function DetalheGestaoScreen({ route, navigation }) {
  const { idGestao } = route.params; // Pega o ID da gestão clicada na Home
  const { usuario } = useContext(AuthContext);
  const [gestao, setGestao] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // Estados para a janela flutuante (Modal) de adicionar gasto
  const [modalVisible, setModalVisible] = useState(false);
  const [nomeGasto, setNomeGasto] = useState('');
  const [valorGasto, setValorGasto] = useState('');
  const [salvandoGasto, setSalvandoGasto] = useState(false);

  // Busca as informações completas da gestão do banco
  const carregarDadosGestao = async () => {
    try {
      const dados = await apiService.buscarDetalheGestao(idGestao, usuario.id);
      setGestao(dados);
    } catch (err) {
      Alert.alert("Erro", "Não foi possível recuperar os detalhes desta gestão.");
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    carregarDadosGestao();
  }, [idGestao]);

  // Função para salvar o novo gasto atrelado a esta gestão
  const handleAdicionarGasto = async () => {
    if (nomeGasto.trim() === '' || valorGasto.trim() === '') {
      Alert.alert("Campos vazios", "Preencha a descrição e o valor do gasto.");
      return;
    }

    setSalvandoGasto(true);
    try {
      await apiService.criarGasto(idGestao, nomeGasto, valorGasto);
      Alert.alert("Sucesso", "Gasto registrado com sucesso!");
      
      // Limpa os campos e fecha o modal
      setNomeGasto('');
      setValorGasto('');
      setModalVisible(false);
      
      // Recarrega os dados na tela para atualizar o saldo e a lista
      setLoading(true);
      carregarDadosGestao();
    } catch (err) {
      Alert.alert("Erro", "Não foi possível registrar o gasto no back-end.");
    } finally {
      setSalvandoGasto(false);
    }
  };

  // Função para deletar a gestão inteira
  const handleDeletarGestao = () => {
    Alert.alert(
      "Excluir Gestão",
      "Tem certeza que deseja apagar esta gestão e todos os seus gastos vinculados?",
      [
        { text: "Cancelar", style: "cancel" },
        { 
          text: "Excluir", 
          style: "destructive", 
          onPress: async () => {
            try {
              await apiService.deletarGestao(idGestao);
              Alert.alert("Sucesso", "Gestão removida.");
              navigation.goBack();
            } catch (err) {
              Alert.alert("Erro", "Não foi possível deletar do banco.");
            }
          }
        }
      ]
    );
  };

  const renderGastoItem = ({ item }) => (
    <View style={styles.gastoCard}>
      <View style={styles.gastoIconCircle}>
        <Ionicons name="arrow-down" size={18} color="#e63946" />
      </View>
      <View style={{ flex: 1, marginLeft: 12 }}>
        <Text style={styles.gastoNome}>{item.nomeAcao}</Text>
        <Text style={styles.gastoData}>{item.data}</Text>
      </View>
      <Text style={styles.gastoValor}>- R$ {item.valorAlterado}</Text>
    </View>
  );

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { justifyContent: 'center' }]}>
        <ActivityIndicator size="large" color="#131921" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Barra de Topo */}
      <View style={styles.headerArea}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.iconBtn}>
          <Ionicons name="arrow-back" size={26} color="#131921" />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>{gestao?.nome}</Text>
        <TouchableOpacity onPress={handleDeletarGestao} style={styles.iconBtn}>
          <Ionicons name="trash-outline" size={24} color="#e63946" />
        </TouchableOpacity>
      </View>

      {/* Cartão de Saldo Atual */}
      <View style={styles.saldoCard}>
        <Text style={styles.saldoLabel}>Saldo Atual Disponível</Text>
        <Text style={styles.saldoValor}>R$ {gestao?.valor}</Text>
        <Text style={styles.valorInicialLabel}>Valor Inicial: R$ {gestao?.valorInicial}</Text>
      </View>

      {/* Lista de Histórico de Gastos */}
      <View style={styles.historicoArea}>
        <Text style={styles.historicoTitle}>Histórico de Saídas</Text>
        
        {gestao?.historico.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="receipt-outline" size={50} color="#ccc" />
            <Text style={styles.emptyText}>Nenhum gasto registrado nesta gestão.</Text>
          </View>
        ) : (
          <FlatList 
            data={gestao.historico}
            renderItem={renderGastoItem}
            keyExtractor={(item) => item.id.toString()}
            contentContainerStyle={{ paddingBottom: 100 }}
          />
        )}
      </View>

      {/* Botão Flutuante inferior para Adicionar Gasto */}
      <TouchableOpacity style={styles.fabGasto} onPress={() => setModalVisible(true)}>
        <Ionicons name="remove" size={24} color="#fff" style={{ marginRight: 5 }} />
        <Text style={styles.fabGastoText}>Registrar Saída</Text>
      </TouchableOpacity>

      {/* Janela Flutuante (Modal) para inserir Gasto */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Adicionar Despesa</Text>

            <Text style={styles.inputLabel}>Descrição do Gasto</Text>
            <TextInput 
              style={styles.input} 
              placeholder="Ex: Almoço, Uber, Conta de Luz" 
              value={nomeGasto}
              onChangeText={setNomeGasto}
              disabled={salvandoGasto}
            />

            <Text style={styles.inputLabel}>Valor (R$)</Text>
            <TextInput 
              style={styles.input} 
              placeholder="Ex: 25,50" 
              keyboardType="numeric"
              value={valorGasto}
              onChangeText={setValorGasto}
              disabled={salvandoGasto}
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity 
                style={[styles.btnModal, { backgroundColor: '#6c757d' }]} 
                onPress={() => setModalVisible(false)}
                disabled={salvandoGasto}
              >
                <Text style={styles.btnModalText}>Cancelar</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={[styles.btnModal, { backgroundColor: '#e63946' }]} 
                onPress={handleAdicionarGasto}
                disabled={salvandoGasto}
              >
                {salvandoGasto ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.btnModalText}>Confirmar</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa' },
  headerArea: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 50, marginBottom: 15 },
  iconBtn: { padding: 5 },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: '#131921', flex: 1, textAlign: 'center', marginHorizontal: 10 },
  saldoCard: { backgroundColor: '#131921', marginHorizontal: 20, padding: 22, borderRadius: 22, elevation: 4 },
  saldoLabel: { color: '#9ca3af', fontSize: 14, fontWeight: '500' },
  saldoValor: { color: '#fff', fontSize: 32, fontWeight: 'bold', marginTop: 5 },
  valorInicialLabel: { color: '#2a9d8f', fontSize: 13, marginTop: 10, fontWeight: '600' },
  historicoArea: { flex: 1, marginTop: 25, paddingHorizontal: 20 },
  historicoTitle: { fontSize: 18, fontWeight: 'bold', color: '#131921', marginBottom: 15 },
  emptyState: { flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: 30 },
  emptyText: { color: '#adb5bd', marginTop: 10, fontSize: 14 },
  gastoCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', padding: 15, borderRadius: 15, marginBottom: 10, elevation: 1 },
  gastoIconCircle: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#ffe3e3', justifyContent: 'center', alignItems: 'center' },
  gastoNome: { fontWeight: '600', fontSize: 16, color: '#131921' },
  gastoData: { fontSize: 12, color: '#9ca3af', marginTop: 2 },
  gastoValor: { color: '#e63946', fontWeight: 'bold', fontSize: 16 },
  fabGasto: { position: 'absolute', bottom: 25, left: '20%', right: '20%', height: 50, borderRadius: 25, backgroundColor: '#e63946', flexDirection: 'row', justifyContent: 'center', alignItems: 'center', elevation: 4 },
  fabGastoText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', paddingHorizontal: 25 },
  modalContent: { backgroundColor: '#fff', borderRadius: 22, padding: 25, elevation: 10 },
  modalTitle: { fontSize: 20, fontWeight: 'bold', color: '#131921', marginBottom: 15, textAlign: 'center' },
  inputLabel: { fontSize: 14, fontWeight: '600', color: '#6c757d', marginBottom: 6, marginTop: 8 },
  input: { backgroundColor: '#f8f9fa', height: 48, borderRadius: 10, paddingHorizontal: 12, fontSize: 15, color: '#131921', borderWidth: 1, borderColor: '#eee', marginBottom: 12 },
  modalButtons: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 15 },
  btnModal: { flex: 0.48, height: 48, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  btnModalText: { color: '#fff', fontSize: 15, fontWeight: 'bold' }
});