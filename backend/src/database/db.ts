import { drizzle } from 'drizzle-orm/mysql2';
import mysql from 'mysql2/promise';
import * as schema from './schema/schema';

// Cria a conexão com o MySQL que você instalou
export const connection = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: '123456', // Sua senha do MySQL
  database: 'reveworks',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

export const db = drizzle(connection, { schema, mode: 'default' });