import { Model, DataTypes } from 'sequelize';
import sequelize from '../config/database';

export interface BabyNameAttributes {
  id?: number;
  name: string;
  sex: 'M' | 'F';
  syncedToHubspot?: boolean;
  hubspotContactId?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

class BabyName extends Model<BabyNameAttributes> implements BabyNameAttributes {
  public id!: number;
  public name!: string;
  public sex!: 'M' | 'F';
  public syncedToHubspot!: boolean;
  public hubspotContactId?: string;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

BabyName.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    sex: {
      type: DataTypes.ENUM('M', 'F'),
      allowNull: false,
    },
    syncedToHubspot: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      allowNull: false,
      field: 'synced_to_hubspot',
    },
    hubspotContactId: {
      type: DataTypes.STRING(50),
      allowNull: true,
      field: 'hubspot_contact_id',
    },
  },
  {
    sequelize,
    tableName: 'baby_names',
    underscored: true,
    timestamps: true,
  }
);

export default BabyName;
