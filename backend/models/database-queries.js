// Queries complexas para relatórios e análises
const complexQueries = {
  // Relatório de equipamentos por unidade
  equipamentosPorUnidade: `
    SELECT 
      us.nome as unidade,
      us.tipo_unidade,
      COUNT(em.numero_serie) as total_equipamentos,
      SUM(em.valor_compra) as valor_total,
      AVG(em.depreciacao_calculada) as depreciacao_media
    FROM equipamento_medico em
    JOIN unidade_sanitaria us ON em.codigo_unidade_atual = us.codigo_unidade
    WHERE us.ativo = 'S'
    GROUP BY us.nome, us.tipo_unidade
    ORDER BY total_equipamentos DESC
  `,

  // Manutenções pendentes
  manutencoesPendentes: `
    SELECT 
      m.*,
      em.marca,
      em.modelo,
      em.tipo_equipamento,
      us.nome as unidade_nome
    FROM manutencao m
    JOIN equipamento_medico em ON m.num_serie_equipamento = em.numero_serie
    JOIN unidade_sanitaria us ON em.codigo_unidade_atual = us.codigo_unidade
    WHERE m.status_manutencao IN ('Agendada', 'Em Execução')
    ORDER BY m.data_programada
  `,

  // Garantias a expirar (próximos 30 dias)
  garantiasExpirando: `
    SELECT 
      g.*,
      em.marca,
      em.modelo,
      em.tipo_equipamento,
      us.nome as unidade_nome
    FROM garantia g
    JOIN equipamento_medico em ON g.num_serie_equipamento = em.numero_serie
    JOIN unidade_sanitaria us ON em.codigo_unidade_atual = us.codigo_unidade
    WHERE g.ativa = 'S' 
      AND g.data_fim BETWEEN SYSDATE AND SYSDATE + 30
    ORDER BY g.data_fim
  `,

  // Empréstimos ativos
  emprestimosAtivos: `
    SELECT 
      e.*,
      em.marca,
      em.modelo,
      us.nome as unidade_solicitante_nome,
      uc.nome as unidade_cedente_nome
    FROM emprestimo e
    JOIN equipamento_medico em ON e.num_serie_equipamento = em.numero_serie
    JOIN unidade_sanitaria us ON e.unidade_solicitante = us.codigo_unidade
    JOIN unidade_sanitaria uc ON e.unidade_cedente = uc.codigo_unidade
    WHERE e.status_emprestimo = 'Aprovado'
      AND e.data_fim_real IS NULL
    ORDER BY e.data_fim_prev
  `
};

module.exports = complexQueries;