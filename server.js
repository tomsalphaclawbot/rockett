const express = require('express');

const app = express();
const PORT = process.env.PORT || 8080;

app.get('/', (_req, res) => {
  res.json({
    project: 'rockett',
    ok: true,
    message: 'Hello from rockett'
  });
});

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.listen(PORT, () => {
  console.log('rockett listening on port ' + PORT);
});
