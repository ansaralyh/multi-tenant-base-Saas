const  pkg = require("pg");
const  dotenv = require("dotenv");

dotenv.config();

const { Pool } = pkg;

const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  ssl: false,
});

const query = (text, params) => pool.query(text, params);

module.exports = {
  pool,
  query,
};
