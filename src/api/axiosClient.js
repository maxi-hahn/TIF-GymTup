import axios from 'axios'

const axiosClient = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
    timeout: 45000,
    headers: {
        'Content-Type': 'application/json',
    },
})

// Adjunta el token a cada request saliente
axiosClient.interceptors.request.use((config) => {
    const token = localStorage.getItem('token')

    if (token) {
        config.headers.Authorization = `Bearer ${token}`
    }

    return config
})

// Si el backend responde 401, limpiamos sesión y mandamos al login (excepto en el propio login)
axiosClient.interceptors.response.use(
    (response) => response,
    (error) => {
        const requestUrl = error.config?.url || ''
        const isLoginRequest = requestUrl.includes('/Auth/singin')
        if (error.response?.status === 401 && !isLoginRequest && window.location.pathname !== '/login') {
            localStorage.removeItem('token')
            localStorage.removeItem('user')
            window.location.href = '/login'
        }
        return Promise.reject(error)
    },
)

export default axiosClient
