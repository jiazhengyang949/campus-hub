// 统一请求封装：H5 用 /api 代理，微信小程序用绝对地址（开发者工具勾选"不校验合法域名"）
// #ifdef H5
const BASE_URL = '/api';
// #endif
// #ifndef H5
const BASE_URL = 'http://localhost:3000/api';
// #endif

function qs(params = {}) {
  const parts = Object.keys(params)
    .filter(k => params[k] !== '' && params[k] !== undefined && params[k] !== null)
    .map(k => `${encodeURIComponent(k)}=${encodeURIComponent(params[k])}`);
  return parts.length ? `?${parts.join('&')}` : '';
}

export function request(path, options = {}) {
  return new Promise((resolve, reject) => {
    const token = uni.getStorageSync('token') || '';
    uni.request({
      url: `${BASE_URL}${path}`,
      method: options.method || 'GET',
      data: options.data,
      header: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      },
      success: (res) => {
        const json = res.data || {};
        if (res.statusCode === 401 && !path.includes('/auth/login')) {
          uni.removeStorageSync('token');
          uni.$emit('auth:expired');
          reject(new Error('登录已过期，请重新登录'));
          return;
        }
        if (res.statusCode !== 200 || json.code !== 0) {
          reject(new Error(json.message || `请求失败（HTTP ${res.statusCode}）`));
          return;
        }
        resolve(json.data);
      },
      fail: () => reject(new Error('网络连接失败，请检查后端服务与请求地址'))
    });
  });
}

// 后端素材路径 /assets/xxx 在小程序里映射到本地 /static/xxx
export function img(url) {
  if (!url) return '/static/lost-card.webp';
  if (url.indexOf('/assets/') === 0) return `/static/${url.slice(8)}`;
  if (url.indexOf('http') === 0 || url.indexOf('/static/') === 0) return url;
  return url;
}

// iOS 小程序对 "2026-01-01T10:00:00" 解析不稳，统一替换为 / 形式
export function formatTime(value) {
  if (!value) return '';
  const d = new Date(String(value).replace(/-/g, '/'));
  if (isNaN(d.getTime())) return String(value);
  const p = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

export const api = {
  login: data => request('/auth/login', { method: 'POST', data }),
  register: data => request('/auth/register', { method: 'POST', data }),
  profile: () => request('/auth/profile'),
  lostList: (params = {}) => request(`/lost-found${qs(params)}`),
  lostDetail: id => request(`/lost-found/${id}`),
  lostCreate: data => request('/lost-found', { method: 'POST', data }),
  lostClaim: id => request(`/lost-found/${id}/claim`, { method: 'POST' }),
  activities: (params = {}) => request(`/activities${qs(params)}`),
  activityDetail: id => request(`/activities/${id}`),
  signup: id => request(`/activities/${id}/signup`, { method: 'POST' }),
  cancelSignup: id => request(`/activities/${id}/signup`, { method: 'DELETE' }),
  mySignups: () => request('/activities/my/signups'),
  schedules: () => request('/schedules'),
  notifications: () => request('/notifications'),
  markRead: id => request(`/notifications/${id}/read`, { method: 'POST' })
};
