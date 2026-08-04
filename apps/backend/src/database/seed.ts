import { connectDatabase, disconnectDatabase } from './connection';
import { seedCategories } from './seeds/categories.seed';
import { seedQuestionnaires } from './seeds/questionnaires.seed';
import { logger } from '../shared';

async function runSeeds() {
  logger.info('Starting MindLoom database seeding...');

  await connectDatabase();

  const categoryIdMap = await seedCategories();
  await seedQuestionnaires(categoryIdMap);

  logger.info('Database seeding completed successfully!');
  await disconnectDatabase();
  process.exit(0);
}

runSeeds().catch((err) => {
  logger.error('Seeding failed:', err);
  process.exit(1);
});
