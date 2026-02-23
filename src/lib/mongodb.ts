import { MongoClient, Db } from 'mongodb';

let cachedClient: MongoClient | null = null;
let cachedDb: Db | null = null;

export async function connectToDatabase() {
  const uri = import.meta.env.MONGODB_URI || process.env.MONGODB_URI || '';

  if (!uri) {
    throw new Error('Please define the MONGODB_URI environment variable');
  }

  if (cachedClient && cachedDb) {
    return { client: cachedClient, db: cachedDb };
  }

  const client = new MongoClient(uri);
  await client.connect();
  const db = client.db(import.meta.env.MONGODB_DB || process.env.MONGODB_DB || 'naturalicr');

  cachedClient = client;
  cachedDb = db;
  return { client, db };
}
