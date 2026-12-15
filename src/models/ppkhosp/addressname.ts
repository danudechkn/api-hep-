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

import type { PatAddress } from "./pat_address";

@Table({
  tableName: "addressname",
  timestamps: false,
})
export class Addressname extends Model<
  InferAttributes<Addressname>,
  InferCreationAttributes<Addressname>
> {
  @Attribute(DataTypes.STRING(6))
  @PrimaryKey
  @NotNull
  declare addresscode: string;

  @Attribute(DataTypes.STRING(2))
  declare province: CreationOptional<string | null>;

  @Attribute(DataTypes.STRING(2))
  declare amphur: CreationOptional<string | null>;

  @Attribute(DataTypes.STRING(2))
  declare tambon: CreationOptional<string | null>;

  @Attribute(DataTypes.STRING(50))
  declare detailtext: CreationOptional<string | null>;

  @Attribute(DataTypes.STRING(5))
  declare zipcode: CreationOptional<string | null>;

  @Attribute(DataTypes.STRING(2))
  declare shortkey: CreationOptional<string | null>;

  declare tambonAddresses?: NonAttribute<PatAddress[]>;
  declare amphurAddresses?: NonAttribute<PatAddress[]>;
  declare provinceAddresses?: NonAttribute<PatAddress[]>;
}

export default Addressname;
