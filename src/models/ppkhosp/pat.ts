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
  AutoIncrement,
  NotNull,
  Unique,
  Default,
  Table,
  HasMany,
} from "@sequelize/core/decorators-legacy";

@Table({
  tableName: "pat",
  timestamps: false,
})
export class Pat extends Model<
  InferAttributes<Pat>,
  InferCreationAttributes<Pat>
> {
  @Attribute(DataTypes.INTEGER)
  @PrimaryKey
  @NotNull
  @AutoIncrement
  declare hn: CreationOptional<number>;

  @Attribute(DataTypes.STRING(25))
  declare prename: string;

  @Attribute(DataTypes.STRING(25))
  declare firstname: string;

  @Attribute(DataTypes.STRING(25))
  declare lastname: string;

  @Attribute(DataTypes.INTEGER)
  declare sex: number;

  @Attribute(DataTypes.STRING(13))
  declare citizencardno: string;

  @Attribute(DataTypes.DATE)
  declare birthdatetime: Date;
}

export default Pat;
