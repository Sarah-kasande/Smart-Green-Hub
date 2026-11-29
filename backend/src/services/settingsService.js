// SettingsService: changes people make to their own account and to their own nursery's visibility.
// Every change is written to the audit log. The routes only check the input and call these functions.
const { sequelize, Batch } = require('../models');
const audit = require('./auditService');

const PROFILE_FIELDS = ['full_name', 'phone', 'preferred_language'];

// Name, phone or language (FR18: each user chooses their language). Only the fields that were sent change;
// an empty value clears the field.
async function updateProfile(user, data) {
  const changes = {};
  for (const field of PROFILE_FIELDS) {
    if (data[field] !== undefined) changes[field] = data[field] || null;
  }
  await user.update(changes);
  await audit.log({ actorId: user.id, action: 'user.updated', entityType: 'user', entityId: user.id });
  return user;
}

// Whole-nursery switch: show ready plants to institutions as "Available plants" (docs/DEVIATIONS.md W43).
async function setAvailablePlantsVisibility(nursery, user, show) {
  await nursery.update({ show_available_plants: show });
  await audit.log({
    actorId: user.id,
    action: 'nursery.visibility_changed',
    entityType: 'nursery',
    entityId: nursery.id,
    reason: show ? 'available plants shown' : 'available plants hidden',
  });
  return nursery;
}

// Consent: "Allow my plants to appear on the public homepage" (docs/DEVIATIONS.md W48), OFF by default.
// Switching it off also takes every batch of the nursery off the homepage, in the same transaction.
async function setHomepageConsent(nursery, user, allow) {
  await sequelize.transaction(async (transaction) => {
    await nursery.update({ show_on_homepage: allow }, { transaction });
    if (!allow) {
      await Batch.update({ published_at: null, featured_rank: null }, { where: { nursery_id: nursery.id }, paranoid: false, transaction });
    }
    await audit.log(
      {
        actorId: user.id,
        action: 'nursery.homepage_consent',
        entityType: 'nursery',
        entityId: nursery.id,
        reason: allow ? 'allowed on the public homepage' : 'not allowed on the public homepage',
      },
      { transaction }
    );
  });
  return nursery;
}

module.exports = { updateProfile, setAvailablePlantsVisibility, setHomepageConsent };
