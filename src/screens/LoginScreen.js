import React, { useState, useContext } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, SafeAreaView, Alert, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { apiService } from '../services/api';
import { AuthContext } from '../../App';

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [carregando, setCarregando] = useState(false);
  const { setUsuario } = useContext(AuthContext);

  const fazerLogin = async () => {
    if (email.trim() === '' || senha.trim() === '') {
      Alert.alert("Erro", "Por favor, preencha todos os campos.");
      return;
    }

    setCarregando(true);
    try {
      // Confere de verdade contra o banco de dados (POST /api/usuario/login).
      // Só quem já se cadastrou consegue entrar.
      const usuarioLogado = await apiService.login(email.trim(), senha);
      setUsuario(usuarioLogado);
      navigation.reset({ index: 0, routes: [{ name: 'MainTab' }] });
    } catch (err) {
      Alert.alert("Não foi possível entrar", err.message || "E-mail ou senha inválidos.");
    } finally {
      setCarregando(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.headerArea}>
          <Ionicons name="wallet" size={60} color="#fff" />
          <Text style={styles.logoText}>Bolso Seguro</Text>
          <Text style={styles.subtitleText}>Seu gerenciador financeiro</Text>
        </View>

        <View style={styles.formArea}>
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

          <TouchableOpacity style={styles.btnLogin} onPress={fazerLogin} disabled={carregando}>
            {carregando ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.btnLoginText}>Entrar</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.btnCadastro} 
            onPress={() => navigation.navigate('Cadastro')}
            disabled={carregando}
          >
            <Text style={styles.btnCadastroText}>Não tem uma conta? Cadastre-se</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#131921' },
  content: { flex: 1, justifyContent: 'center', paddingHorizontal: 30 },
  headerArea: { alignItems: 'center', marginBottom: 40 },
  logoText: { color: '#fff', fontSize: 32, fontWeight: 'bold', marginTop: 10 },
  subtitleText: { color: '#9ca3af', fontSize: 16, marginTop: 5 },
  formArea: { backgroundColor: '#fff', padding: 25, borderRadius: 25, elevation: 5 },
  inputContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f8f9fa', borderRadius: 15, marginBottom: 15, paddingHorizontal: 15, height: 55 },
  inputIcon: { marginRight: 10 },
  input: { flex: 1, color: '#131921', fontSize: 16 },
  btnLogin: { backgroundColor: '#131921', height: 55, borderRadius: 15, justifyContent: 'center', alignItems: 'center', marginTop: 10 },
  btnLoginText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  btnCadastro: { marginTop: 20, alignItems: 'center' },
  btnCadastroText: { color: '#6c757d', fontSize: 14, fontWeight: '500' }
});
