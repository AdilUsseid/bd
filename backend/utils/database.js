const { executeQuery, getConnection } = require('../config/database');

// Funções utilitárias para a base de dados
const dbUtils = {
  // Paginação
  getPaginationParams(query, defaultLimit = 50) {
    const page = Math.max(1, parseInt(query.page) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(query.limit) || defaultLimit));
    const offset = (page - 1) * limit;

    return { page, limit, offset };
  },

  // Construir WHERE clause dinâmico
  buildWhereClause(filters, allowedFields) {
    const conditions = [];
    const binds = {};

    Object.keys(filters).forEach(field => {
      if (allowedFields.includes(field) && filters[field] !== undefined && filters[field] !== '') {
        conditions.push(`${field} = :${field}`);
        binds[field] = filters[field];
      }
    });

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    return { whereClause, binds };
  },

  // Executar query com paginação
  async executePaginatedQuery(baseQuery, countQuery, binds, options = {}) {
    const { page = 1, limit = 50 } = options;
    const offset = (page - 1) * limit;

    // Query de contagem
    const countResult = await executeQuery(countQuery, binds);
    const total = countResult.rows[0].TOTAL;

    // Query de dados com paginação
    const dataQuery = `${baseQuery} OFFSET :offset ROWS FETCH NEXT :limit ROWS ONLY`;
    const dataResult = await executeQuery(dataQuery, { ...binds, offset, limit });

    return {
      data: dataResult.rows,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    };
  },

  // Verificar se registro existe
  async exists(table, whereClause, binds) {
    const query = `SELECT 1 FROM ${table} WHERE ${whereClause} AND ROWNUM = 1`;
    const result = await executeQuery(query, binds);
    return result.rows.length > 0;
  },

  // Buscar opções para dropdowns
  async getOptions(table, valueField, labelField, whereClause = '1=1', binds = {}) {
    const query = `SELECT ${valueField} as value, ${labelField} as label FROM ${table} WHERE ${whereClause} ORDER BY ${labelField}`;
    const result = await executeQuery(query, binds);
    return result.rows;
  }
};

module.exports = dbUtils;/*
const { executeQuery } = require('../config/database');

// Funções utilitárias adaptadas para PostgreSQL
const dbUtils = {
  // Paginação (PostgreSQL)
  getPaginationParams(query, defaultLimit = 50) {
    const page = Math.max(1, parseInt(query.page) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(query.limit) || defaultLimit));
    const offset = (page - 1) * limit;

    return { page, limit, offset };
  },

  // Construir WHERE clause dinâmico
  buildWhereClause(filters, allowedFields) {
    const conditions = [];
    const values = [];
    let paramCount = 1;

    Object.keys(filters).forEach(field => {
      if (allowedFields.includes(field) && filters[field] !== undefined && filters[field] !== '') {
        conditions.push(`${field} = $${paramCount}`);
        values.push(filters[field]);
        paramCount++;
      }
    });

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    return { whereClause, values };
  },

  // Executar query com paginação (PostgreSQL)
  async executePaginatedQuery(baseQuery, countQuery, values = [], options = {}) {
    const { page = 1, limit = 50 } = options;
    const offset = (page - 1) * limit;

    // Query de contagem
    const countResult = await executeQuery(countQuery, values);
    const total = parseInt(countResult.rows[0].total);

    // Query de dados com paginação
    const dataQuery = `${baseQuery} LIMIT $${values.length + 1} OFFSET $${values.length + 2}`;
    const dataValues = [...values, limit, offset];
    const dataResult = await executeQuery(dataQuery, dataValues);

    return {
      data: dataResult.rows,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    };
  }
};

module.exports = dbUtils;*/