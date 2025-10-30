const { roles } = require('../config/auth');

const permissions = {
  [roles.ADMIN_CENTRAL]: [
    'gerir_usuarios', 'gerir_unidades', 'gerir_equipamentos', 
    'gerir_fornecedores', 'ver_relatorios_nacionais', 'configurar_sistema'
  ],
  [roles.DIRECAO_PROVINCIAL]: [
    'gerir_unidades_provincia', 'aprovar_emprestimos', 'alocar_equipamentos',
    'ver_relatorios_provincia', 'gerir_orcamentos_provincia'
  ],
  [roles.GESTOR_UNIDADE]: [
    'gerir_equipamentos_unidade', 'solicitar_emprestimos', 'registar_manutencoes',
    'ver_historico_unidade', 'controlar_orcamento_unidade'
  ],
  [roles.TECNICO_MANUTENCAO]: [
    'executar_manutencoes', 'registar_pecas', 'upload_fotos',
    'registar_medicoes', 'ver_cronogramas'
  ]
};

const requireRole = (allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Autenticação requerida'
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Acesso negado. Permissões insuficientes.'
      });
    }

    next();
  };
};

const hasPermission = (userRole, permission) => {
  const rolePermissions = permissions[userRole];
  return rolePermissions ? rolePermissions.includes(permission) : false;
};

module.exports = {
  requireRole,
  hasPermission,
  permissions
};