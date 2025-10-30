const { executeQuery } = require('../config/database');

const getFotosByEstado = async (req, res) => {
  try {
    const { id_estado } = req.params;

    const query = `
      SELECT * FROM registro_fotografico 
      WHERE id_estado = :id_estado
      ORDER BY data_hora_foto
    `;

    const result = await executeQuery(query, { id_estado });
    res.json({ success: true, data: result.rows });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Erro ao buscar fotos' });
  }
};

const createFoto = async (req, res) => {
  try {
    const { id_estado, caminho_arquivo, descricao_foto } = req.body;

    const query = `
      INSERT INTO registro_fotografico (id_registro, id_estado, caminho_arquivo, descricao_foto)
      VALUES (seq_foto.NEXTVAL, :id_estado, :caminho_arquivo, :descricao_foto)
    `;

    await executeQuery(query, { id_estado, caminho_arquivo, descricao_foto });

    res.status(201).json({ success: true, message: 'Foto registada com sucesso' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Erro ao registar foto' });
  }
};

module.exports = {
  getFotosByEstado,
  createFoto
};