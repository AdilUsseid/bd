const { executeQuery } = require('../utils/database');
const { hashPassword } = require('../config/auth');

const User = {
  async findByUsername(username) {
    const query = `
      SELECT u.*, us.nome as unidade_nome 
      FROM usuarios u 
      LEFT JOIN unidade_sanitaria us ON u.unidade_id = us.codigo_unidade
      WHERE u.username = :username AND u.ativo = 'S'
    `;
    const result = await executeQuery(query, { username });
    return result.rows[0] || null;
  },

  async findById(id) {
    const query = `
      SELECT u.*, us.nome as unidade_nome 
      FROM usuarios u 
      LEFT JOIN unidade_sanitaria us ON u.unidade_id = us.codigo_unidade
      WHERE u.id = :id
    `;
    const result = await executeQuery(query, { id });
    return result.rows[0] || null;
  },

  async create(userData) {
    const { username, password, nome, email, role, unidade_id, provincia } = userData;
    const passwordHash = await hashPassword(password);
    
    const query = `
      INSERT INTO usuarios (id, username, password_hash, nome, email, role, unidade_id, provincia)
      VALUES (seq_usuario.NEXTVAL, :username, :passwordHash, :nome, :email, :role, :unidade_id, :provincia)
    `;
    
    await executeQuery(query, {
      username, passwordHash, nome, email, role, unidade_id, provincia
    });
    
    return true;
  }
};

module.exports = User;