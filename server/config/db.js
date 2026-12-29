const mysql = require('mysql2/promise');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config(); // fallback default

const poolConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'spk_guru_wp',
  port: parseInt(process.env.DB_PORT || '3306', 10),
  waitForConnections: true,
  connectionLimit: process.env.VERCEL ? 2 : 10,
  queueLimit: 0,
  decimalNumbers: true
};

// Aktifkan SSL opsional untuk database MySQL cloud (Aiven, TiDB, Railway, dll.)
if (process.env.DB_SSL === 'true' || process.env.DB_SSL === '1') {
  poolConfig.ssl = {
    rejectUnauthorized: process.env.DB_SSL_REJECT_UNAUTHORIZED !== 'false'
  };
}

const pool = mysql.createPool(poolConfig);

// Test koneksi database saat inisialisasi (hanya di luar serverless)
if (!process.env.VERCEL) {
  (async () => {
    try {
      const connection = await pool.getConnection();
      console.log(`[Database] Terhubung ke MySQL server (${process.env.DB_NAME || 'spk_guru_wp'})`);
      connection.release();
    } catch (error) {
      console.warn(`[Database Warning] Belum terhubung ke MySQL: ${error.message}`);
      console.warn(`[Petunjuk] Pastikan MySQL di XAMPP / phpMyAdmin aktif dan database 'spk_guru_wp' sudah diimpor dari file 'database.sql'.`);
    }
  })();
}

module.exports = pool;
