/** 统一响应结构 { code, message, data } */
const ok = (res, data, message = 'success') => res.json({ code: 0, message, data });
const fail = (res, code, message, httpStatus = 200) => res.status(httpStatus).json({ code, message, data: null });

class BizError extends Error {
  constructor(code, message, httpStatus = 200) {
    super(message);
    this.code = code;
    this.httpStatus = httpStatus;
  }
}

module.exports = { ok, fail, BizError };
