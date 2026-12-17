// Mock API server using json-server
// Serves the Clock API under a namespaced path.
const jsonServer = require('json-server');

const server = jsonServer.create();
const middlewares = jsonServer.defaults({
  logger: true,
  noCors: false
});

server.use(middlewares);
server.use(jsonServer.bodyParser);

// Clock subsystem health check
server.get('/clock/health', (req, res) => {
  res.status(200).json({
    status: 'UP',
    subsystem: 'Clock',
    timestamp: new Date().toISOString()
  });
});

// Clock API - returns fixed timestamp
server.get('/clock/api/time', (req, res) => {
  res.status(200).json({
    time: '2024-01-15T10:30:00.000Z'
  });
});

const port = 9000;
server.listen(port, () => {
  console.log(`Mock API Server running on http://localhost:${port}`);
  console.log(`Clock Health: http://localhost:${port}/clock/health`);
  console.log(`Clock API: http://localhost:${port}/clock/api/time`);
});
