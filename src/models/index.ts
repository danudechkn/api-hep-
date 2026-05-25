"use strict";

import fs from "fs";
import path from "path";
import { Sequelize } from "@sequelize/core";
import { MySqlDialect } from "@sequelize/mysql"; // ปรับเป็น PostgresDialect หรือ SqliteDialect ตามที่คุณใช้งานจริง

const basename = path.basename(__filename);
const env = process.env.NODE_ENV || "development";

// 1. ดึงค่า Config
const rawConfig = require(path.resolve(__dirname, "..", "config", "config"));
const config = rawConfig.default ? rawConfig.default[env] : rawConfig[env];

// 2. ค้นหาและโหลดคลาสโมเดลทั้งหมดในโฟลเดอร์นี้แบบอัตโนมัติ
const models: any[] = [];

fs.readdirSync(__dirname)
  .filter((file) => {
    return (
      file.indexOf(".") !== 0 &&
      file !== basename &&
      (file.slice(-3) === ".js" || file.slice(-3) === ".ts") &&
      file.indexOf(".test.js") === -1 &&
      file.indexOf(".test.ts") === -1
    );
  })
  .forEach((file) => {
    const modelModule = require(path.join(__dirname, file));
    // ดึงค่าที่เป็นคลาสออกมา (รองรับทั้ง export default คลาส และ export คลาสตรงๆ)
    const modelClass = modelModule.default || Object.values(modelModule)[0];

    // ตรวจสอบว่าเป็นคลาสที่สืบทอดมาจาก Model ของ Sequelize หรือไม่ก่อนดึงเข้าอาร์เรย์
    if (
      modelClass &&
      typeof modelClass === "function" &&
      modelClass.prototype instanceof Object
    ) {
      models.push(modelClass);
    }
  });

// 3. เริ่มต้นสร้างอินสแตนซ์ Sequelize v7 ร่วมกับโมเดลทั้งหมดที่ค้นพบ
const sequelize = new Sequelize({
  dialect: MySqlDialect, // กำหนดคลาสไดอะเล็กต์ตามเวอร์ชัน 7
  database: config.database,
  user: config.username,
  password: config.password,
  host: config.host,
  port: Number(config.port) || 3306,
  models: models, // ส่งอาร์เรย์ของโมเดลทั้งหมดเข้าไปลงทะเบียนที่นี่
  logging: config.logging !== false ? console.log : false,
});

export { sequelize, Sequelize };
