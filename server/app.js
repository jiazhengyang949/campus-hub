const express = require('express');
const cors = require('cors');
const path = require('path');
const config = require('./src/config');
const routes = require('./src/routes');
const errorHandler = require('./src/middleware/errorHandler');

const app = express();

app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// AIGC 生成的静态素材（页面上有可见“AI 生成”标识）
app.use('/assets', express.static(path.join(__dirname, '..', 'assets')));

app.use('/api', routes);
app.use(errorHandler);

if (require.main === module) {
  app.listen(config.port, () => {
    console.log(`CampusHub API 已启动: http://localhost:${config.port}/api/health`);
    console.log(`数据驱动: ${config.dbDriver}`);
  });
}

module.exports = app;
