const NodeCache = require('node-cache');
const cache = new NodeCache({ stdTTL: 60, checkperiod: 15, useClones: true });
module.exports = cache;
