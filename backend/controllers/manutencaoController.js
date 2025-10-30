const { executeQuery } = require('../config/database');

const getAllManutencoes = async (req, res) => {
  try {
    const { page = 1, limit = 50, num_serie_equipamento, status } = req.query;
    const offset = (page - 1) * limit;

    let whereConditions = ['1=1'];
    const binds = { offset: parseInt(offset), limit: parseInt(limit) };

    if (num_serie_equipamento) {
      whereConditions.push('m.num_serie_equipamento = :num_serie_equipamento');
      binds.num_serie_equipamento = num_serie_equipamento;
    }

    if (status) {
      whereConditions.push('m.status_manutencao = :status');
      binds.status = status;
    }

    const whereClause = whereConditions.join(' AND ');

    const query = `
      SELECT 
        m.id_manutencao,
        m.num_serie_equipamento,
        m.tipo_manutencao,
        TO_CHAR(m.data_programada, 'YYYY-MM-DD') as data_programada,
        TO_CHAR(m.data_execucao, 'YYYY-MM-DD') as data_execucao,
        m.tecnico_responsavel,
        m.descricao_servico,
        m.custos_envolvidos,
        m.resultado_intervencao,
        m.status_manutencao,
        em.marca,
        em.modelo,
        em.tipo_equipamento
      FROM manutencao m
      JOIN equipamento_medico em ON m.num_serie_equipamento = em.numero_serie
      WHERE ${whereClause}
      ORDER BY m.data_programada DESC
      OFFSET :offset ROWS FETCH NEXT :limit ROWS ONLY
    `;

    const result = await executeQuery(query, binds);
    res.json({ success: true, data: result.rows });
  } catch (error) {
    console.error('Erro ao buscar manutenções:', error);
    res.status(500).json({ success: false, message: 'Erro ao buscar manutenções' });
  }
};

const getManutencaoById = async (req, res) => {
  try {
    const { id } = req.params;

    const query = `
      SELECT 
        m.*,
        TO_CHAR(m.data_programada, 'YYYY-MM-DD') as data_programada_formatada,
        TO_CHAR(m.data_execucao, 'YYYY-MM-DD') as data_execucao_formatada,
        em.marca,
        em.modelo,
        em.tipo_equipamento
      FROM manutencao m
      JOIN equipamento_medico em ON m.num_serie_equipamento = em.numero_serie
      WHERE m.id_manutencao = :id
    `;

    const result = await executeQuery(query, { id: parseInt(id) });

    if (result.rows.length === 0) {
      return res.status(404).json({ 
        success: false, 
        message: 'Manutenção não encontrada' 
      });
    }

    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    console.error('Erro ao buscar manutenção:', error);
    res.status(500).json({ success: false, message: 'Erro ao buscar manutenção' });
  }
};

const createManutencao = async (req, res) => {
  try {
    const {
      num_serie_equipamento, 
      tipo_manutencao, 
      data_programada,
      tecnico_responsavel, 
      descricao_servico
    } = req.body;

    const query = `
      INSERT INTO manutencao (
        id_manutencao, 
        num_serie_equipamento, 
        tipo_manutencao, 
        data_programada,
        tecnico_responsavel, 
        descricao_servico,
        status_manutencao
      ) VALUES (
        seq_manutencao.NEXTVAL, 
        :num_serie_equipamento, 
        :tipo_manutencao, 
        TO_DATE(:data_programada, 'YYYY-MM-DD'), 
        :tecnico_responsavel, 
        :descricao_servico,
        'Agendada'
      )
    `;

    await executeQuery(query, {
      num_serie_equipamento, 
      tipo_manutencao, 
      data_programada,
      tecnico_responsavel, 
      descricao_servico
    });

    res.status(201).json({ 
      success: true, 
      message: 'Manutenção agendada com sucesso' 
    });
  } catch (error) {
    console.error('Erro ao criar manutenção:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Erro ao agendar manutenção' 
    });
  }
};

const updateManutencao = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      tipo_manutencao,
      data_programada,
      tecnico_responsavel,
      descricao_servico,
      status_manutencao
    } = req.body;

    const query = `
      UPDATE manutencao 
      SET tipo_manutencao = :tipo_manutencao,
          data_programada = TO_DATE(:data_programada, 'YYYY-MM-DD'),
          tecnico_responsavel = :tecnico_responsavel,
          descricao_servico = :descricao_servico,
          status_manutencao = :status_manutencao
      WHERE id_manutencao = :id
    `;

    await executeQuery(query, {
      id: parseInt(id),
      tipo_manutencao,
      data_programada,
      tecnico_responsavel,
      descricao_servico,
      status_manutencao
    });

    res.json({ 
      success: true, 
      message: 'Manutenção atualizada com sucesso' 
    });
  } catch (error) {
    console.error('Erro ao atualizar manutenção:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Erro ao atualizar manutenção' 
    });
  }
};

const concluirManutencao = async (req, res) => {
  try {
    const { id } = req.params;
    const { custos_envolvidos, resultado_intervencao } = req.body;

    const query = `
      UPDATE manutencao 
      SET data_execucao = SYSDATE, 
          custos_envolvidos = :custos_envolvidos,
          resultado_intervencao = :resultado_intervencao, 
          status_manutencao = 'Concluída'
      WHERE id_manutencao = :id
    `;

    await executeQuery(query, { 
      custos_envolvidos, 
      resultado_intervencao, 
      id: parseInt(id) 
    });

    res.json({ 
      success: true, 
      message: 'Manutenção concluída com sucesso' 
    });
  } catch (error) {
    console.error('Erro ao concluir manutenção:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Erro ao concluir manutenção' 
    });
  }
};

const deleteManutencao = async (req, res) => {
  try {
    const { id } = req.params;

    // Verificar se existem peças associadas
    const checkPecas = await executeQuery(
      'SELECT 1 FROM peca_substituida WHERE id_manutencao = :id AND ROWNUM = 1',
      { id: parseInt(id) }
    );

    if (checkPecas.rows.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Não é possível excluir manutenção com peças associadas'
      });
    }

    const deleteQuery = 'DELETE FROM manutencao WHERE id_manutencao = :id';
    await executeQuery(deleteQuery, { id: parseInt(id) });

    res.json({
      success: true,
      message: 'Manutenção excluída com sucesso'
    });

  } catch (error) {
    console.error('Erro ao excluir manutenção:', error);
    res.status(500).json({
      success: false,
      message: 'Erro ao excluir manutenção',
      error: error.message
    });
  }
};

module.exports = {
  getAllManutencoes,
  getManutencaoById,
  createManutencao,
  updateManutencao,
  concluirManutencao,
  deleteManutencao
};