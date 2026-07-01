// src/services/api.js
//
// IMPORTANTE: troque o IP abaixo pelo IP da máquina onde o back-end
// (Spring Boot) está rodando, na MESMA rede do celular/emulador.
const BASE_URL = 'http://192.168.1.75:8080/api';

const CATEGORIA_PADRAO_ID = 1;
const PERIODO_PADRAO = 1; // não há um enum documentado no back-end; usamos um valor fixo

const obterDataFormatada = (data = new Date()) => {
  return data.toISOString().split('T')[0];
};

const obterDataFimPadrao = () => {
  const data = new Date();
  data.setMonth(data.getMonth() + 1); // gestão "dura" 1 mês por padrão
  return obterDataFormatada(data);
};

const somarGastos = (gastos) => {
  if (!Array.isArray(gastos)) return 0;
  return gastos.reduce((total, g) => total + (g.valor || 0), 0);
};

const formatarMoeda = (valor) => {
  const numero = typeof valor === 'number' ? valor : 0;
  return numero.toFixed(2).replace('.', ',');
};

export const apiService = {

  // ===================== AUTENTICAÇÃO =====================

  // POST - Login real: confere email/senha contra o banco.
  // Retorna os dados do usuário se as credenciais forem válidas,
  // ou lança um erro caso contrário (usado pelo LoginScreen).
  login: async (email, senha) => {
    const response = await fetch(`${BASE_URL}/usuario/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, senha })
    });

    if (response.status === 401) {
      throw new Error('E-mail ou senha inválidos.');
    }
    if (!response.ok) {
      throw new Error('Não foi possível conectar ao servidor.');
    }
    return await response.json(); // { id, nome, cpf, email, status }
  },

  // POST - Cria um usuário de verdade no banco.
  cadastrar: async (nome, cpf, email, senha) => {
    const response = await fetch(`${BASE_URL}/usuario/criar`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nome, cpf, email, senha })
    });

    if (!response.ok) {
      const textoErro = await response.text();
      console.error('Resposta de erro do servidor:', textoErro);
      throw new Error('Não foi possível criar a conta. Verifique os dados e tente novamente.');
    }
    return await response.json();
  },

  // ===================== GESTÕES =====================

  // GET - Lista somente as gestões do usuário logado
  listarGestoes: async (usuarioId) => {
    try {
      const response = await fetch(`${BASE_URL}/gestao/listar/usuario/${usuarioId}`);
      if (!response.ok) throw new Error('Erro ao listar gestões');
      const dados = await response.json();

      return dados.map(g => {
        const totalGastos = somarGastos(g.gastos);
        const saldoAtual = (g.valorEstimado || 0) - totalGastos;

        return {
          id: g.id,
          nome: g.nome,
          valor: formatarMoeda(saldoAtual),
          valorInicial: formatarMoeda(g.valorEstimado)
        };
      });
    } catch (error) {
      console.error("Erro ao listar gestões:", error);
      throw error;
    }
  },

  // GET - Detalhes de uma gestão e seus respectivos gastos
  buscarDetalheGestao: async (gestaoId, usuarioId) => {
    try {
      const responseG = await fetch(`${BASE_URL}/gestao/listar/usuario/${usuarioId}`);
      const gestoes = await responseG.json();
      const gestaoFoco = gestoes.find(g => g.id === gestaoId);

      if (!gestaoFoco) throw new Error('Gestão não encontrada');

      const responseGastos = await fetch(`${BASE_URL}/gasto/gestao/${gestaoId}`);
      const gastosBanco = await responseGastos.json();

      const historicoMapeado = gastosBanco.map(g => ({
        id: g.id,
        nomeAcao: g.descricao || g.nome || 'Gasto Registrado',
        valorAlterado: formatarMoeda(g.valor),
        data: g.dataCriacao ? g.dataCriacao.split('T')[0] : new Date().toLocaleDateString('pt-BR'),
        categoria: g.categoriaNome || 'Saída'
      }));

      const totalGastos = somarGastos(gastosBanco);
      const saldoAtual = (gestaoFoco.valorEstimado || 0) - totalGastos;

      return {
        id: gestaoFoco.id,
        nome: gestaoFoco.nome,
        valorInicial: formatarMoeda(gestaoFoco.valorEstimado),
        valor: formatarMoeda(saldoAtual),
        historico: historicoMapeado
      };
    } catch (error) {
      console.error("Erro ao buscar detalhes da gestão:", error);
      throw error;
    }
  },

  // POST - Cria uma nova gestão vinculada ao usuário logado
  criarGestao: async (nomeGestao, valorDisplay, usuarioId) => {
    try {
      const valorNumerico = parseFloat(valorDisplay.replace(',', '.'));
      const bodyDTO = {
        nome: nomeGestao,
        valorEstimado: valorNumerico,
        periodo: PERIODO_PADRAO,
        dataInicio: obterDataFormatada(),
        dataFim: obterDataFimPadrao()
      };

      const response = await fetch(`${BASE_URL}/gestao/criar/${usuarioId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bodyDTO)
      });
      if (!response.ok) {
        const textoErro = await response.text();
        console.error('Resposta de erro do servidor:', textoErro);
        throw new Error('Erro ao criar gestão');
      }
      return await response.json();
    } catch (error) {
      console.error("Erro ao criar gestão:", error);
      throw error;
    }
  },

  // POST - Criar Gasto
  criarGasto: async (gestaoId, nomeDoGasto, valorDisplay) => {
    try {
      const valorNumerico = parseFloat(valorDisplay.replace(',', '.'));
      const bodyDTO = {
        nome: nomeDoGasto || 'Gasto Registrado',
        descricao: nomeDoGasto || 'Gasto Registrado',
        valor: valorNumerico
      };

      const response = await fetch(`${BASE_URL}/gasto/criar/gestao/${gestaoId}/categoria/${CATEGORIA_PADRAO_ID}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bodyDTO)
      });
      if (!response.ok) {
        const textoErro = await response.text();
        console.error('Resposta de erro do servidor:', textoErro);
        throw new Error('Erro ao criar gasto');
      }
      return await response.json();
    } catch (error) {
      console.error("Erro ao criar gasto:", error);
      throw error;
    }
  },

  // DELETE - Deletar Gestão
  deletarGestao: async (gestaoId) => {
    try {
      const response = await fetch(`${BASE_URL}/gestao/deletar/${gestaoId}`, { method: 'DELETE' });
      if (!response.ok) throw new Error('Erro ao deletar gestão');
    } catch (error) {
      console.error("Erro ao deletar gestão:", error);
      throw error;
    }
  }
};
