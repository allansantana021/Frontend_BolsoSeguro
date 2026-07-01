import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, SafeAreaView, Alert, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { apiService } from '../services/api';

export default function CadastroScreen({ navigation }) {
  const [nome, setNome] = useState('');
  const [cpf, setCpf] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [carregando, setCarregando] = useState(false);

  const criarConta = async () => {
    if (nome.trim() === '' || cpf.trim() === '' || email.trim() === '' || senha.trim() === '') {
      Alert.alert("Erro", "Preencha todos os campos para criar a sua conta.");
      return;
    }

    setCarregando(true);
    try {
      // Cria o usuário de verdade no banco (POST /api/usuario/criar).
      await apiService.cadastrar(nome.trim(), cpf.trim(), email.trim(), senha);
      Alert.alert(
        "Conta criada!",
        "Sua conta foi cadastrada com sucesso. Agora faça login para entrar.",
        [{ text: "OK", onPress: () => navigation.navigate('Login') }]
      );
    } catch (err) {
      Alert.alert("Erro ao cadastrar", err.message || "Não foi possível criar a conta.");
    } finally {
      setCarregando(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={28} color="#fff" />
        </TouchableOpacity>

        <View style={styles.headerArea}>
          <Text style={styles.logoText}>Criar Conta</Text>
          <Text style={styles.subtitleText}>Cadastre-se para começar a poupar</Text>
        </View>

        <View style={styles.formArea}>
          <View style={styles.inputContainer}>
            <Ionicons name="person-outline" size={20} color="#6c757d" style={styles.inputIcon} />
            <TextInput 
              style={styles.input} 
              placeholder="Nome Completo" 
              placeholderTextColor="#6c757d"
              value={nome}
              onChangeText={setNome}
              editable={!carregando}
            />
          </View>

          <View style={styles.inputContainer}>
            <Ionicons name="card-outline" size={20} color="#6c757d" style={styles.inputIcon} />
            <TextInput 
              style={styles.input} 
              placeholder="CPF" 
              placeholderTextColor="#6c757d"
              value={cpf}
              onChangeText={setCpf}
              keyboardType="numeric"
              editable={!carregando}
            />
          </View>

          <View style={styles.inputContainer}>
            <Ionicons name="mail-outline" size={20} color="#6c757d" style={styles.inputIcon} />
            <TextInput 
              style={styles.input} 
              placeholder="E-mail" 
              placeholderTextColor="#6c757d"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              editable={!carregando}
            />
          </View>

          <View style={styles.inputContainer}>
            <Ionicons name="lock-closed-outline" size={20} color="#6c757d" style={styles.inputIcon} />
            <TextInput 
              style={styles.input} 
              placeholder="Senha" 
              placeholderTextColor="#6c757d"
              secureTextEntry
              value={senha}
              onChangeText={setSenha}
              editable={!carregando}
            />
          </View>

          <TouchableOpacity style={styles.btnSalvar} onPress={criarConta} disabled={carregando}>
            {carregando ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.btnSalvarText}>Cadastrar</Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#131921' },
  content: { flex: 1, justifyContent: 'center', paddingHorizontal: 30 },
  backButton: { position: 'absolute', top: 50, left: 25 },
  headerArea: { alignItems: 'center', marginBottom: 35 },
  logoText: { color: '#fff', fontSize: 32, fontWeight: 'bold' },
  subtitleText: { color: '#9ca3af', fontSize: 15, marginTop: 5, textAlign: 'center' },
  formArea: { backgroundColor: '#fff', padding: 25, borderRadius: 25, elevation: 5 },
  inputContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f8f9fa', borderRadius: 15, marginBottom: 15, paddingHorizontal: 15, height: 55 },
  inputIcon: { marginRight: 10 },
  input: { flex: 1, color: '#131921', fontSize: 16 },
  btnSalvar: { backgroundColor: '#131921', height: 55, borderRadius: 15, justifyContent: 'center', alignItems: 'center', marginTop: 10 },
  btnSalvarText: { color: '#fff', fontSize: 18, fontWeight: 'bold' }
});
