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
import type { Addressname } from "./addressname";

@Table({
  tableName: "pat_address",
  timestamps: false,
})
export class PatAddress extends Model<
  InferAttributes<PatAddress>,
  InferCreationAttributes<PatAddress>
> {
  @Attribute(DataTypes.INTEGER)
  @PrimaryKey
  @NotNull
  declare id: number;

  @Attribute(DataTypes.INTEGER)
  @NotNull
  declare hn: number;

  @Attribute(DataTypes.STRING(100))
  declare house: CreationOptional<string | null>;

  @Attribute(DataTypes.STRING(50))
  declare moo: CreationOptional<string | null>;

  @Attribute(DataTypes.STRING(50))
  declare soy: CreationOptional<string | null>;

  @Attribute(DataTypes.STRING(50))
  declare road: CreationOptional<string | null>;

  @Attribute(DataTypes.STRING(6))
  declare tambon: CreationOptional<string | null>;

  @Attribute(DataTypes.STRING(6))
  declare amphur: CreationOptional<string | null>;

  @Attribute(DataTypes.STRING(6))
  declare province: CreationOptional<string | null>;

  @Attribute(DataTypes.INTEGER)
  declare country: CreationOptional<number | null>;

  @Attribute(DataTypes.STRING(10))
  declare postcode: CreationOptional<string | null>;

  @Attribute(DataTypes.STRING(40))
  declare phone: CreationOptional<string | null>;

  @Attribute(DataTypes.STRING(40))
  declare email: CreationOptional<string | null>;

  @Attribute(DataTypes.STRING(1))
  declare flag_status: CreationOptional<string | null>;

  @Attribute(DataTypes.INTEGER)
  declare userid: CreationOptional<number | null>;

  declare pat?: NonAttribute<Pat>;
  declare tambonInfo?: NonAttribute<Addressname | null>;
  declare amphurInfo?: NonAttribute<Addressname | null>;
  declare provinceInfo?: NonAttribute<Addressname | null>;
}

export default PatAddress;
