// teste-conexao-backend.js - Execute no SEU Windows
const oracledb = require('oracledb');

async function testarConexaoECriarTabela() {
  try {
    console.log('🔌 Testando conexão do backend com Oracle...');
    
    const connection = await oracledb.getConnection({
      user: "Usseid",
      password: "U20230394", 
      connectString: "192.168.1.99:1521/XE"
    });

    console.log('✅ Backend CONECTOU ao Oracle!');
    
    // AGORA criar uma tabela pelo JavaScript
    console.log('📋 Criando tabela teste_backend...');
    await connection.execute(`
      CREATE TABLE teste_backend (
        id NUMBER PRIMARY KEY,
        mensagem VARCHAR2(100),
        data_criacao DATE DEFAULT SYSDATE
      )
    `);
    
    console.log('✅ Tabela criada via JavaScript!');
    
    // Inserir dados via JavaScript
    await connection.execute(
      `INSERT INTO teste_backend (id, mensagem) VALUES (:1, :2)`,
      [1, 'Backend JavaScript conectado!']
    );
    
    // Ver os dados
    const result = await connection.execute('SELECT * FROM teste_backend');
    console.log('📊 Dados inseridos via backend:', result.rows);
    
    await connection.close();
    console.log('🎉 BACKEND FUNCIONANDO com Oracle!');
    
  } catch (error) {
    console.log('❌ ERRO no backend:', error.message);
  }
}

testarConexaoECriarTabela();