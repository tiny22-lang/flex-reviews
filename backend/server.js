// server.js
const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const MOCK_PATH = path.join(__dirname, 'mock-hostaway.json');
const APPROVALS_PATH = path.join(__dirname, 'approvals.json');

function readJSON(p){
  try { return JSON.parse(fs.readFileSync(p, 'utf8')); }
  catch(e){ return null; }
}

function writeJSON(p, obj){
  fs.writeFileSync(p, JSON.stringify(obj, null, 2), 'utf8');
}

function toISO(datetimeStr){
  if (!datetimeStr) return null;
  // Hostaway sample "2020-08-21 22:45:14"
  // replace the first space with 'T' and add Z to assume UTC for simplicity
  return new Date(datetimeStr.replace(' ', 'T') + 'Z').toISOString();
}

function normalizeReview(raw){
  let rating = null;
  if (typeof raw.rating === 'number') rating = raw.rating;
  else if (Array.isArray(raw.reviewCategory) && raw.reviewCategory.length){
    const sum = raw.reviewCategory.reduce((s, c) => s + (c.rating || 0), 0);
    rating = Math.round((sum / raw.reviewCategory.length) * 100) / 100;
  }

  return {
    id: raw.id,
    listingName: raw.listingName || 'Unknown listing',
    type: raw.type,
    status: raw.status,
    guestName: raw.guestName || '',
    submittedAt: toISO(raw.submittedAt),
    channel: 'hostaway',
    rating,
    ratingStars: rating !== null ? Math.round((rating/2) * 100) / 100 : null,
    categories: raw.reviewCategory || [],
    publicReview: raw.publicReview || '',
  };
}

// Ensure approvals file exists
if (!fs.existsSync(APPROVALS_PATH)) writeJSON(APPROVALS_PATH, { approved: [] });

app.get('/api/reviews/hostaway', (req, res) => {
  const raw = readJSON(MOCK_PATH);
  if (!raw) return res.status(500).json({ status: 'error', message: 'Mock data missing' });

  const approvals = readJSON(APPROVALS_PATH) || { approved: [] };
  const normalized = (raw.result || []).map(r => {
    const norm = normalizeReview(r);
    norm.approved = approvals.approved.includes(String(norm.id));
    return norm;
  });

  // Group by listingName
  const listingsMap = {};
  normalized.forEach(r => {
    const key = r.listingName;
    if (!listingsMap[key]) listingsMap[key] = { listingName: key, reviews: [] };
    listingsMap[key].reviews.push(r);
  });

  res.json({ status: 'ok', source: 'hostaway', listings: Object.values(listingsMap) });
});

// Toggle approval (POST body: { id: 7453, approve: true })
app.post('/api/reviews/approve', (req, res) => {
  const { id, approve } = req.body;
  if (!id || typeof approve !== 'boolean') return res.status(400).json({ status: 'error', message: 'id and approve required' });

  const approvals = readJSON(APPROVALS_PATH) || { approved: [] };
  const idStr = String(id);
  const idx = approvals.approved.indexOf(idStr);
  if (approve && idx === -1) approvals.approved.push(idStr);
  if (!approve && idx !== -1) approvals.approved.splice(idx, 1);

  writeJSON(APPROVALS_PATH, approvals);
  res.json({ status: 'ok', approved: approvals.approved });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));
