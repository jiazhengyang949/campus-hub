const config = require('../config');
module.exports = config.dbDriver === 'memory' ? require('./memory') : require('./mysql');
