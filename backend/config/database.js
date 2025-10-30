const oracledb = require('oracledb');

// Configuração do cliente Oracle
try {
  oracledb.initOracleClient({ libDir: 'D:\\Programs\\instantclient_23_9' });
  console.log('✅ Oracle Client inicializado');
} catch (err) {
  console.log('ℹ️  Oracle Client não inicializado (pode ser normal)');
}

let pool;

async function initDatabase() {
  try {
    pool = await oracledb.createPool({
      user: 'Usseid',
      password: 'U20240394', 
      connectString: '192.168.1.99:1521/XE',
      poolMin: 2,
      poolMax: 10,
      poolIncrement: 2,
      poolTimeout: 60
    });
    console.log('✅ Oracle connection pool criado');
  } catch (error) {
    console.error('❌ Erro ao criar pool Oracle:', error.message);
    throw error;
  }
}

async function executeQuery(sql, binds = {}, options = {}) {
  let connection;
  try {
    connection = await pool.getConnection();
    
    const result = await connection.execute(sql, binds, {
      outFormat: oracledb.OUT_FORMAT_OBJECT,
      autoCommit: true,
      ...options
    });
    
    return result;
  } catch (error) {
    console.error('❌ Erro na query:', error.message);
    console.error('📋 Query:', sql);
    console.error('🔧 Binds:', binds);
    throw error;
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (err) {
        console.error('❌ Erro ao fechar conexão:', err);
      }
    }
  }
}

async function getConnection() {
  return await pool.getConnection();
}

function getPool() {
  return pool;
}

module.exports = {
  initDatabase,
  executeQuery,
  getConnection,
  getPool
};