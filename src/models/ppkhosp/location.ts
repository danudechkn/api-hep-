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
  tableName: "location",
  timestamps: false,
})
export class Location extends Model<
  InferAttributes<Location>,
  InferCreationAttributes<Location>
> {
  @Attribute(DataTypes.INTEGER)
  @PrimaryKey
  @NotNull
  declare id: number;

  @Attribute(DataTypes.STRING(150))
  declare detailtext: CreationOptional<string | null>;

  @Attribute(DataTypes.STRING(50))
  declare shortname: CreationOptional<string | null>;

  @Attribute(DataTypes.STRING(50))
  declare telephone: CreationOptional<string | null>;

  @Attribute(DataTypes.STRING(1))
  declare active: CreationOptional<string | null>;

  declare presentAdmits?: NonAttribute<PatAdmit[]>;
  declare toAdmits?: NonAttribute<PatAdmit[]>;
}

export default Location;
