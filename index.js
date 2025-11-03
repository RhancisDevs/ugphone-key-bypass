const path = require('path');
const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.static(path.join(__dirname)));

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/uptime', (req, res) => {
  res.send("uptime!")
})

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
