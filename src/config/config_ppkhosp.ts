import dotenv from "dotenv";
dotenv.config();

const dialect =
  (process.env.DBPPK_DIALECT?.toLowerCase().includes("mysql")
    ? "mysql"
    : process.env.DBPPK_DIALECT) || "mysql";

const configPpkhosp = {
  development: {
    username: process.env.DBPPK_USER || "root",
    password: process.env.DBPPK_PASS || "",
    database: process.env.DBPPK_NAME || "ppkhosp",
    host: process.env.DBPPK_HOST || "127.0.0.1",
    port: Number(process.env.PORTPPK || process.env.DBPPK_PORT) || 3306,
    dialect,
  },
  test: {
    username: process.env.DBPPK_USER || "root",
    password: process.env.DBPPK_PASS || "",
    database: process.env.DBPPK_NAME || "ppkhosp",
    host: process.env.DBPPK_HOST || "127.0.0.1",
    port: Number(process.env.PORTPPK || process.env.DBPPK_PORT) || 3306,
    dialect,
  },
  production: {
    username: process.env.DBPPK_USER,
    password: process.env.DBPPK_PASS,
    database: process.env.DBPPK_NAME,
    host: process.env.DBPPK_HOST,
    port: Number(process.env.PORTPPK || process.env.DBPPK_PORT) || 3306,
    dialect,
  },
};

export default configPpkhosp;
