// test-insercao-equipamento.js
const { executeQuery } = require('./config/database');

async function testarInsercaoEquipamento() {
  try {
    console.log('🧪 Iniciando teste de inserção na tabela equipamento_medico...');

    // Dados do equipamento de teste
    const equipamentoTeste = {
      numero_serie: 9999,
      marca: 'TESTE_MARCA',
      modelo: 'TESTE_MODELO',
      tipo_equipamento: 'Equipamento Teste',
      funcao_clinica: 'Teste do sistema',
      especificacoes_tecnicas: 'Equipamento para teste do sistema',
      data_aquisicao: new Date().toISOString().split('T')[0],
      valor_compra: 10000,
      vida_util_esperada: 5,
      origem: 'Compra Direta',
      documentacao_tecnica: 'Manual_Teste.pdf',
      requisitos_instalacao: '220V',
      codigo_unidade_atual: 1
    };

    console.log('📋 Dados do equipamento:', equipamentoTeste);

    // 1. Verificar se o equipamento já existe
    console.log('🔍 Verificando se equipamento já existe...');
    const checkQuery = 'SELECT 1 FROM equipamento_medico WHERE numero_serie = :numero_serie';
    const checkResult = await executeQuery(checkQuery, { numero_serie: equipamentoTeste.numero_serie });

    if (checkResult.rows.length > 0) {
      console.log('⚠️ Equipamento já existe. Tentando deletar...');
      
      // Deletar equipamento existente
      const deleteQuery = 'DELETE FROM equipamento_medico WHERE numero_serie = :numero_serie';
      await executeQuery(deleteQuery, { numero_serie: equipamentoTeste.numero_serie });
      console.log('✅ Equipamento existente deletado');
    }

    // 2. Inserir novo equipamento
    console.log('📦 Inserindo novo equipamento...');
    const insertQuery = `
      INSERT INTO equipamento_medico (
        numero_serie, marca, modelo, tipo_equipamento, funcao_clinica,
        especificacoes_tecnicas, data_aquisicao, valor_compra, vida_util_esperada,
        origem, documentacao_tecnica, requisitos_instalacao, codigo_unidade_atual
      ) VALUES (
        :numero_serie, :marca, :modelo, :tipo_equipamento, :funcao_clinica,
        :especificacoes_tecnicas, TO_DATE(:data_aquisicao, 'YYYY-MM-DD'), :valor_compra, :vida_util_esperada,
        :origem, :documentacao_tecnica, :requisitos_instalacao, :codigo_unidade_atual
      )
    `;

    await executeQuery(insertQuery, equipamentoTeste);
    console.log('✅ Equipamento inserido com sucesso!');

    // 3. Verificar a inserção
    console.log('🔍 Verificando inserção...');
    const verifyQuery = 'SELECT * FROM equipamento_medico WHERE numero_serie = :numero_serie';
    const verifyResult = await executeQuery(verifyQuery, { numero_serie: equipamentoTeste.numero_serie });

    if (verifyResult.rows.length > 0) {
      console.log('🎉 TESTE BEM-SUCEDIDO!');
      console.log('📊 Dados inseridos:', verifyResult.rows[0]);
    } else {
      console.log('❌ Falha na verificação - equipamento não encontrado');
    }

    // 4. Listar todos os equipamentos
    console.log('\n📋 Listando todos os equipamentos:');
    const allQuery = 'SELECT numero_serie, marca, modelo, tipo_equipamento FROM equipamento_medico ORDER BY numero_serie';
    const allResult = await executeQuery(allQuery);
    
    console.log(`📈 Total de equipamentos: ${allResult.rows.length}`);
    allResult.rows.forEach((equip, index) => {
      console.log(`${index + 1}. ${equip.NUMERO_SERIE} - ${equip.MARCA} ${equip.MODELO} (${equip.TIPO_EQUIPAMENTO})`);
    });

  } catch (error) {
    console.error('💥 ERRO NO TESTE:', error);
    console.error('Detalhes do erro:', error.message);
  }
}

// Executar o teste
testarInsercaoEquipamento();