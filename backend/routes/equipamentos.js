const express = require('express');
const router = express.Router();
const { executeQuery } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

// ✅ GET /api/equipamentos - Listar todos equipamentos
const getAllEquipamentos = async (req, res) => {
  try {
    console.log('🔍 Iniciando busca de equipamentos...');
    
    // Query simplificada para teste
    const query = `
      SELECT numero_serie, marca, modelo, tipo_equipamento, valor_compra
      FROM equipamento_medico
      WHERE ROWNUM <= 10
    `;

    console.log('📋 Executando query de equipamentos...');
    const result = await executeQuery(query, binds);

    console.log(`✅ Encontrados ${result.rows.length} equipamentos`);

    res.json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    console.error('❌ Erro ao buscar equipamentos:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Erro ao buscar equipamentos',
      error: error.message 
    });
  }
};

// ✅ POST /api/equipamentos - Criar equipamento
const createEquipamento = async (req, res) => {
  try {
    const {
      numero_serie,
      marca,
      modelo,
      tipo_equipamento,
      funcao_clinica,
      especificacoes_tecnicas,
      data_aquisicao,
      valor_compra,
      vida_util_esperada,
      origem,
      documentacao_tecnica,
      requisitos_instalacao,
      codigo_unidade_atual
    } = req.body;

    console.log('📦 Criando novo equipamento:', { numero_serie, marca, modelo });

    // Verificar se número de série já existe
    const checkQuery = 'SELECT 1 FROM equipamento_medico WHERE numero_serie = :numero_serie';
    const checkResult = await executeQuery(checkQuery, { numero_serie });

    if (checkResult.rows.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Número de série já existe'
      });
    }

    const insertQuery = `
      INSERT INTO equipamento_medico (
        numero_serie, marca, modelo, tipo_equipamento, funcao_clinica,
        especificacoes_tecnicas, data_aquisicao, valor_compra, vida_util_esperada,
        origem, documentacao_tecnica, requisitos_instalacao, codigo_unidade_atual
      ) VALUES (
        :numero_serie, :marca, :modelo, :tipo_equipamento, :funcao_clinica,
        :especificacoes_tecnicas, TO_DATE(:data_aquisicao, 'YYYY-MM-DD'), :valor_compra, :vida_util_esperada,
        :origem, :documentacao_tecnica, :requisitos_instalacao, :codigo_unidade_atual
      )
    `;

    await executeQuery(insertQuery, {
      numero_serie,
      marca,
      modelo,
      tipo_equipamento,
      funcao_clinica: funcao_clinica || null,
      especificacoes_tecnicas: especificacoes_tecnicas || null,
      data_aquisicao,
      valor_compra,
      vida_util_esperada,
      origem,
      documentacao_tecnica: documentacao_tecnica || 'Manual.pdf',
      requisitos_instalacao: requisitos_instalacao || '220V',
      codigo_unidade_atual
    });

    // Inserir no histórico de alocação
    const historicoQuery = `
      INSERT INTO historico_alocacao (id_alocacao, num_serie_equipamento, codigo_unidade, data_inicio, motivo_transferencia)
      VALUES (seq_alocacao.NEXTVAL, :numero_serie, :codigo_unidade, SYSDATE, 'Aquisição Inicial')
    `;

    await executeQuery(historicoQuery, {
      numero_serie,
      codigo_unidade: codigo_unidade_atual
    });

    console.log('✅ Equipamento criado com sucesso:', numero_serie);

    res.status(201).json({
      success: true,
      message: 'Equipamento criado com sucesso',
      data: { numero_serie }
    });

  } catch (error) {
    console.error('❌ Erro ao criar equipamento:', error);
    res.status(500).json({
      success: false,
      message: 'Erro ao criar equipamento',
      error: error.message
    });
  }
};

// ✅ PUT /api/equipamentos/:id - Atualizar equipamento
const updateEquipamento = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      marca,
      modelo,
      tipo_equipamento,
      funcao_clinica,
      especificacoes_tecnicas,
      valor_compra,
      vida_util_esperada,
      codigo_unidade_atual
    } = req.body;

    console.log('✏️ Atualizando equipamento:', id);

    const updateQuery = `
      UPDATE equipamento_medico 
      SET marca = :marca,
          modelo = :modelo,
          tipo_equipamento = :tipo_equipamento,
          funcao_clinica = :funcao_clinica,
          especificacoes_tecnicas = :especificacoes_tecnicas,
          valor_compra = :valor_compra,
          vida_util_esperada = :vida_util_esperada,
          codigo_unidade_atual = :codigo_unidade_atual
      WHERE numero_serie = :id
    `;

    await executeQuery(updateQuery, {
      id: parseInt(id),
      marca,
      modelo,
      tipo_equipamento,
      funcao_clinica: funcao_clinica || null,
      especificacoes_tecnicas: especificacoes_tecnicas || null,
      valor_compra,
      vida_util_esperada,
      codigo_unidade_atual
    });

    console.log('✅ Equipamento atualizado:', id);

    res.json({
      success: true,
      message: 'Equipamento atualizado com sucesso'
    });

  } catch (error) {
    console.error('❌ Erro ao atualizar equipamento:', error);
    res.status(500).json({
      success: false,
      message: 'Erro ao atualizar equipamento',
      error: error.message
    });
  }
};

// ✅ DELETE /api/equipamentos/:id - Excluir equipamento
const deleteEquipamento = async (req, res) => {
  try {
    const { id } = req.params;

    console.log('🗑️ Excluindo equipamento:', id);

    // Verificar se existem dependências
    const checkManutencao = await executeQuery(
      'SELECT 1 FROM manutencao WHERE num_serie_equipamento = :id AND ROWNUM = 1',
      { id: parseInt(id) }
    );

    const checkEmprestimo = await executeQuery(
      'SELECT 1 FROM emprestimo WHERE num_serie_equipamento = :id AND ROWNUM = 1',
      { id: parseInt(id) }
    );

    if (checkManutencao.rows.length > 0 || checkEmprestimo.rows.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Não é possível excluir equipamento com manutenções ou empréstimos associados'
      });
    }

    const deleteQuery = 'DELETE FROM equipamento_medico WHERE numero_serie = :id';
    await executeQuery(deleteQuery, { id: parseInt(id) });

    console.log('✅ Equipamento excluído:', id);

    res.json({
      success: true,
      message: 'Equipamento excluído com sucesso'
    });

  } catch (error) {
    console.error('❌ Erro ao excluir equipamento:', error);
    res.status(500).json({
      success: false,
      message: 'Erro ao excluir equipamento',
      error: error.message
    });
  }
};

// ✅ ROTAS COMPLETAS
router.get('/', authenticateToken, getAllEquipamentos);
router.post('/', authenticateToken, createEquipamento);
router.put('/:id', authenticateToken, updateEquipamento);
router.delete('/:id', authenticateToken, deleteEquipamento);

module.exports = router;