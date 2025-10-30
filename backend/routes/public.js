const express = require('express');
const router = express.Router();
const { executeQuery } = require('../config/database');

// ✅ GET /api/public/todos-usuarios - Listar TODOS os campos dos usuários
router.get('/todos-usuarios', async (req, res) => {
  try {
    const query = `
      SELECT 
        u.id_usuario,
        u.username, 
        u.senha,
        u.tipo_usuario,
        u.nome_completo,
        u.email,
        TO_CHAR(u.data_registro, 'YYYY-MM-DD HH24:MI:SS') as data_registro,
        u.status,
        u.codigo_unidade,
        u.especialidade_tecnica,
        u.nivel_aprovacao,
        us.nome as nome_unidade,
        us.tipo_unidade as tipo_unidade
      FROM usuarios u
      LEFT JOIN unidade_sanitaria us ON u.codigo_unidade = us.codigo_unidade
      ORDER BY u.username
    `;

    const result = await executeQuery(query);
    console.log(`✅ ${result.rows.length} usuários encontrados com TODOS os campos`);
    
    res.json({ 
      success: true, 
      data: result.rows,
      total: result.rows.length
    });
  } catch (error) {
    console.error('Erro ao buscar usuários:', error);
    res.status(500).json({ success: false, message: 'Erro ao buscar usuários' });
  }
});

// ✅ GET /api/public/estrutura-tabela/:tabela - Ver estrutura de qualquer tabela
router.get('/estrutura-tabela/:tabela', async (req, res) => {
  try {
    const tabela = req.params.tabela.toUpperCase();
    
    const query = `
      SELECT 
        column_name as campo,
        data_type as tipo,
        data_length as tamanho,
        nullable as nulo,
        data_default as valor_padrao,
        column_id as ordem
      FROM user_tab_columns 
      WHERE table_name = :tabela
      ORDER BY column_id
    `;

    const result = await executeQuery(query, { tabela });
    
    console.log(`📋 ESTRUTURA DA TABELA ${tabela}:`);
    result.rows.forEach(col => {
      console.log(`   ${col.ordem}. ${col.campo} - ${col.tipo}(${col.tamanho}) ${col.nulo === 'Y' ? '(NULL)' : '(NOT NULL)'}`);
    });

    res.json({ 
      success: true, 
      tabela: tabela,
      total_campos: result.rows.length,
      estrutura: result.rows 
    });
  } catch (error) {
    console.error('Erro ao buscar estrutura:', error);
    res.status(500).json({ success: false, message: 'Erro ao buscar estrutura da tabela' });
  }
});

// ✅ GET /api/public/todas-tabelas - Listar todas as tabelas do sistema
router.get('/todas-tabelas', async (req, res) => {
  try {
    const query = `
      SELECT table_name as nome_tabela
      FROM user_tables 
      ORDER BY table_name
    `;

    const result = await executeQuery(query);
    
    res.json({ 
      success: true, 
      total_tabelas: result.rows.length,
      tabelas: result.rows 
    });
  } catch (error) {
    console.error('Erro ao buscar tabelas:', error);
    res.status(500).json({ success: false, message: 'Erro ao buscar tabelas' });
  }
});

// ✅ POST /api/public/inserir-equipamento - Inserir equipamento de teste
router.post('/inserir-equipamento', async (req, res) => {
  try {
    console.log('📦 Inserindo equipamento de teste...');
    
    const equipamentoData = {
      numero_serie: Math.floor(1000 + Math.random() * 9000),
      marca: 'TESTE_MARCA',
      modelo: 'TESTE_MODELO', 
      tipo_equipamento: 'TESTE',
      data_aquisicao: new Date().toISOString().split('T')[0],
      codigo_unidade_atual: 1
    };

    console.log('📋 Dados simplificados:', equipamentoData);

    const insertQuery = `
      INSERT INTO equipamento_medico (
        numero_serie, marca, modelo, tipo_equipamento, data_aquisicao, codigo_unidade_atual
      ) VALUES (
        :numero_serie, :marca, :modelo, :tipo_equipamento, 
        TO_DATE(:data_aquisicao, 'YYYY-MM-DD'), :codigo_unidade_atual
      )
    `;

    await executeQuery(insertQuery, equipamentoData);

    console.log('✅ Equipamento de teste inserido com sucesso:', equipamentoData.numero_serie);

    res.status(201).json({
      success: true,
      message: 'Equipamento de teste inserido com sucesso',
      data: { 
        numero_serie: equipamentoData.numero_serie,
        marca: equipamentoData.marca,
        modelo: equipamentoData.modelo
      }
    });

  } catch (error) {
    console.error('❌ Erro ao inserir equipamento de teste:', error);
    res.status(500).json({
      success: false,
      message: 'Erro ao inserir equipamento de teste',
      error: error.message
    });
  }
});

