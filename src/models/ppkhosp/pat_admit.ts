import {
  DataTypes,
  Model,
  InferAttributes,
  InferCreationAttributes,
  CreationOptional,
  type NonAttribute,
} from "@sequelize/core";

import {
  Attribute,
  PrimaryKey,
  NotNull,
  Table,
} from "@sequelize/core/decorators-legacy";

import type { Pat } from "./pat";
import type { Location } from "./location";
import type { Coveragecode } from "./coveragecode";
import type { DoctorName } from "./doctor_name";

@Table({
  tableName: "pat_admit",
  timestamps: false,
})
export class PatAdmit extends Model<
  InferAttributes<PatAdmit>,
  InferCreationAttributes<PatAdmit>
> {
  @Attribute(DataTypes.INTEGER)
  @PrimaryKey
  @NotNull
  declare an: number;

  @Attribute(DataTypes.INTEGER)
  declare hn: CreationOptional<number | null>;

  @Attribute(DataTypes.INTEGER)
  declare patvisitid: CreationOptional<number | null>;

  @Attribute(DataTypes.INTEGER)
  declare frompatregid: CreationOptional<number | null>;

  @Attribute(DataTypes.INTEGER)
  declare fromlocationid: CreationOptional<number | null>;

  @Attribute(DataTypes.INTEGER)
  declare tolocationid: CreationOptional<number | null>;

  @Attribute(DataTypes.INTEGER)
  declare dischlocationid: CreationOptional<number | null>;

  @Attribute(DataTypes.CHAR(6))
  declare startdepartcode: CreationOptional<string | null>;

  @Attribute(DataTypes.CHAR(6))
  declare enddepartcode: CreationOptional<string | null>;

  @Attribute(DataTypes.DATE)
  declare admitdatetime: CreationOptional<Date | null>;

  @Attribute(DataTypes.DATEONLY)
  declare admitdate: CreationOptional<string | null>;

  @Attribute(DataTypes.DATE)
  declare dischargedatetime: CreationOptional<Date | null>;

  @Attribute(DataTypes.DATEONLY)
  declare dischargedate: CreationOptional<string | null>;

  @Attribute(DataTypes.INTEGER)
  declare los: CreationOptional<number | null>;

  @Attribute(DataTypes.INTEGER)
  declare patcoverageid: CreationOptional<number | null>;

  @Attribute(DataTypes.STRING(5))
  declare coveragecode: CreationOptional<string | null>;

  @Attribute(DataTypes.INTEGER)
  declare coveragemasterid: CreationOptional<number | null>;

  @Attribute(DataTypes.STRING(1))
  declare flag_status: CreationOptional<string | null>;

  @Attribute(DataTypes.CHAR(1))
  declare flag_cancel: CreationOptional<string | null>;

  @Attribute(DataTypes.DATE)
  declare adddatetime: CreationOptional<Date | null>;

  @Attribute(DataTypes.INTEGER)
  declare adduserid: CreationOptional<number | null>;

  @Attribute(DataTypes.INTEGER)
  declare presentlocationid: CreationOptional<number | null>;

  @Attribute(DataTypes.INTEGER)
  declare admitdoctorid: CreationOptional<number | null>;

  @Attribute(DataTypes.CHAR(1))
  declare dc_type: CreationOptional<string | null>;

  @Attribute(DataTypes.CHAR(1))
  declare dc_status: CreationOptional<string | null>;

  @Attribute(DataTypes.INTEGER)
  declare presentipdregid: CreationOptional<number | null>;

  @Attribute(DataTypes.CHAR(1))
  declare flag_return: CreationOptional<string | null>;

  @Attribute(DataTypes.DATE)
  declare returndatetime: CreationOptional<Date | null>;

  @Attribute(DataTypes.CHAR(1))
  declare flag_code: CreationOptional<string | null>;

  @Attribute(DataTypes.DATE)
  declare codedatetime: CreationOptional<Date | null>;

  @Attribute(DataTypes.CHAR(1))
  declare flag_money: CreationOptional<string | null>;

  @Attribute(DataTypes.DATE)
  declare moneydatetime: CreationOptional<Date | null>;

  @Attribute(DataTypes.CHAR(1))
  declare flag_chart: CreationOptional<string | null>;

  @Attribute(DataTypes.DECIMAL(6, 3))
  declare weight: CreationOptional<string | number | null>;

  @Attribute(DataTypes.DECIMAL(4, 1))
  declare height: CreationOptional<string | number | null>;

  @Attribute(DataTypes.CHAR(1))
  declare flag_claim: CreationOptional<string | null>;

  @Attribute(DataTypes.STRING(10))
  declare flag_1: CreationOptional<string | null>;

  @Attribute(DataTypes.STRING(10))
  declare flag_2: CreationOptional<string | null>;

  @Attribute(DataTypes.DATE)
  declare updatedatetime: CreationOptional<Date | null>;

  declare pat?: NonAttribute<Pat>;
  declare presentWard?: NonAttribute<Location | null>;
  declare admitWard?: NonAttribute<Location | null>;
  declare coverageInfo?: NonAttribute<Coveragecode | null>;
  declare admitDoctor?: NonAttribute<DoctorName | null>;
}

export default PatAdmit;
