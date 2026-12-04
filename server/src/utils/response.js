/** 统一响应结构 { code, message, data } */
const ok = (res, data, message = 'success') => res.json({ code: 0, message, data });
const fail = (res, code, message, httpStatus = 200) => res.status(httpStatus).json({ code, message, data: null });

class BizError extends Error {
  constructor(code, message, httpStatus) {
    super(message);
    this.code = code;
    // 业务错误默认 HTTP 200 + code 区分；401/403/404 按语义返回对应 HTTP 状态
    this.httpStatus = httpStatus ?? ({ 401: 401, 403: 403, 404: 404 }[code] || 200);
  }
}

module.exports = { ok, fail, BizError };
