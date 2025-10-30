const { executeQuery } = require('../config/database');

const getAllPostos = async (req, res) => {
  try {
    const query = `
      SELECT p.*, us.nome, us.localizacao_geografica, us.provincia
      FROM posto_saude p
      JOIN unidade_sanitaria us ON p.codigo_unidade = us.codigo_unidade
      WHERE us.ativo = 'S'
      ORDER BY us.nome
    `;

    const result = await executeQuery(query);
    res.json({ success: true, data: result.rows });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Erro ao buscar postos de saúde' });
  }
};

const createPosto = async (req, res) => {
  try {
    const {
      codigo_unidade, horario_funcionamento, numero_tecnicos,
      programas_saude, direcao_provincial
    } = req.body;

    const query = `
      INSERT INTO posto_saude (
        codigo_unidade, horario_funcionamento, numero_tecnicos,
        programas_saude, direcao_provincial
      ) VALUES (
        :codigo_unidade, :horario_funcionamento, :numero_tecnicos,
        :programas_saude, :direcao_provincial
      )
    `;

    await executeQuery(query, {
      codigo_unidade, horario_funcionamento, numero_tecnicos,
      programas_saude, direcao_provincial
    });

    res.status(201).json({ success: true, message: 'Posto de saúde criado com sucesso' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Erro ao criar posto de saúde' });
  }
};

module.exports = {
  getAllPostos,
  createPosto
};