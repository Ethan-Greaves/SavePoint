import express from 'express';

const app = express();
const port = Number(process.env.PORT ?? 8080);

app.get('/', (_req, res) => {
   res.json({
      message: 'Welcome to SavePoint API',
      status: 'running',
   });
});

app.listen(port, () => {
   console.log(`SavePoint API listening on http://localhost:${port}`);
});
