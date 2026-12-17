import express from 'express';
import { fileURLToPath } from 'node:url';

const app = express();
const port = Number(process.env.PORT || 3000);
const publicDirectory = fileURLToPath(new URL('./public/', import.meta.url));

const advice = {
  saved: 'Choose a season and estimate how many days you need.',
  planned: 'Check your transport and accommodation dates.',
  visited: 'Update the stay length to match your trip.'
};

app.get('/api/health', (req, res) => res.json({status: 'ok'}));
app.get('/api/version', (req, res) => res.json({version: '1.0.0'}));

app.get('/api/info', (req, res) => {
  res.json({
    application: 'Waymark',
    runtime: 'Node.js',
    framework: 'Express',
    storage: 'localStorage',
    status: 'online'
  });
});

app.get('/api/stages/:status', (req, res) => {
  const status = req.params.status;
  if (!Object.hasOwn(advice, status)) {
    return res.status(404).json({error: 'Unknown travel stage.'});
  }
  res.json({status, advice: advice[status]});
});

// API errors are JSON; a missing static asset is a separate text response.
app.use('/api', (req, res) => res.status(404).json({error: 'Unknown API endpoint.'}));
app.use(express.static(publicDirectory));
app.use((req, res) => res.status(404).type('text').send('File not found.'));

const server = app.listen(port, '127.0.0.1', error => {
  if (error) {
    console.error('Could not start Waymark:', error.message);
    process.exitCode = 1;
    return;
  }
  console.log(`Waymark: http://127.0.0.1:${server.address().port}`);
});
