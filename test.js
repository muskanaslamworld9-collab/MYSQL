const mysql = require('mysql2');

console.log('Testing database connection...');

const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: 'muskan@2026@',  // ← PUT YOUR PASSWORD HERE IF YOU HAVE ONE
  database: 'erras'
});

db.connect((err) => {
  if (err) {
    console.error('❌ Connection FAILED:', err.message);
    process.exit(1);
  }
  
  console.log('✅ Connected! Checking data...');
  
  // Check each table
  db.query('SELECT COUNT(*) as total FROM ASSISTANCE_REQUEST', (err, results) => {
    console.log('📋 ASSISTANCE_REQUEST:', results[0].total, 'rows');
  });
  
  db.query('SELECT COUNT(*) as total FROM EMERGENCY_EVENT', (err, results) => {
    console.log('🚨 EMERGENCY_EVENT:', results[0].total, 'rows');
  });
  
  db.query('SELECT COUNT(*) as total FROM RESPONSE_VOLUNTEER', (err, results) => {
    console.log('👥 RESPONSE_VOLUNTEER:', results[0].total, 'rows');
    
    // Exit after checking
    setTimeout(() => {
      db.end();
      process.exit(0);
    }, 1000);
  });
});