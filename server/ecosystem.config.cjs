// pm2 守护进程配置（任务6 步骤1：后端建议用 pm2 或 nodemon 守护运行）
// 用法：pm2 start ecosystem.config.cjs --env production
//      pm2 logs campus-hub-server
//      pm2 stop campus-hub-server
module.exports = {
  apps: [
    {
      name: 'campus-hub-server',
      script: './app.js',
      cwd: __dirname,
      instances: 1,
      exec_mode: 'fork',
      // 默认 memory 驱动即可跑通全部接口；需要真实 MySQL 时把 DB_DRIVER 改为 mysql
      env: {
        NODE_ENV: 'development',
        PORT: 3000,
        DB_DRIVER: 'memory'
      },
      env_production: {
        NODE_ENV: 'production',
        PORT: 3000,
        DB_DRIVER: 'memory'
      },
      watch: false,
      max_memory_restart: '200M',
      error_file: './logs/pm2-error.log',
      out_file: './logs/pm2-out.log',
      merge_logs: true,
      time: true
    }
  ]
}
