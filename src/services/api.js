// src/services/api.js
const BASE_URL = 'http://192.168.56.1:8080/api';

const USUARIO_TESTE_ID = 1; // ID fixo conforme combinado para os testes locais
const CATEGORIA_PADRAO_ID = 1; 

const obterDataFormatada = () => {
  return new Date().toISOString().split('T')[0];
};

export const apiService = {
  
  // GET - Listar todas as gestões gerais do banco
  listarGestoes: async () => {
    try {
      const response = await fetch(`${BASE_URL}/gestao/listar/`);
      if (!response.ok) throw new Error('Erro ao listar gestões');
      const dados = await response.json();
      
      return dados.map(g => ({
        id: g.id,
        nome: g.nome,
        valor: g.valorTotal ? g.valorTotal.toFixed(2).replace('.', ',') : "0,00",
        valorInicial: g.valorInicial ? g.valorInicial.toFixed(2).replace('.', ',') : "0,00"
      }));
    } catch (error) {
      console.error("Erro ao listar gestões:", error);
      throw error;
    }
  },

  // GET - Detalhes de uma gestão e seus respectivos gastos
  buscarDetalheGestao: async (gestaoId) => {
    try {
      const responseG = await fetch(`${BASE_URL}/gestao/listar/`);
      const gestoes = await responseG.json();
      const gestaoFoco = gestoes.find(g => g.id === gestaoId);

      if (!gestaoFoco) throw new Error('Gestão não encontrada');

      const responseGastos = await fetch(`${BASE_URL}/gasto/gestao/${gestaoId}`);
      const gastosBanco = await responseGastos.json();

      const historicoMapeado = gastosBanco.map(g => ({
        id: g.id,
        nomeAcao: g.descricao || 'Gasto Registrado',
        valorAlterado: g.valor ? g.valor.toFixed(2).replace('.', ',') : "0,00",
        data: g.dataCadastrada || new Date().toLocaleDateString('pt-BR'),
        categoria: 'Saída'
      }));

      return {
        id: gestaoFoco.id,
        nome: gestaoFoco.nome,
        valorInicial: gestaoFoco.valorInicial ? gestaoFoco.valorInicial.toFixed(2).replace('.', ',') : "0,00",
        valor: gestaoFoco.valorTotal ? gestaoFoco.valorTotal.toFixed(2).replace('.', ',') : "0,00",
        historico: historicoMapeado
      };
    } catch (error) {
      console.error("Erro ao buscar detalhes da gestão:", error);
      throw error;
    }
  },

  // POST - Criar Nova Gestão (Sempre injetando o ID do usuário de teste: 1)
  criarGestao: async (nomeGestao, valorDisplay) => {
    try {
      const valorNumerico = parseFloat(valorDisplay.replace(',', '.'));
      const bodyDTO = {
        nome: nomeGestao,
        valorInicial: valorNumerico,
        valorTotal: valorNumerico,
        periodo: "MENSAL",
        dataInicio: obterDataFormatada()
      };

      // Rota correta fazendo o POST associado ao id 1
      const response = await fetch(`${BASE_URL}/gestao/criar/${USUARIO_TESTE_ID}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bodyDTO)
      });
      if (!response.ok) throw new Error('Erro ao criar gestão');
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
        descricao: nomeDoGasto || 'Gasto Registrado',
        valor: valorNumerico,
        dataGasto: obterDataFormatada()
      };

      const response = await fetch(`${BASE_URL}/gasto/criar/gestao/${gestaoId}/categoria/${CATEGORIA_PADRAO_ID}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bodyDTO)
      });
      if (!response.ok) throw new Error('Erro ao criar gasto');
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