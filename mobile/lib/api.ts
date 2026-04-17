export const DEV_TUNNEL_URL = 'https://ds00mcz7-3000.inc1.devtunnels.ms';

export async function apiFetch(path: string, options: RequestInit = {}) {
  const url = `${DEV_TUNNEL_URL}${path.startsWith('/') ? path : `/${path}`}`;
  
  const config: RequestInit = {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...options.headers,
    },
  };

  return await fetch(url, config);
}
