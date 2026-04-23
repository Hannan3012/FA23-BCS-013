const express = require('express');
const cors = require('cors');
const app = express();
app.use(cors());
app.use(express.json());

let records = [];

app.get('/', (req, res) => res.json({ message: 'Heart Rate API Running', version: '1.0.0' }));
app.get('/api/health', (req, res) => res.json({ status: 'healthy', uptime: process.uptime() }));

app.post('/api/heartrate', (req, res) => {
  const { bpm } = req.body;
  if (!bpm) return res.status(400).json({ error: 'BPM required' });
  let status = 'Normal';
  if (bpm < 60) status = 'Bradycardia (Low)';
  else if (bpm > 100) status = 'Tachycardia (High)';
  const record = { bpm, status, timestamp: new Date() };
  records.push(record);
  if (records.length > 50) records.shift();
  res.json(record);
});

app.get('/api/heartrate/history', (req, res) => res.json([...records].reverse().slice(0, 20)));

app.get('/api/heartrate/stats', (req, res) => {
  if (!records.length) return res.json({ avg: 0, min: 0, max: 0, count: 0 });
  const bpms = records.map(r => r.bpm);
  res.json({
    avg: Math.round(bpms.reduce((a, b) => a + b, 0) / bpms.length),
    min: Math.min(...bpms), max: Math.max(...bpms), count: records.length
  });
});

app.listen(5000, () => console.log('Server on port 5000'));
