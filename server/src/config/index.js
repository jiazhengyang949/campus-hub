require('dotenv').config();

module.exports = {
  port: Number(process.env.PORT || 3000),
  jwtSecret: process.env.JWT_SECRET || 'dev-only-secret-change-me',
  jwtExpires: '7d',
  dbDriver: process.env.DB_DRIVER || 'mysql',
  db: {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'campus_hub'
  },
  // 分页硬上限，防止一次性拉取过多数据
  maxLimit: 50,
  // 敏感词（最小可用集合，生产环境应接入内容审核服务）
  bannedWords: ['敏感词示例', '垃圾广告', '恶意链接']
};
