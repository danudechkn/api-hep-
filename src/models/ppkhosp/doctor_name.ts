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

import type { PatAdmit } from "./pat_admit";

@Table({
  tableName: "doctor_name",
  timestamps: false,
})
export class DoctorName extends Model<
  InferAttributes<DoctorName>,
  InferCreationAttributes<DoctorName>
> {
  @Attribute(DataTypes.INTEGER)
  @PrimaryKey
  @NotNull
  declare doctorid: number;

  @Attribute(DataTypes.STRING(30))
  declare doctorsalutation: CreationOptional<string | null>;

  @Attribute(DataTypes.STRING(30))
  declare doctorname: CreationOptional<string | null>;

  @Attribute(DataTypes.STRING(30))
  declare doctorlastname: CreationOptional<string | null>;

  @Attribute(DataTypes.STRING(10))
  declare doctorlicenseid: CreationOptional<string | null>;

  @Attribute(DataTypes.STRING(1))
  declare flag_active: CreationOptional<string | null>;

  declare patAdmits?: NonAttribute<PatAdmit[]>;
}

export default DoctorName;
