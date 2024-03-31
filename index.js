const axios = require('axios');
const cheerio = require('cheerio');
const express = require('express');
const fs = require('fs');

const app = express();
const port = 3000;

function formatDragonName(name) {
  // Replace spaces with hyphens
  return name.replace(/\s+/g, '-');
}

function downloadImage(url, path) {
  return axios({
    url,
    responseType: 'stream',
  }).then(response => {
    return new Promise((resolve, reject) => {
      response.data.pipe(fs.createWriteStream(path))
        .on('finish', () => resolve())
        .on('error', e => reject(e));
    });
  });
}

app.get('/test', (req, res) => {
  const dragonName = formatDragonName(req.query.drag);

  if (!dragonName) {
    return res.status(400).json({ error: 'Invalid dragon name.' });
  }

  const url = `https://www.ditlep.com/dragons/${dragonName}-dragon`;

  axios.get(url)
    .then((response) => {
      const html = response.data;
      const $ = cheerio.load(html);

      const imageUrl = $("meta[property='og:image']").attr('content');

      if (imageUrl) {
        const filename = `cache/${dragonName}.jpg`;

        downloadImage(imageUrl, filename)
          .then(() => {
            res.set('Content-Type', 'image/jpeg');
            fs.createReadStream(filename).pipe(res);
          })
          .catch((error) => {
            console.error(error);
            res.status(500).json({ error: 'Internal Server Error' });
          });
      } else {
        res.json({ imageUrl: 'Image URL not found in script tag.' });
      }
    })
    .catch((error) => {
      console.error(error);
      res.status(500).json({ error: 'Internal Server Error' });
    });
});

app.listen(port, () => {
  console.log(`Server listening at http://localhost:${port}`);
});
