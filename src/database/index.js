import dotenv from 'dotenv';
dotenv.config(); 

import mysql from "mysql2/promise";

const db = {
  MYSQL_HOST: process.env.MYSQL_HOST,
  MYSQL_USER: process.env.MYSQL_USER,
  MYSQL_PASSWORD: process.env.MYSQL_PASSWORD,
  DB_NAME: process.env.DB_NAME,
};

let pool;

const connectDB = async () => {
  try {
    pool = mysql.createPool({
      host: db.MYSQL_HOST,
      user: db.MYSQL_USER,
      password: db.MYSQL_PASSWORD,
      database: db.DB_NAME,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
    });

    const connection = await pool.getConnection();
    console.log(`MySQL Connected -> Database: ${connection.config.database} -- Host: ${connection.config.host} -- Port: ${connection.config.port}`);
    connection.release();

    return pool;
  } catch (error) {
    console.error("MySQL Connection Error: ", error);
    process.exit(1);
  }
};

export { connectDB, pool, db };