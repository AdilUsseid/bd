const express = require('express');
const router = express.Router();
const { executeQuery } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

// ✅ GET /api/emprestimos - Listar todos empréstimos
const getAllEmprestimos = async (req, res) => {
  try {
    const { page = 1, limit = 50, status } = req.query;
    const offset = (page - 1) * limit;

    let whereConditions = ['1=1'];
    const binds = { offset, limit };

    if (status) {
      whereConditions.push('e.status_emprestimo = :status');
      binds.status = status;
    }

    const whereClause = whereConditions.join(' AND ');

    const query = `
      SELECT e.*, 
             us.nome as unidade_solicitante_nome,
             uc.nome as unidade_cedente_nome,
             em.marca, em.modelo, em.tipo_equipamento
      FROM emprestimo e
      JOIN unidade_sanitaria us ON e.unidade_solicitante = us.codigo_unidade
      JOIN unidade_sanitaria uc ON e.unidade_cedente = uc.codigo_unidade
      JOIN equipamento_medico em ON e.num_serie_equipamento = em.numero_serie
      WHERE ${whereClause}
      ORDER BY e.data_criacao DESC
      OFFSET :offset ROWS FETCH NEXT :limit ROWS ONLY
    `;

    const result = await executeQuery(query, binds);
    res.json({ success: true, data: result.rows });
  } catch (error) {
    console.error('Erro ao buscar empréstimos:', error);
    res.status(500).json({ success: false, message: 'Erro ao buscar empréstimos' });
  }
};

// ✅ POST /api/emprestimos - Criar empréstimo
const createEmprestimo = async (req, res) => {
  try {
    const {
      num_serie_equipamento, unidade_solicitante, unidade_cedente,
      data_inicio_prev, data_fim_prev, responsavel_solicitacao,
      motivo_necessidade, condicoes_transporte, seguro_aplicavel
    } = req.body;

    const query = `
      INSERT INTO emprestimo (
        id_emprestimo, num_serie_equipamento, unidade_solicitante, unidade_cedente,
        data_inicio_prev, data_fim_prev, responsavel_solicitacao,
        motivo_necessidade, condicoes_transporte, seguro_aplicavel, status_emprestimo
      ) VALUES (
        seq_emprestimo.NEXTVAL, :num_serie_equipamento, :unidade_solicitante, :unidade_cedente,
        TO_DATE(:data_inicio_prev, 'YYYY-MM-DD'), TO_DATE(:data_fim_prev, 'YYYY-MM-DD'), :responsavel_solicitacao,
        :motivo_necessidade, :condicoes_transporte, :seguro_aplicavel, 'Pendente'
      )
    `;

    await executeQuery(query, {
      num_serie_equipamento, unidade_solicitante, unidade_cedente,
      data_inicio_prev, data_fim_prev, responsavel_solicitacao,
      motivo_necessidade, condicoes_transporte, seguro_aplicavel
    });

    res.status(201).json({ success: true, message: 'Pedido de empréstimo criado com sucesso' });
  } catch (error) {
    console.error('Erro ao criar empréstimo:', error);
    res.status(500).json({ success: false, message: 'Erro ao criar pedido de empréstimo' });
  }
};

// ✅ PUT /api/emprestimos/:id/aprovar - Aprovar empréstimo
const aprovarEmprestimo = async (req, res) => {
  try {
    const { id } = req.params;
    const { aprovador } = req.body;

    const query = `
      UPDATE emprestimo 
      SET status_emprestimo = 'Aprovado', aprovador = :aprovador, data_inicio_real = SYSDATE
      WHERE id_emprestimo = :id
    `;

    await executeQuery(query, { aprovador, id });

    res.json({ success: true, message: 'Empréstimo aprovado com sucesso' });
  } catch (error) {
    console.error('Erro ao aprovar empréstimo:', error);
    res.status(500).json({ success: false, message: 'Erro ao aprovar empréstimo' });
  }
};

// ✅ PUT /api/emprestimos/:id/devolver - Devolver empréstimo
const devolverEmprestimo = async (req, res) => {
  try {
    const { id } = req.params;

    const query = `
      UPDATE emprestimo 
      SET status_emprestimo = 'Devolvido', data_fim_real = SYSDATE
      WHERE id_emprestimo = :id
    `;

    await executeQuery(query, { id });

    res.json({ success: true, message: 'Empréstimo devolvido com sucesso' });
  } catch (error) {
    console.error('Erro ao devolver empréstimo:', error);
    res.status(500).json({ success: false, message: 'Erro ao devolver empréstimo' });
  }
};

// ✅ ROTAS COMPLETAS
router.get('/', authenticateToken, getAllEmprestimos);
router.post('/', authenticateToken, createEmprestimo);
router.put('/:id/aprovar', authenticateToken, aprovarEmprestimo);
router.put('/:id/devolver', authenticateToken, devolverEmprestimo);

module.exports = router;