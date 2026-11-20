import fs from "fs";
import path from "path";
import dotenv from "dotenv";
dotenv.config();
import { Sequelize, Model, ModelStatic } from "@sequelize/core";
import { MySqlDialect } from "@sequelize/mysql";
import { PostgresDialect } from "@sequelize/postgres";

const basename = path.basename(__filename);
const env = process.env.NODE_ENV || "development";

// 1. ดึงค่า Config สำหรับฐานข้อมูล central_user
const rawConfig = require(
  path.resolve(__dirname, "..", "..", "config", "config"),
);
const config = rawConfig.default ? rawConfig.default[env] : rawConfig[env];

// ตรวจสอบ Dialect (MySQL vs Postgres)
const isPostgres =
  String(config?.dialect || "")
    .toLowerCase()
    .includes("postgres") ||
  String(process.env.DBUSER_DIALECT || "")
    .toLowerCase()
    .includes("postgres");

const dialectClass = isPostgres ? PostgresDialect : MySqlDialect;
const defaultPort = isPostgres ? 5432 : 3308;

// 2. ค้นหาและโหลดคลาสโมเดลทั้งหมดในโฟลเดอร์นี้แบบอัตโนมัติ
const models: ModelStatic[] = [];

fs.readdirSync(__dirname)
  .filter((file) => {
    return (
      file.indexOf(".") !== 0 &&
      file !== basename &&
      (file.endsWith(".ts") || file.endsWith(".js")) &&
      !file.endsWith(".d.ts") &&
      !file.endsWith(".test.ts") &&
      !file.endsWith(".test.js")
    );
  })
  .forEach((file) => {
    const modelModule = require(path.join(__dirname, file));
    // ดึงค่าที่เป็นคลาสออกมา (รองรับทั้ง export default คลาส และ export { คลาส })
    const modelClass = modelModule.default || Object.values(modelModule)[0];

    // ตรวจสอบว่าเป็นคลาสที่สืบทอดมาจาก Model ของ Sequelize หรือไม่ก่อนดึงเข้าอาร์เรย์
    if (
      modelClass &&
      typeof modelClass === "function" &&
      modelClass.prototype instanceof Model
    ) {
      models.push(modelClass);
    }
  });

// 3. เริ่มต้นสร้างอินสแตนซ์ Sequelize v7 ร่วมกับโมเดลทั้งหมดที่ค้นพบ
const sequelize = new Sequelize({
  dialect: dialectClass as any,
  database: config.database,
  user: config.username,
  password: config.password,
  host: config.host,
  port: Number(config.port) || defaultPort,
  models: models,
  logging: config.logging !== false ? console.log : false,
  ...(config.dialectOptions?.ssl
    ? {
        ssl: {
          rejectUnauthorized:
            config.dialectOptions.ssl.rejectUnauthorized ?? false,
        },
      }
    : {}),
} as any);

export { sequelize, Sequelize };

// ex ===================================

// export { sequelize, Sequelize, dbppk };
// export * from "./appoint_form";
// export * from "./appoint_formimage";
// export * from "./location";
// export * from "./pat";
// export * from "./pat_appoint";
// export * from "./v_patient_is";
// export * from "./app_person";
// export * from "./app_config";
// export * from "./app_user";
// export * from "./doctor_name";
// export * from "./app_personfunctionalunit";
// export default dbppk;
