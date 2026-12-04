/** 全局错误处理：错误信息不外泄（不返回堆栈、SQL、内部路径） */
function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  if (err && err.code === 'ER_DUP_ENTRY') {
    return res.json({ code: 409, message: '数据已存在，请勿重复提交', data: null });
  }
  if (err && err.name === 'MulterError') {
    return res.json({ code: 400, message: '文件上传失败', data: null });
  }
  if (err && err.httpStatus) {
    return res.status(err.httpStatus).json({ code: err.code || 500, message: err.message, data: null });
  }

  // 开发环境打印到控制台便于排查，响应中只给通用文案
  if (process.env.NODE_ENV !== 'production') console.error('[error]', err.message);
  res.status(500).json({ code: 500, message: '服务器内部错误，请稍后重试', data: null });
}

module.exports = errorHandler;
