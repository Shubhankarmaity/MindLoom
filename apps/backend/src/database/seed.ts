import { logger } from '../shared';

/**
 * Seed runner — imports and executes all seed files.
 * Run via: npm run seed --workspace=apps/backend
 */
async function runSeeds() {
  logger.info('Starting database seeding...');

  // TODO: Import and run seed files as modules are implemented
  // await seedCategories();
  // await seedAdmin();
  // await seedQuestionnaires();

  logger.info('Seeding complete.');
  process.exit(0);
}

runSeeds().catch((err) => {
  logger.error('Seeding failed:', err);
  process.exit(1);
});