// ✅ GET /api/public/ver-equipamentos - Ver TODOS os campos dos equipamentos
router.get('/ver-equipamentos', async (req, res) => {
  try {
    const query = `
      SELECT 
        em.*,
        TO_CHAR(em.data_aquisicao, 'YYYY-MM-DD') as data_aquisicao_formatada,
        us.nome as nome_unidade,
        us.tipo_unidade
      FROM equipamento_medico em
      LEFT JOIN unidade_sanitaria us ON em.codigo_unidade_atual = us.codigo_unidade
      ORDER BY em.numero_serie
    `;

    const result = await executeQuery(query);
    console.log(`✅ ${result.rows.length} equipamentos encontrados`);
    
    res.json({ 
      success: true, 
      data: result.rows,
      total: result.rows.length
    });
  } catch (error) {
    console.error('Erro ao buscar equipamentos:', error);
    res.status(500).json({ success: false, message: 'Erro ao buscar equipamentos' });
  }
});

// ✅ GET /api/public/unidades-saude - Ver TODOS os campos das unidades
router.get('/unidades-saude', async (req, res) => {
  try {
    const query = `
      SELECT 
        us.*,
        TO_CHAR(us.data_criacao, 'YYYY-MM-DD') as data_criacao_formatada,
        h.capacidade_internamento,
        h.classificacao_hospital,
        cs.tipo_centro,
        cs.servicos_basicos,
        ps.horario_funcionamento,
        ps.numero_tecnicos
      FROM unidade_sanitaria us
      LEFT JOIN hospital h ON us.codigo_unidade = h.codigo_unidade
      LEFT JOIN centro_saude cs ON us.codigo_unidade = cs.codigo_unidade
      LEFT JOIN posto_saude ps ON us.codigo_unidade = ps.codigo_unidade
      ORDER BY us.nome
    `;

    const result = await executeQuery(query);
    console.log(`✅ ${result.rows.length} unidades de saúde encontradas`);
    
    res.json({ 
      success: true, 
      data: result.rows,
      total: result.rows.length
    });
  } catch (error) {
    console.error('Erro ao buscar unidades:', error);
    res.status(500).json({ success: false, message: 'Erro ao buscar unidades de saúde' });
  }
});

// ✅ GET /api/public/manutencoes - Ver todas as manutenções
router.get('/manutencoes', async (req, res) => {
  try {
    const query = `
      SELECT 
        m.*,
        TO_CHAR(m.data_programada, 'YYYY-MM-DD') as data_programada_formatada,
        TO_CHAR(m.data_execucao, 'YYYY-MM-DD') as data_execucao_formatada,
        em.marca,
        em.modelo,
        em.tipo_equipamento
      FROM manutencao m
      LEFT JOIN equipamento_medico em ON m.num_serie_equipamento = em.numero_serie
      ORDER BY m.data_programada DESC
    `;

    const result = await executeQuery(query);
    
    res.json({ 
      success: true, 
      data: result.rows,
      total: result.rows.length
    });
  } catch (error) {
    console.error('Erro ao buscar manutenções:', error);
    res.status(500).json({ success: false, message: 'Erro ao buscar manutenções' });
  }
});

