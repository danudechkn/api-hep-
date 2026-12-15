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
  tableName: "coveragecode",
  timestamps: false,
})
export class Coveragecode extends Model<
  InferAttributes<Coveragecode>,
  InferCreationAttributes<Coveragecode>
> {
  @Attribute(DataTypes.STRING(5))
  @PrimaryKey
  @NotNull
  declare coveragecode: string;

  @Attribute(DataTypes.STRING(100))
  @NotNull
  declare detailtext: string;

  @Attribute(DataTypes.STRING(5))
  declare nhso_maininscl: CreationOptional<string | null>;

  @Attribute(DataTypes.STRING(2))
  declare pttype: CreationOptional<string | null>;

  @Attribute(DataTypes.STRING(1))
  declare flag_active: CreationOptional<string | null>;

  declare patAdmits?: NonAttribute<PatAdmit[]>;
}

export default Coveragecode;
