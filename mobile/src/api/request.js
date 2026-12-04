/** 移动端统一请求封装（H5 fetch；uni-app 版本只需将 fetch 换成 uni.request） */
export async function request(path, options = {}) {
  const token = localStorage.getItem('token') || '';
  const res = await fetch(`/api${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {})
    }
  });
  if (res.status === 401) {
    localStorage.removeItem('token');
    throw new Error('登录已过期，请重新登录');
  }
  const json = await res.json();
  if (json.code !== 0) throw new Error(json.message || '请求失败');
  return json.data;
}

export const api = {
  login: (data) => request('/auth/login', { method: 'POST', body: JSON.stringify(data) }),
  register: (data) => request('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
  profile: () => request('/auth/profile'),
  lostList: (params = {}) => request(`/lost-found?${new URLSearchParams(params)}`),
  lostDetail: (id) => request(`/lost-found/${id}`),
  lostCreate: (data) => request('/lost-found', { method: 'POST', body: JSON.stringify(data) }),
  lostClaim: (id) => request(`/lost-found/${id}/claim`, { method: 'POST' }),
  activities: (params = {}) => request(`/activities?${new URLSearchParams(params)}`),
  activityDetail: (id) => request(`/activities/${id}`),
  signup: (id) => request(`/activities/${id}/signup`, { method: 'POST' }),
  cancelSignup: (id) => request(`/activities/${id}/signup`, { method: 'DELETE' }),
  mySignups: () => request('/activities/my/signups'),
  schedules: () => request('/schedules'),
  notifications: () => request('/notifications'),
  markRead: (id) => request(`/notifications/${id}/read`, { method: 'POST' })
};
