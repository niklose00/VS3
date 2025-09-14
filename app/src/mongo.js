const { MongoClient, ServerApiVersion } = require('mongodb');
require('dotenv').config();

const client = new MongoClient(process.env.MONGODB_URI, {
  serverApi: { 
    version: ServerApiVersion.v1, 
    strict: true, 
    deprecationErrors: true 
  }
});

let db, collection;

/**
 * Verbindet mit MongoDB Atlas und erstellt Index
 * @returns {Object} { db, col } - Database und Collection Objekte
 */
async function connectMongo() {
  try {
    await client.connect();
    console.log('✅ Connected to MongoDB Atlas');
    
    db = client.db('demo');
    collection = db.collection('likes');
    
    // Erstelle unique Index auf itemId
    await collection.createIndex({ itemId: 1 }, { unique: true });
    console.log('✅ Index { itemId: 1 } created');
    
    return { db, col: collection };
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error);
    throw error;
  }
}

/**
 * Bestimmt Write Concern basierend auf mode
 * @param {string} mode - "safe" oder "fast" 
 * @returns {Object} Write Concern Objekt
 */
function getWriteConcern(mode) {
  if (mode === 'safe') {
    return { w: 'majority' };
  }
  return { w: 1 };
}

/**
 * Bestimmt Read Options basierend auf mode
 * @param {string} mode - "safe" oder "fast"
 * @returns {Object} Read Options Objekt
 */
function getReadOptions(mode) {
  if (mode === 'safe') {
    return { readConcern: { level: 'majority' } };
  }
  return { readConcern: { level: 'local' } };
}

/**
 * Bestimmt Read Preference basierend auf mode
 * @param {string} mode - "safe" oder "fast"
 * @returns {string} Read Preference
 */
function getReadPreference(mode) {
  if (mode === 'safe') {
    return 'primary';
  }
  return 'secondaryPreferred';
}

/**
 * Ping MongoDB für Health Check
 */
async function ping() {
  try {
    await client.db('admin').command({ ping: 1 });
    return true;
  } catch (error) {
    console.error('❌ Ping failed:', error);
    throw error;
  }
}

/**
 * Gibt die Collection zurück
 * @returns {Collection} MongoDB Collection
 */
function getCollection() {
  if (!collection) {
    throw new Error('Database not connected. Call connectMongo() first.');
  }
  return collection;
}

module.exports = {
  connectMongo,
  getWriteConcern,
  getReadOptions,
  getReadPreference,
  getCollection,
  ping
};