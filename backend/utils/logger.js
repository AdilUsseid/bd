const fs = require('fs');
const path = require('path');

const logsDir = path.join(__dirname, '../logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

const logger = {
  // Log de informações gerais
  info(message, data = null) {
    const logEntry = {
      timestamp: new Date().toISOString(),
      level: 'INFO',
      message,
      data
    };
    
    this.writeToFile('info.log', logEntry);
    console.log(`[INFO] ${message}`, data ? JSON.stringify(data) : '');
  },

  // Log de erros
  error(message, error = null) {
    const logEntry = {
      timestamp: new Date().toISOString(),
      level: 'ERROR',
      message,
      error: error ? {
        message: error.message,
        stack: error.stack
      } : null
    };
    
    this.writeToFile('error.log', logEntry);
    console.error(`[ERROR] ${message}`, error ? error.stack : '');
  },

  // Log de ações do usuário
  audit(user, action, resource, details = null) {
    const logEntry = {
      timestamp: new Date().toISOString(),
      level: 'AUDIT',
      user: {
        id: user.id,
        username: user.username,
        role: user.role
      },
      action,
      resource,
      details
    };
    
    this.writeToFile('audit.log', logEntry);
    console.log(`[AUDIT] ${user.username} (${user.role}) ${action} ${resource}`);
  },

  // Escrever no ficheiro
  writeToFile(filename, logEntry) {
    const filePath = path.join(logsDir, filename);
    const logLine = JSON.stringify(logEntry) + '\n';
    
    fs.appendFile(filePath, logLine, (err) => {
      if (err) {
        console.error('Erro ao escrever no ficheiro de log:', err);
      }
    });
  }
};

module.exports = logger;