/**
 * Application entry point. Composes HTTP server, middleware, and routes.
 * Dependencies are wired here; business logic lives in services/repositories (Dependency Inversion).
 */
const http = require('http');
const express = require('express');
const cors = require('cors');
const config = require('./config');
const logger = require('./utils/logger');
const { connect } = require('./database/connection');
const { seedAdmin } = require('./database/seedAdmin');
const routes = require('./routes');
const requestLogger = require('./middleware/requestLogger');
const errorHandler = require('./middleware/errorHandler');
const { getIo } = require('./socket/socket.handler');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./config/swagger');

const app = express();
const server = http.createServer(app);

app.use(cors());
app.use(express.json());
app.use(requestLogger);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, { explorer: true }));
app.use('/api', routes);
app.use((req, res) => res.status(404).json({ error: 'Not found' }));
app.use(errorHandler);

async function start() {
  await connect();
  await seedAdmin();
  getIo(server);
  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      logger.error(`Port ${config.port} is already in use. Run: lsof -ti :${config.port} | xargs kill -9`);
    } else {
      logger.error('Server error', { error: err.message });
    }
    process.exit(1);
  });
  server.listen(config.port, () => {
    logger.info('Server listening', { port: config.port, env: config.nodeEnv });
  });
}

start().catch((err) => {
  logger.error('Startup failed', { error: err.message });
  process.exit(1);
});
