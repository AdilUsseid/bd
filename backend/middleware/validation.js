const { body, validationResult } = require('express-validator');

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Dados de entrada inválidos',
      errors: errors.array()
    });
  }
  next();
};

// Validações para equipamentos
const validateEquipamento = [
  body('numero_serie').isNumeric().withMessage('Número de série deve ser numérico'),
  body('marca').notEmpty().withMessage('Marca é obrigatória'),
  body('modelo').notEmpty().withMessage('Modelo é obrigatório'),
  body('tipo_equipamento').notEmpty().withMessage('Tipo de equipamento é obrigatório'),
  body('data_aquisicao').isDate().withMessage('Data de aquisição deve ser uma data válida'),
  body('valor_compra').isNumeric().withMessage('Valor de compra deve ser numérico'),
  handleValidationErrors
];

// Validações para manutenções
const validateManutencao = [
  body('num_serie_equipamento').isNumeric().withMessage('Número de série deve ser numérico'),
  body('tipo_manutencao').isIn(['Preventiva', 'Corretiva']).withMessage('Tipo de manutenção inválido'),
  body('data_programada').isDate().withMessage('Data programada deve ser uma data válida'),
  body('tecnico_responsavel').notEmpty().withMessage('Técnico responsável é obrigatório'),
  handleValidationErrors
];

// Validações para empréstimos
const validateEmprestimo = [
  body('num_serie_equipamento').isNumeric().withMessage('Número de série deve ser numérico'),
  body('unidade_solicitante').isNumeric().withMessage('Unidade solicitante deve ser numérica'),
  body('unidade_cedente').isNumeric().withMessage('Unidade cedente deve ser numérica'),
  body('data_inicio_prev').isDate().withMessage('Data de início prevista deve ser uma data válida'),
  body('data_fim_prev').isDate().withMessage('Data de fim prevista deve ser uma data válida'),
  handleValidationErrors
];

// Validações para login
const validateLogin = [
  body('username').notEmpty().withMessage('Username é obrigatório'),
  body('password').isLength({ min: 6 }).withMessage('Password deve ter pelo menos 6 caracteres'),
  handleValidationErrors
];

module.exports = {
  validateEquipamento,
  validateManutencao,
  validateEmprestimo,
  validateLogin,
  handleValidationErrors
};