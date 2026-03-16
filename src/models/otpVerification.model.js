

import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";

export const OtpVerification = sequelize.define(
  "otp_verifications",
  {
    id: {
      type: DataTypes.BIGINT,
      autoIncrement: true,
      primaryKey: true,
    },

    email: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    otp_code: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    expires_at: {
      type: DataTypes.DATE,
      allowNull: false,
    },

    verified: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },

    name: {
      type: DataTypes.STRING,
      allowNull: true,
    },

    password: {
      type: DataTypes.STRING, 
      allowNull: true,
    },
  },
  {
    timestamps: true,
  }
);


