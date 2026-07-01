import React, { createContext, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import LoginScreen from './src/screens/LoginScreen';
import CadastroScreen from './src/screens/CadastroScreen';
import HomeScreen from './src/screens/HomeScreen';
import GestaoScreen from './src/screens/GestaoScreen';
import DetalheGestaoScreen from './src/screens/DetalheGestaoScreen';
import PerfilScreen from './src/screens/PerfilScreen';

export const GestoesContext = createContext();

export function GestoesProvider({ children }) {
  const [gestoes, setGestoes] = useState([]);
  return (
    <GestoesContext.Provider value={{ gestoes, setGestoes }}>
      {children}
    </GestoesContext.Provider>
  );
}

// Guarda o usuário autenticado (vindo de verdade do banco, via /api/usuario/login).
// Enquanto "usuario" for null, o app considera que ninguém está logado.
export const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  return (
    <AuthContext.Provider value={{ usuario, setUsuario }}>
      {children}
    </AuthContext.Provider>
  );
}

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function HomeStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="HomeMain" component={HomeScreen} />
      <Stack.Screen name="DetalheGestao" component={DetalheGestaoScreen} />
      <Stack.Screen name="Gestao" component={GestaoScreen} />
    </Stack.Navigator>
  );
}

function TabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShow: false,
        tabBarActiveTintColor: '#131921',
        tabBarInactiveTintColor: '#9ca3af',
        tabBarStyle: { 
          height: 70, 
          paddingBottom: 12, 
          paddingTop: 10,
          backgroundColor: '#fff',
          borderTopWidth: 1,
          borderTopColor: '#eee'
        },
        tabBarLabelStyle: { fontSize: 12, fontWeight: '600' },
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;
          if (route.name === 'Home') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'Perfil') {
            iconName = focused ? 'person' : 'person-outline';
          }
          return <Ionicons name={iconName} size={size + 2} color={color} />;
        },
      })}
    >
      <Tab.Screen 
        name="Home" 
        component={HomeStack} 
        options={{ tabBarLabel: 'Início' }}
      />
      <Tab.Screen 
        name="Perfil" 
        component={PerfilScreen} 
        options={{ tabBarLabel: 'Perfil' }}
      />
    </Tab.Navigator>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <GestoesProvider>
        <NavigationContainer>
          {/* O app sempre começa no Login. Só é possível chegar no MainTab
              depois de um login válido (checado de verdade contra o banco
              via /api/usuario/login) ou de um cadastro bem-sucedido. */}
          <Stack.Navigator initialRouteName="Login" screenOptions={{ headerShown: false }}>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Cadastro" component={CadastroScreen} />
            <Stack.Screen name="MainTab" component={TabNavigator} />
          </Stack.Navigator>
        </NavigationContainer>
      </GestoesProvider>
    </AuthProvider>
  );
}
