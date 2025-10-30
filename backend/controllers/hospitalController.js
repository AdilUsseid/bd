const { executeQuery } = require('../config/database');

const getAllHospitais = async (req, res) => {
  try {
    const query = `
      SELECT h.*, us.nome, us.localizacao_geografica, us.provincia
      FROM hospital h
      JOIN unidade_sanitaria us ON h.codigo_unidade = us.codigo_unidade
      WHERE us.ativo = 'S'
      ORDER BY us.nome
    `;

    const result = await executeQuery(query);
    res.json({ success: true, data: result.rows });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Erro ao buscar hospitais' });
  }
};

const createHospital = async (req, res) => {
  try {
    const {
      codigo_unidade, capacidade_internamento, classificacao_hospital,
      especialidade_medica, bloco_operatorio
    } = req.body;

    const query = `
      INSERT INTO hospital (
        codigo_unidade, capacidade_internamento, classificacao_hospital,
        especialidade_medica, bloco_operatorio
      ) VALUES (
        :codigo_unidade, :capacidade_internamento, :classificacao_hospital,
        :especialidade_medica, :bloco_operatorio
      )
    `;

    await executeQuery(query, {
      codigo_unidade, capacidade_internamento, classificacao_hospital,
      especialidade_medica, bloco_operatorio
    });

    res.status(201).json({ success: true, message: 'Hospital criado com sucesso' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Erro ao criar hospital' });
  }
};

module.exports = {
  getAllHospitais,
  createHospital
};