import * as dotenv from 'dotenv';
import path from 'path';

async function globalSetup() {
  const env = process.env.ENV || 'qa';

  const envFile = `environment/.env.${env}`;
  const envPath = path.resolve(process.cwd(), envFile);

  const result = dotenv.config({ path: envPath });

  if (result.error) {
    throw new Error(`❌ Failed to load ${envFile}`);
  }

  console.log(`🌍 Loaded environment: ${env}`);
}

export default globalSetup;