const oracledb = require('oracledb');

// Configurações específicas do Oracle
const oracleConfig = {
  // Configurações de performance
  fetchArraySize: 100,
  prefetchRows: 100,
  
  // Configurações de timeout
  stmtCacheSize: 30,
  connectTimeout: 15000,
  
  // Configurações de pool
  poolMax: 20,
  poolMin: 5,
  poolIncrement: 2,
  poolTimeout: 60,
  poolPingInterval: 60
};

// Inicializar cliente Oracle
function initOracleClient() {
  try {
    if (process.platform === 'linux') {
      oracledb.initOracleClient({ 
        libDir: process.env.ORACLE_CLIENT_PATH 
      });
    }
    console.log('✅ Oracle Client configurado');
  } catch (err) {
    console.log('ℹ️  Oracle Client não inicializado (pode ser normal em dev)');
  }
}

module.exports = {
  oracleConfig,
  initOracleClient
};