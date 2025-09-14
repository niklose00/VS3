const express = require('express');
const { 
  ping, 
  getCollection, 
  getWriteConcern, 
  getReadOptions, 
  getReadPreference 
} = require('./mongo');

const router = express.Router();

/**
 * Health Check Endpunkt
 * GET /health
 */
router.get('/health', async (req, res) => {
  try {
    await ping();
    res.json({ ok: true });
  } catch (error) {
    res.status(500).json({ 
      ok: false, 
      error: error.message 
    });
  }
});

/**
 * Like/Upvote für ein Item
 * POST /items/:id/like?mode=fast|safe
 */
router.post('/items/:id/like', async (req, res) => {
  const startTime = performance.now();
  const itemId = req.params.id;
  const mode = req.query.mode || 'fast';
  
  try {
    const collection = getCollection();
    const writeConcern = getWriteConcern(mode);
    
    await collection.updateOne(
      { itemId: itemId },
      { $inc: { count: 1 } },
      { 
        upsert: true, 
        writeConcern: writeConcern 
      }
    );
    
    const endTime = performance.now();
    const latencyMs = Math.round((endTime - startTime) * 100) / 100;
    
    res.json({
      ok: true,
      mode: mode,
      ms: latencyMs
    });
    
  } catch (error) {
    const endTime = performance.now();
    const latencyMs = Math.round((endTime - startTime) * 100) / 100;
    
    res.status(500).json({
      ok: false,
      mode: mode,
      ms: latencyMs,
      error: error.message
    });
  }
});

/**
 * Likes für ein Item abrufen
 * GET /items/:id/likes?mode=fast|safe
 */
router.get('/items/:id/likes', async (req, res) => {
  const startTime = performance.now();
  const itemId = req.params.id;
  const mode = req.query.mode || 'fast';
  
  try {
    const collection = getCollection();
    const readOptions = getReadOptions(mode);
    const readPreference = getReadPreference(mode);
    
    // Kombiniere readConcern und readPreference in find Options
    const findOptions = {
      ...readOptions,
      readPreference: readPreference
    };
    
    const document = await collection.findOne(
      { itemId: itemId },
      findOptions
    );
    
    const endTime = performance.now();
    const latencyMs = Math.round((endTime - startTime) * 100) / 100;
    
    res.json({
      ok: true,
      mode: mode,
      readConcern: readOptions.readConcern.level,
      readPreference: readPreference,
      ms: latencyMs,
      likes: document ? document.count : 0
    });
    
  } catch (error) {
    const endTime = performance.now();
    const latencyMs = Math.round((endTime - startTime) * 100) / 100;
    
    res.status(500).json({
      ok: false,
      mode: mode,
      ms: latencyMs,
      error: error.message
    });
  }
});

module.exports = router;