// connect mysql db for models
import dotenv from "dotenv";
dotenv.config();
import { Sequelize } from "@sequelize/core";
import { MySqlDialect } from "@sequelize/mysql";

const sequelize = new Sequelize({
  database: process.env.DB_NAME!, // project_anc
  user: process.env.DB_USER!, // root
  password: process.env.DB_PASS!, // (ว่าง)

  host: process.env.DB_HOST, // 127.0.0.1
  dialect: MySqlDialect,
  port: Number(process.env.DB_PORT) || 3306,
  logging: false, // ปิด log query
});

export default sequelize;
