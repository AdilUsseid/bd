const { executeQuery } = require('../config/database');

const getPecasByManutencao = async (req, res) => {
  try {
    const { id_manutencao } = req.params;

    const query = `
      SELECT * FROM peca_substituida 
      WHERE id_manutencao = :id_manutencao
      ORDER BY id_peca
    `;

    const result = await executeQuery(query, { id_manutencao });
    res.json({ success: true, data: result.rows });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Erro ao buscar peças' });
  }
};

const createPeca = async (req, res) => {
  try {
    const { id_manutencao, nome_peca, codigo_peca, quantidade, custo_unitario } = req.body;

    const query = `
      INSERT INTO peca_substituida (id_peca, id_manutencao, nome_peca, codigo_peca, quantidade, custo_unitario)
      VALUES (seq_peca.NEXTVAL, :id_manutencao, :nome_peca, :codigo_peca, :quantidade, :custo_unitario)
    `;

    await executeQuery(query, { id_manutencao, nome_peca, codigo_peca, quantidade, custo_unitario });

    res.status(201).json({ success: true, message: 'Peça registada com sucesso' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Erro ao registar peça' });
  }
};

module.exports = {
  getPecasByManutencao,
  createPeca
};