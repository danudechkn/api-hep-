// connect mysql db for models
import dotenv from "dotenv";
dotenv.config();
import { Sequelize, Dialect } from "sequelize";

const sequelize = new Sequelize(
  process.env.DB_NAME!, // project_anc
  process.env.DB_USER!, // root
  process.env.DB_PASS!, // (ว่าง)
  {
    host: process.env.DB_HOST, // 127.0.0.1
    dialect: process.env.DB_DIALECT as Dialect,
    port: Number(process.env.DB_PORT) || 3306,
    logging: false, // ปิด log query
  },
);

export default sequelize;
