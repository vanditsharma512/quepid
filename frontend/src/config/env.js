const env=import.meta.env||{}
export const config={useMock:false,apiUrl:(env.VITE_API_URL||'http://127.0.0.1:5000/api').replace(/\/$/,''),socketUrl:env.VITE_SOCKET_URL||'http://127.0.0.1:5000'}
