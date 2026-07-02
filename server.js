// AutoSEO Metrics API — lightweight read-only service for the InkaAdmin dashboard.
// Serves live SEO content/keyword/crawler metrics without the full NestJS+Postgres stack.
const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 4000;

// CORS — allow the InkaAdmin dashboard (and local dev) to fetch metrics.
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

const data = JSON.parse(fs.readFileSync(path.join(__dirname, 'data.json'), 'utf8'));

app.get('/', (_req, res) => {
  res.json({ service: 'autoseo-metrics-api', status: 'ok', endpoints: [
    '/projects/:id/content',
    '/projects/:id/keywords',
    '/projects/:id/crawler/status',
  ] });
});

app.get('/health', (_req, res) => res.json({ status: 'ok' }));

// Articles — matches the shape AutoSEO.tsx expects: { data: Article[] }
app.get('/projects/:id/content', (req, res) => {
  const limit = parseInt(req.query.limit, 10) || 100;
  res.json({ data: data.articles.slice(0, limit) });
});

// Keywords — { data: [{ term, avgRank }] }
app.get('/projects/:id/keywords', (req, res) => {
  const limit = parseInt(req.query.limit, 10) || 100;
  res.json({ data: data.keywords.slice(0, limit) });
});

// Crawler status — { totalPages, lastCrawl, status }
app.get('/projects/:id/crawler/status', (_req, res) => {
  res.json(data.crawler);
});

app.listen(PORT, () => console.log(`AutoSEO Metrics API listening on :${PORT}`));
