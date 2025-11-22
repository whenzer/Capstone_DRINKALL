#!/usr/bin/env node
/**
 * One-off migration script
 * - Finds users with a legacy top-level `address` field and no structured `shippingAddresses`
 * - Adds a `shippingAddresses` entry using the old `address` string (keeps the legacy field intact)
 *
 * Usage:
 *  - DRY RUN (default): node migrate_legacy_addresses.js
 *  - Commit changes:   node migrate_legacy_addresses.js --commit
 *
 * IMPORTANT: Make a DB backup before running with --commit
 */

import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

import User from '../models/user.model.js';

const MONGO = process.env.MONGO_URI;
if (!MONGO) {
  console.error('Missing MONGO_URI in environment. Set MONGO_URI to your MongoDB connection string.');
  process.exit(1);
}

const commit = process.argv.includes('--commit');

async function main() {
  console.log('Connecting to DB...');
  await mongoose.connect(MONGO, { autoIndex: false });

  try {
    // Find users with a non-empty top-level address and either no shippingAddresses or empty array
    const users = await User.find({ address: { $exists: true, $ne: '' } });
    console.log(`Found ${users.length} users where address exists`);

    let toMigrate = users.filter(u => !Array.isArray(u.shippingAddresses) || u.shippingAddresses.length === 0);
    console.log(`${toMigrate.length} users have no structured shippingAddresses and are candidates for migration.`);

    if (toMigrate.length === 0) {
      console.log('No users to migrate. Exiting.');
      return;
    }

    if (!commit) {
      console.log('\nDry-run mode. Use --commit to persist changes. Listing first 10 sample users to migrate:');
      toMigrate.slice(0, 10).forEach(u => console.log(` - ${u._id.toString()} | ${u.email || u.firstname || 'no-email'} | address: ${u.address}`));
      return;
    }

    console.log('\nCommitting migration...');
    for (const user of toMigrate) {
      const addr = {
        label: 'Legacy profile address',
        street: String(user.address || '').trim(),
        city: '',
        province: '',
        region: '',
        zipcode: '',
        country: 'Philippines',
        latitude: null,
        longitude: null,
      };

      user.shippingAddresses = user.shippingAddresses || [];
      user.shippingAddresses.push(addr);
      await user.save();
      console.log(`Migrated user ${user._id} — added shippingAddresses[0] from legacy address.`);
    }

    console.log('Migration complete.');
  } catch (err) {
    console.error('Migration error:', err);
  } finally {
    await mongoose.disconnect();
  }
}

main().catch(err => {
  console.error('Fatal error', err);
  process.exit(1);
});
