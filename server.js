const express = require('express');
const mysql = require('mysql2');
const path = require('path');

const app = express();
app.use(express.static('public'));
app.use(express.json());

// Connect to database
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: 'muskan@2026@',
  database: 'erras',
  multipleStatements: true
});

db.connect((err) => {
  if (err) {
    console.error('❌ MySQL Error:', err.message);
  } else {
    console.log('✅ Connected to erras database');
  }
});

// ==================== ALL API ENDPOINTS ====================

// Dashboard Stats
app.get('/api/dashboard/stats', (req, res) => {
  const queries = {
    total_requests: 'SELECT COUNT(*) as c FROM ASSISTANCE_REQUEST',
    new_requests: 'SELECT COUNT(*) as c FROM ASSISTANCE_REQUEST WHERE Status = "NEW"',
    in_progress: 'SELECT COUNT(*) as c FROM ASSISTANCE_REQUEST WHERE Status = "IN_PROGRESS"',
    resolved: 'SELECT COUNT(*) as c FROM ASSISTANCE_REQUEST WHERE Status = "RESOLVED"',
    closed: 'SELECT COUNT(*) as c FROM ASSISTANCE_REQUEST WHERE Status = "CLOSED"',
    active_events: 'SELECT COUNT(*) as c FROM EMERGENCY_EVENT WHERE Status = "ACTIVE"',
    critical_events: 'SELECT COUNT(*) as c FROM EMERGENCY_EVENT WHERE ImpactLevel = "CRITICAL"',
    total_volunteers: 'SELECT COUNT(*) as c FROM RESPONSE_VOLUNTEER',
    available_volunteers: 'SELECT COUNT(*) as c FROM RESPONSE_VOLUNTEER WHERE AvailabilityStatus = "AVAILABLE"',
    active_missions: 'SELECT COUNT(*) as c FROM RESPONSE_MISSION WHERE Status = "IN_PROGRESS"',
    low_stock_items: 'SELECT COUNT(*) as c FROM WAREHOUSE_INVENTORY WHERE MinStockAlert = 1',
    pending_alerts: 'SELECT COUNT(*) as c FROM ALERT_QUEUE WHERE Status = "PENDING"'
  };
  
  let results = {};
  let completed = 0;
  let keys = Object.keys(queries);
  
  keys.forEach(key => {
    db.query(queries[key], (err, rows) => {
      if (err) {
        console.log(`Error in ${key}:`, err.message);
        results[key] = 0;
      } else {
        results[key] = rows[0].c;
      }
      completed++;
      if (completed === keys.length) {
        res.json(results);
      }
    });
  });
});

// Requests
app.get('/api/requests', (req, res) => {
  db.query('SELECT * FROM ASSISTANCE_REQUEST ORDER BY RequestID DESC LIMIT 100', (err, rows) => {
    if (err) { console.log('Requests error:', err.message); res.json([]); }
    else { res.json(rows); }
  });
});

// Events
app.get('/api/events', (req, res) => {
  db.query('SELECT * FROM EMERGENCY_EVENT ORDER BY EventID DESC LIMIT 100', (err, rows) => {
    if (err) { console.log('Events error:', err.message); res.json([]); }
    else { res.json(rows); }
  });
});

// Volunteers
app.get('/api/volunteers', (req, res) => {
  db.query('SELECT * FROM RESPONSE_VOLUNTEER ORDER BY VolunteerID DESC LIMIT 100', (err, rows) => {
    if (err) { console.log('Volunteers error:', err.message); res.json([]); }
    else { res.json(rows); }
  });
});

// Missions
app.get('/api/missions', (req, res) => {
  db.query('SELECT * FROM RESPONSE_MISSION ORDER BY MissionID DESC LIMIT 100', (err, rows) => {
    if (err) { console.log('Missions error:', err.message); res.json([]); }
    else { console.log('Missions loaded:', rows.length); res.json(rows); }
  });
});

// Supply
app.get('/api/supply', (req, res) => {
  db.query(`
    SELECT wi.*, sc.ItemName, sc.Category, sc.UnitCostPKR 
    FROM WAREHOUSE_INVENTORY wi 
    JOIN SUPPLY_CATALOG sc ON wi.ItemID = sc.ItemID 
    ORDER BY wi.QuantityAvailable ASC 
    LIMIT 100
  `, (err, rows) => {
    if (err) { console.log('Supply error:', err.message); res.json([]); }
    else { res.json(rows); }
  });
});

// Alerts
app.get('/api/alerts', (req, res) => {
  db.query('SELECT * FROM ALERT_QUEUE ORDER BY AlertID DESC LIMIT 50', (err, rows) => {
    if (err) { console.log('Alerts error:', err.message); res.json([]); }
    else { res.json(rows); }
  });
});

// ==================== CHARTS ====================

app.get('/api/charts/requests-by-category', (req, res) => {
  db.query('SELECT RequestCategory, COUNT(*) as count FROM ASSISTANCE_REQUEST GROUP BY RequestCategory', (err, rows) => {
    if (err) res.json([]);
    else res.json(rows);
  });
});

app.get('/api/charts/requests-by-status', (req, res) => {
  db.query('SELECT Status, COUNT(*) as count FROM ASSISTANCE_REQUEST GROUP BY Status', (err, rows) => {
    if (err) res.json([]);
    else res.json(rows);
  });
});

app.get('/api/charts/volunteers-by-province', (req, res) => {
  db.query('SELECT Province, COUNT(*) as total, SUM(AvailabilityStatus = "AVAILABLE") as available FROM RESPONSE_VOLUNTEER GROUP BY Province', (err, rows) => {
    if (err) res.json([]);
    else res.json(rows);
  });
});

app.get('/api/charts/events-by-category', (req, res) => {
  db.query('SELECT EventCategory, COUNT(*) as count FROM EMERGENCY_EVENT GROUP BY EventCategory', (err, rows) => {
    if (err) res.json([]);
    else res.json(rows);
  });
});

// Serve frontend
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`🚀 ERRAS Dashboard: http://localhost:${PORT}`);
});