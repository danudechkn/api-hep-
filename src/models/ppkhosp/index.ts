import fs from "fs";
import path from "path";
import dotenv from "dotenv";
dotenv.config();
import { Sequelize, Model, ModelStatic } from "@sequelize/core";
import { MySqlDialect } from "@sequelize/mysql";
import { PostgresDialect } from "@sequelize/postgres";
import { logger } from "@/utils/logger.util";
import { Pat } from "./pat";
import { PatAdmit } from "./pat_admit";
import { PatAddress } from "./pat_address";
import { Addressname } from "./addressname";
import { Location } from "./location";
import { Coveragecode } from "./coveragecode";
import { DoctorName } from "./doctor_name";
import { BbBloodgroup } from "./bb_bloodgroup";
import { PatDrugallergy } from "./pat_drugallergy";

const basename = path.basename(__filename);
const env = process.env.NODE_ENV || "development";

// 1. ดึงค่า Config สำหรับฐานข้อมูล ppkhosp
const rawConfig = require(
  path.resolve(__dirname, "..", "..", "config", "config_ppkhosp"),
);
const config = rawConfig.default ? rawConfig.default[env] : rawConfig[env];

// ตรวจสอบ Dialect (MySQL vs Postgres)
const isPostgres =
  String(config?.dialect || "")
    .toLowerCase()
    .includes("postgres") ||
  String(process.env.DBPPK_DIALECT || "")
    .toLowerCase()
    .includes("postgres");

const dialectClass = isPostgres ? PostgresDialect : MySqlDialect;
const defaultPort = isPostgres ? 5432 : 3306;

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
  logging:
    config.logging !== false && env !== "production"
      ? (sql: string) => logger.debug({ sql }, "ppkhosp SQL")
      : false,
  ...(config.dialectOptions?.ssl
    ? {
        ssl: {
          rejectUnauthorized:
            config.dialectOptions.ssl.rejectUnauthorized ?? false,
        },
      }
    : {}),
} as any);

// 4. ผูกความสัมพันธ์ระหว่าง Models (Associations)
Pat.hasMany(PatAdmit, {
  foreignKey: "hn",
  sourceKey: "hn",
  as: "patAdmits",
  inverse: {
    as: "pat",
  },
});

Pat.hasMany(PatAddress, {
  foreignKey: "hn",
  sourceKey: "hn",
  as: "patAddresses",
  inverse: {
    as: "pat",
  },
});

PatAddress.belongsTo(Addressname, {
  foreignKey: "tambon",
  targetKey: "addresscode",
  as: "tambonInfo",
  inverse: {
    as: "tambonAddresses",
    type: "hasMany",
  },
});

PatAddress.belongsTo(Addressname, {
  foreignKey: "amphur",
  targetKey: "addresscode",
  as: "amphurInfo",
  inverse: {
    as: "amphurAddresses",
    type: "hasMany",
  },
});

PatAddress.belongsTo(Addressname, {
  foreignKey: "province",
  targetKey: "addresscode",
  as: "provinceInfo",
  inverse: {
    as: "provinceAddresses",
    type: "hasMany",
  },
});

Pat.belongsTo(BbBloodgroup, {
  foreignKey: "bloodgroup",
  targetKey: "groupcode",
  as: "bloodGroupInfo",
  inverse: {
    as: "pats",
    type: "hasMany",
  },
});

Pat.hasMany(PatDrugallergy, {
  foreignKey: "hn",
  sourceKey: "hn",
  as: "drugAllergies",
  inverse: {
    as: "pat",
  },
});

PatAdmit.belongsTo(Location, {
  foreignKey: "presentlocationid",
  targetKey: "id",
  as: "presentWard",
  inverse: {
    as: "presentAdmits",
    type: "hasMany",
  },
});

PatAdmit.belongsTo(Location, {
  foreignKey: "tolocationid",
  targetKey: "id",
  as: "admitWard",
  inverse: {
    as: "toAdmits",
    type: "hasMany",
  },
});

PatAdmit.belongsTo(Coveragecode, {
  foreignKey: "coveragecode",
  targetKey: "coveragecode",
  as: "coverageInfo",
  inverse: {
    as: "patAdmits",
    type: "hasMany",
  },
});

PatAdmit.belongsTo(DoctorName, {
  foreignKey: "admitdoctorid",
  targetKey: "doctorid",
  as: "admitDoctor",
  inverse: {
    as: "patAdmits",
    type: "hasMany",
  },
});

export { sequelize, Sequelize };
export * from "./pat";
export * from "./pat_admit";
export * from "./pat_address";
export * from "./addressname";
export * from "./location";
export * from "./coveragecode";
export * from "./doctor_name";
export * from "./bb_bloodgroup";
export * from "./pat_drugallergy";
// export * from "./opd_option";
export default sequelize;
