const path = require('path');
const express = require('express');

const app = express();
const PORT = process.env.PORT || 8080;

app.use(express.static(path.join(__dirname, 'public')));

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', project: 'Rockett' });
});

app.listen(PORT, () => {
  console.log('Rockett placeholder listening on port ' + PORT);
});
