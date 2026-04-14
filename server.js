const path = require('path');
const express = require('express');

const app = express();
const PORT = process.env.PORT || 8080;

app.use(express.static(path.join(__dirname, 'public')));
app.use('/src', express.static(path.join(__dirname, 'src')));
app.use('/vendor', express.static(path.join(__dirname, 'node_modules/three/build')));

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', project: 'Rockett' });
});

app.listen(PORT, () => {
  console.log('Rockett placeholder listening on port ' + PORT);
});
