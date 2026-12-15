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

@Table({
  tableName: "pat_drugallergy",
  timestamps: false,
})
export class PatDrugallergy extends Model<
  InferAttributes<PatDrugallergy>,
  InferCreationAttributes<PatDrugallergy>
> {
  @Attribute(DataTypes.INTEGER)
  @PrimaryKey
  @NotNull
  declare id: number;

  @Attribute(DataTypes.INTEGER)
  @NotNull
  declare hn: number;

  @Attribute(DataTypes.STRING(200))
  declare alertdrug: CreationOptional<string | null>;

  @Attribute(DataTypes.STRING(400))
  declare detailtext: CreationOptional<string | null>;

  @Attribute(DataTypes.CHAR(1))
  declare flag_level: CreationOptional<string | null>;

  @Attribute(DataTypes.CHAR(1))
  declare flag_active: CreationOptional<string | null>;

  @Attribute(DataTypes.CHAR(1))
  declare flag_type: CreationOptional<string | null>;

  declare pat?: NonAttribute<Pat>;
}

export default PatDrugallergy;
