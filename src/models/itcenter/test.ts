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
  tableName: "test",
  timestamps: true,
})
export class Test extends Model<
  InferAttributes<Test>,
  InferCreationAttributes<Test>
> {
  @Attribute(DataTypes.INTEGER)
  @PrimaryKey
  @NotNull
  @AutoIncrement
  declare id: CreationOptional<number>;

  @Attribute(DataTypes.STRING(100))
  declare name: string;

  @Attribute(DataTypes.DATE)
  declare createdAt: CreationOptional<Date>;
  @Attribute(DataTypes.DATE)
  declare updatedAt: CreationOptional<Date>;
}

export default Test;
