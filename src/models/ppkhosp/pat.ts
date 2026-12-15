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
import type { PatAdmit } from "./pat_admit";
import type { PatAddress } from "./pat_address";
import type { BbBloodgroup } from "./bb_bloodgroup";
import type { PatDrugallergy } from "./pat_drugallergy";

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

  @Attribute(DataTypes.CHAR(2))
  declare bloodgroup: CreationOptional<string | null>;

  declare patAdmits?: NonAttribute<PatAdmit[]>;
  declare patAddresses?: NonAttribute<PatAddress[]>;
  declare bloodGroupInfo?: NonAttribute<BbBloodgroup | null>;
  declare drugAllergies?: NonAttribute<PatDrugallergy[]>;
}

export default Pat;
