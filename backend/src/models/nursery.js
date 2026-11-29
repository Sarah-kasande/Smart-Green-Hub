// Table nurseries: a nursery's details, location, verification status and visibility choices.
const { VERIFICATION_STATUSES } = require('../utils/constants');

module.exports = (sequelize, DataTypes, { archivable }) =>
  sequelize.define(
    'Nursery',
    {
      owner_id: { type: DataTypes.INTEGER, allowNull: false },
      name: { type: DataTypes.STRING(160), allowNull: false },
      district: { type: DataTypes.STRING(60), allowNull: false },
      sector: { type: DataTypes.STRING(60), allowNull: false },
      address_text: { type: DataTypes.STRING(255) },
      latitude: { type: DataTypes.DECIMAL(9, 6) },
      longitude: { type: DataTypes.DECIMAL(9, 6) },
      verification_status: { type: DataTypes.ENUM(...VERIFICATION_STATUSES), allowNull: false, defaultValue: 'pending' },
      is_listed: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
      // Whole-nursery switch for "Available plants" (W43). Separate from is_listed (public directory).
      show_available_plants: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
      // Consent: "Allow my plants to appear on the public homepage" (W48). OFF by default.
      show_on_homepage: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
      review_note: { type: DataTypes.STRING(500) },
    },
    { ...archivable, tableName: 'nurseries' }
  );
