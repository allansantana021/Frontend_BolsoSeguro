import React, { useState, useContext } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, SafeAreaView, Alert, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { apiService } from '../services/api';
import { AuthContext } from '../../App';

export default function GestaoScreen({ navigation, route }) {
  const { idGestao } = route.params || {}; 
  const [nome, setNome] = useState('');
  const [valor, setValor] = useState('');
  const [salvando, setSalvando] = useState(false);
  const { usuario } = useContext(AuthContext);

  const salvarFormulario = async () => {
    if (nome.trim() === '' || valor.trim() === '') {
      Alert.alert("Campos vazios", "Por favor, informe a descrição e o valor inicial.");
      return;
    }

    setSalvando(true);
    try {
      // Cria a gestão vinculada ao usuário realmente logado
      await apiService.criarGestao(nome, valor, usuario.id);
      Alert.alert("Sucesso", "Nova gestão adicionada com sucesso!");
      navigation.goBack();
    } catch (err) {
      Alert.alert("Erro", "Não foi possível salvar a gestão no servidor.");
    } finally {
      setSalvando(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.headerArea}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={26} color="#131921" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Nova Gestão</Text>
      </View>

      <View style={styles.content}>
        <View style={styles.inputCard}>
          <Text style={styles.label}>Nome do Objetivo / Categoria</Text>
          <TextInput 
            style={styles.input} 
            placeholder="Ex: Reserva de Emergência, Mercado"
            value={nome}
            onChangeText={setNome}
            disabled={salvando}
          />

          <Text style={styles.label}>Valor Inicial (R$)</Text>
          <TextInput 
            style={styles.input} 
            placeholder="Ex: 500,00"
            keyboardType="numeric"
            value={valor}
            onChangeText={setValor}
            disabled={salvando}
          />

          <TouchableOpacity style={styles.btnSalvar} onPress={salvarFormulario} disabled={salvando}>
            {salvando ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <Ionicons name="checkmark-circle" size={22} color="#fff" style={{ marginRight: 8 }} />
                <Text style={styles.btnSalvarText}>Salvar no Banco</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa' },
  headerArea: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 50, marginBottom: 20 },
  backBtn: { padding: 5 },
  headerTitle: { fontSize: 22, fontWeight: 'bold', marginLeft: 15, color: '#131921' },
  content: { flex: 1, paddingHorizontal: 20 },
  inputCard: { backgroundColor: '#fff', padding: 22, borderRadius: 20, elevation: 3 },
  label: { fontSize: 15, fontWeight: '600', color: '#6c757d', marginBottom: 8, marginTop: 10 },
  input: { backgroundColor: '#f8f9fa', height: 50, borderRadius: 12, paddingHorizontal: 15, fontSize: 16, color: '#131921', borderWidth: 1, borderColor: '#eee', marginBottom: 15 },
  btnSalvar: { backgroundColor: '#131921', height: 55, borderRadius: 12, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 15 },
  btnSalvarText: { color: '#fff', fontSize: 16, fontWeight: 'bold' }
});