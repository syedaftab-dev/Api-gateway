const client = require('../config/redis');

async function getCache(key) {

  const result= await client.get(key);

  try {
  return JSON.parse(result);
    } catch {
  return result;
    }
}

async function setCache(key, data, ttl) {
  const setcache = await client.set(key, JSON.stringify(data), 'EX', ttl);
}

module.exports = { getCache, setCache };