// app.js (ou server.js)
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');

// Import database
const { initDatabase } = require('./config/database');

// Import routes
const authRoutes = require('./routes/auth');
const equipamentoRoutes = require('./routes/equipamentos');
const manutencaoRoutes = require('./routes/manutencoes');
const emprestimoRoutes = require('./routes/emprestimos');
const unidadeRoutes = require('./routes/unidades');
const relatorioRoutes = require('./routes/relatorios');
const testeRoutes = require('./routes/teste');

// ✅ Rotas públicas (SEM autenticação)
const publicRoutes = require('./routes/public');

const app = express();
const PORT = 5000;

// Security middleware
app.use(helmet());
app.use(compression());

// CORS
app.use(cors({
  origin: ['http://localhost:5500', 'http://localhost:3000', 'http://127.0.0.1:5500', 'http://localhost:8080', 'http://127.0.0.1:8080'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Logging
app.use(morgan('combined'));

// ✅ Rota raiz
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Sistema de Gestão de Equipamentos Médicos - API',
    version: '1.0.0',
    status: 'Online',
    database: 'Oracle',
    timestamp: new Date().toISOString()
  });
});

// ✅ Health check melhorado
app.get('/api/health', async (req, res) => {
  try {
    const { executeQuery } = require('./config/database');
    const result = await executeQuery('SELECT SYSDATE as current_time FROM DUAL');
    
    res.status(200).json({ 
      status: 'OK', 
      timestamp: new Date().toISOString(),
      oracle_time: result.rows[0].CURRENT_TIME,
      service: 'Sistema de Gestão de Equipamentos Médicos'
    });
  } catch (error) {
    res.status(500).json({ 
      status: 'ERROR', 
      message: 'Database connection failed',
      error: error.message 
    });
  }
});

// ✅ ROTAS PÚBLICAS (PRIMEIRO - SEM AUTENTICAÇÃO)
app.use('/api/public', publicRoutes);

// Rota de teste (sem autenticação)
app.use('/api/teste', testeRoutes);

// ✅ ROTAS DA API (COM AUTENTICAÇÃO)
app.use('/api/auth', authRoutes);
app.use('/api/equipamentos', equipamentoRoutes);
app.use('/api/manutencoes', manutencaoRoutes);
app.use('/api/emprestimos', emprestimoRoutes);
app.use('/api/unidades', unidadeRoutes);
app.use('/api/relatorios', relatorioRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({
    success: false,
    message: 'Erro interno do servidor',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// Start server
async function startServer() {
  try {
    await initDatabase();
    
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`🏥 System: Gestão de Equipamentos Médicos`);
      console.log(`🌐 API: http://localhost:${PORT}/api`);
      console.log(`❤️  Health: http://localhost:${PORT}/api/health`);
      console.log(`🔍 Debug: http://localhost:${PORT}/api/public/todos-usuarios`);
      console.log(`🧪 Teste: http://localhost:${PORT}/api/public/teste-conexao`);
      console.log(`📦 Inserir: http://localhost:${PORT}/api/public/inserir-equipamento`);
      console.log(`🗄️  Oracle: Conectado`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

startServer();

module.exports = app;