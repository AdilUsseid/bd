const { executeQuery } = require('../utils/database');

const Peca = {
  async findByManutencao(id_manutencao) {
    const query = `
      SELECT * FROM peca_substituida 
      WHERE id_manutencao = :id_manutencao
      ORDER BY id_peca
    `;
    const result = await executeQuery(query, { id_manutencao });
    return result.rows;
  },

  async create(pecaData) {
    const query = `
      INSERT INTO peca_substituida (id_peca, id_manutencao, nome_peca, codigo_peca, quantidade, custo_unitario)
      VALUES (seq_peca.NEXTVAL, :id_manutencao, :nome_peca, :codigo_peca, :quantidade, :custo_unitario)
    `;
    
    await executeQuery(query, pecaData);
    return true;
  }
};

module.exports = Peca;