// ✅ GET /api/public/garantias - Ver todas as garantias
router.get('/garantias', async (req, res) => {
  try {
    const query = `
      SELECT 
        g.*,
        TO_CHAR(g.data_inicio, 'YYYY-MM-DD') as data_inicio_formatada,
        TO_CHAR(g.data_fim, 'YYYY-MM-DD') as data_fim_formatada,
        em.marca,
        em.modelo,
        em.tipo_equipamento
      FROM garantia g
      LEFT JOIN equipamento_medico em ON g.num_serie_equipamento = em.numero_serie
      ORDER BY g.data_fim DESC
    `;

    const result = await executeQuery(query);
    
    res.json({ 
      success: true, 
      data: result.rows,
      total: result.rows.length
    });
  } catch (error) {
    console.error('Erro ao buscar garantias:', error);
    res.status(500).json({ success: false, message: 'Erro ao buscar garantias' });
  }
});

// ✅ GET /api/public/emprestimos - Ver todos os empréstimos
router.get('/emprestimos', async (req, res) => {
  try {
    const query = `
      SELECT 
        e.*,
        TO_CHAR(e.data_inicio_prev, 'YYYY-MM-DD') as data_inicio_prev_formatada,
        TO_CHAR(e.data_fim_prev, 'YYYY-MM-DD') as data_fim_prev_formatada,
        TO_CHAR(e.data_inicio_real, 'YYYY-MM-DD') as data_inicio_real_formatada,
        TO_CHAR(e.data_fim_real, 'YYYY-MM-DD') as data_fim_real_formatada,
        em.marca,
        em.modelo,
        em.tipo_equipamento
      FROM emprestimo e
      LEFT JOIN equipamento_medico em ON e.num_serie_equipamento = em.numero_serie
      ORDER BY e.data_inicio_prev DESC
    `;

    const result = await executeQuery(query);
    
    res.json({ 
      success: true, 
      data: result.rows,
      total: result.rows.length
    });
  } catch (error) {
    console.error('Erro ao buscar empréstimos:', error);
    res.status(500).json({ success: false, message: 'Erro ao buscar empréstimos' });
  }
});

// ✅ GET /api/public/fornecedores - Ver todos os fornecedores
router.get('/fornecedores', async (req, res) => {
  try {
    const query = `
      SELECT 
        f.*,
        fe.tipo_equipamento
      FROM fornecedor f
      LEFT JOIN fornecedor_equipamento fe ON f.id_fornecedor = fe.id_fornecedor
      ORDER BY f.nome_empresa
    `;

    const result = await executeQuery(query);
    
    res.json({ 
      success: true, 
      data: result.rows,
      total: result.rows.length
    });
  } catch (error) {
    console.error('Erro ao buscar fornecedores:', error);
    res.status(500).json({ success: false, message: 'Erro ao buscar fornecedores' });
  }
});

// ✅ GET /api/public/historico-alocacao - Ver histórico de alocação
router.get('/historico-alocacao', async (req, res) => {
  try {
    const query = `
      SELECT 
        ha.*,
        TO_CHAR(ha.data_inicio, 'YYYY-MM-DD') as data_inicio_formatada,
        TO_CHAR(ha.data_fim, 'YYYY-MM-DD') as data_fim_formatada,
        em.marca,
        em.modelo,
        us.nome as nome_unidade
      FROM historico_alocacao ha
      LEFT JOIN equipamento_medico em ON ha.num_serie_equipamento = em.numero_serie
      LEFT JOIN unidade_sanitaria us ON ha.codigo_unidade = us.codigo_unidade
      ORDER BY ha.data_inicio DESC
    `;

    const result = await executeQuery(query);
    
    res.json({ 
      success: true, 
      data: result.rows,
      total: result.rows.length
    });
  } catch (error) {
    console.error('Erro ao buscar histórico:', error);
    res.status(500).json({ success: false, message: 'Erro ao buscar histórico de alocação' });
  }
});

// ✅ GET /api/public/teste-conexao - Testar conexão com banco
router.get('/teste-conexao', async (req, res) => {
  try {
    const result = await executeQuery('SELECT SYSDATE as data_atual, USER as usuario FROM DUAL');
    
    res.json({
      success: true,
      message: 'Conexão com Oracle estabelecida com sucesso!',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('❌ Erro na conexão com Oracle:', error);
    res.status(500).json({
      success: false,
      message: 'Erro na conexão com Oracle',
      error: error.message
    });
  }
});

module.exports = router;