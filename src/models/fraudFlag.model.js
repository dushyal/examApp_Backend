import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";

export const FraudFlag = sequelize.define("fraud_flags", {
  id: { type: DataTypes.BIGINT.UNSIGNED, autoIncrement: true, primaryKey: true },

  attempt_id: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },

  reason: { type: DataTypes.TEXT, allowNull: false },

  flagged_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
}, {
  timestamps: false,
});

