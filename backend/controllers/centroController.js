const { executeQuery } = require('../config/database');

const getAllCentros = async (req, res) => {
  try {
    const query = `
      SELECT c.*, us.nome, us.localizacao_geografica, us.provincia
      FROM centro_saude c
      JOIN unidade_sanitaria us ON c.codigo_unidade = us.codigo_unidade
      WHERE us.ativo = 'S'
      ORDER BY us.nome
    `;

    const result = await executeQuery(query);
    res.json({ success: true, data: result.rows });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Erro ao buscar centros de saúde' });
  }
};

const createCentro = async (req, res) => {
  try {
    const {
      codigo_unidade, tipo_centro, servicos_basicos,
      area_cobertura_populacional, direcao_provincial
    } = req.body;

    const query = `
      INSERT INTO centro_saude (
        codigo_unidade, tipo_centro, servicos_basicos,
        area_cobertura_populacional, direcao_provincial
      ) VALUES (
        :codigo_unidade, :tipo_centro, :servicos_basicos,
        :area_cobertura_populacional, :direcao_provincial
      )
    `;

    await executeQuery(query, {
      codigo_unidade, tipo_centro, servicos_basicos,
      area_cobertura_populacional, direcao_provincial
    });

    res.status(201).json({ success: true, message: 'Centro de saúde criado com sucesso' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Erro ao criar centro de saúde' });
  }
};

module.exports = {
  getAllCentros,
  createCentro
};