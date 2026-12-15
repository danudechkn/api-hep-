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
  tableName: "bb_bloodgroup",
  timestamps: false,
})
export class BbBloodgroup extends Model<
  InferAttributes<BbBloodgroup>,
  InferCreationAttributes<BbBloodgroup>
> {
  @Attribute(DataTypes.CHAR(2))
  @PrimaryKey
  @NotNull
  declare groupcode: string;

  @Attribute(DataTypes.STRING(20))
  @NotNull
  declare groupdesc: string;

  @Attribute(DataTypes.INTEGER)
  declare seq: CreationOptional<number | null>;

  declare pats?: NonAttribute<Pat[]>;
}

export default BbBloodgroup;
