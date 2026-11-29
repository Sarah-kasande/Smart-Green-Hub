// The single database connection (Sequelize) used by the whole API. The settings come from
// config/database.js: PostgreSQL (Neon) when DATABASE_URL is set, otherwise the local MySQL.
require('./config/env');
const { Sequelize } = require('sequelize');
const { buildDbConfig } = require('./config/database');

const config = buildDbConfig();

const sequelize = new Sequelize(config.database, config.username, config.password, config);

module.exports = sequelize;
