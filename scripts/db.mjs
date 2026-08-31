import EmbeddedPostgres from 'embedded-postgres';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbDir = path.resolve(__dirname, '..', '.db-data');

const pg = new EmbeddedPostgres({
  databaseDir: dbDir,
  user: 'postgres',
  password: 'password',
  port: 5432,
  persistent: true,
  initdbFlags: ['--encoding=UTF8', '--locale=C'],
});

async function main() {
  console.log('Starting Embedded PostgreSQL at port 5432 (UTF8 / locale C)...');
  try {
    await pg.initialise();
  } catch (err) {
    // Already initialised
  }
  await pg.start();
  console.log('PostgreSQL started successfully.');

  try {
    await pg.createDatabase('cipherforge');
    console.log('Database "cipherforge" ready.');
  } catch (err) {
    // Database might already exist
    console.log('Database "cipherforge" exists or created.');
  }
}

main().catch((err) => {
  console.error('Error starting postgres:', err);
  process.exit(1);
});
