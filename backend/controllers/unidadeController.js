const { executeQuery } = require('../config/database');

const getAllUnidades = async (req, res) => {
  try {
    const { page = 1, limit = 50, tipo, provincia } = req.query;
    const offset = (page - 1) * limit;

    // ✅ CORREÇÃO: String SQL correta
    let whereConditions = ["ativo = 'S'"];
    const binds = { offset, limit };

    if (tipo) {
      whereConditions.push('tipo_unidade = :tipo');
      binds.tipo = tipo;
    }

    if (provincia) {
      whereConditions.push('provincia = :provincia');
      binds.provincia = provincia;
    }

    const whereClause = whereConditions.join(' AND ');

    const countQuery = `SELECT COUNT(*) as total FROM unidade_sanitaria WHERE ${whereClause}`;
    const dataQuery = `
      SELECT * FROM unidade_sanitaria 
      WHERE ${whereClause}
      ORDER BY nome
      OFFSET :offset ROWS FETCH NEXT :limit ROWS ONLY
    `;

    console.log('📋 Executando query de unidades...');
    const countResult = await executeQuery(countQuery, binds);
    const dataResult = await executeQuery(dataQuery, binds);

    console.log(`✅ Encontradas ${dataResult.rows.length} unidades`);

    res.json({
      success: true,
      data: dataResult.rows,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: countResult.rows[0].TOTAL,
        pages: Math.ceil(countResult.rows[0].TOTAL / limit)
      }
    });
  } catch (error) {
    console.error('❌ Erro no controller de unidades:', error);
    res.status(500).json({ success: false, message: 'Erro ao buscar unidades' });
  }
};

const getUnidadeById = async (req, res) => {
  try {
    const { id } = req.params;

    const query = 'SELECT * FROM unidade_sanitaria WHERE codigo_unidade = :id';
    const result = await executeQuery(query, { id });

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Unidade não encontrada' });
    }

    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    console.error('Erro ao buscar unidade:', error);
    res.status(500).json({ success: false, message: 'Erro ao buscar unidade' });
  }
};

module.exports = {
  getAllUnidades,
  getUnidadeById
};