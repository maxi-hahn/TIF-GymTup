import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import authService from '@/shared/services/authService'
import userService from '@/shared/services/userService'
import { isTokenExpired } from '@/utils/decodeJwt'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(true)

    const refreshUser = useCallback(async () => {
        try {
            const planStatus = await userService.getMyPlanStatus()
            
            // Determinamos si el plan está activo según la fecha y el backend
            const isPlanActive = planStatus?.isActive ?? false;
            const hasPlan = isPlanActive && Boolean(planStatus?.planId || planStatus?.planName);
            
            setUser((prev) => {
                const current = prev || JSON.parse(localStorage.getItem('user') || 'null')
                if (!current) return prev
                const updated = {
                    ...current,
                    hasPlan: hasPlan,
                    planName: isPlanActive ? planStatus?.planName : null,
                    planIsActive: isPlanActive,
                    subscriptionEndDate: planStatus?.subscriptionEndDate
                }
                localStorage.setItem('user', JSON.stringify(updated))
                return updated
            })
            return planStatus
        } catch (error) {
            console.error('Error al refrescar el estado del usuario:', error)
        }
    }, [])

    useEffect(() => {
        const token = localStorage.getItem('token')
        const storedUser = localStorage.getItem('user')

        if (token && storedUser && !isTokenExpired(token)) {
            setUser(JSON.parse(storedUser))
            refreshUser()
        } else {
            localStorage.removeItem('token')
            localStorage.removeItem('user')
        }
        setLoading(false)
    }, [refreshUser])

    // Sincronizar cambios de sesión/verificación entre pestañas abiertas
    useEffect(() => {
        const handleStorageChange = (event) => {
            if (event.key === 'user') {
                setUser(event.newValue ? JSON.parse(event.newValue) : null)
            } else if (event.key === 'emailVerifiedSync') {
                setUser((prev) => {
                    if (!prev) return prev
                    const updated = { ...prev, emailVerified: true }
                    localStorage.setItem('user', JSON.stringify(updated))
                    return updated
                })
            }
        }

        window.addEventListener('storage', handleStorageChange)
        return () => window.removeEventListener('storage', handleStorageChange)
    }, [])

    const login = async (email, password) => {
        const {
            token,
            id,
            name,
            email: userEmail,
            rol,
            emailVerified,
            planName,
            hasPlan,
        } = await authService.login(email, password)

        const pendingEmail = localStorage.getItem('pendingFirstLoginEmail')
        const normalizedEmail = (userEmail || email || '').trim().toLowerCase()
        const isFirstLogin = Boolean(pendingEmail && pendingEmail === normalizedEmail)
        if (isFirstLogin) {
            localStorage.removeItem('pendingFirstLoginEmail')
        }

        const userData = {
            id,
            name,
            email: userEmail,
            rol,
            planName,
            hasPlan,
            emailVerified,
            isFirstLogin,
        }

        localStorage.setItem('token', token)
        localStorage.setItem('user', JSON.stringify(userData))
        setUser(userData)

        return userData
    }

    const register = async (formData) => {
        const data = await authService.register(formData)
        if (formData?.email) {
            localStorage.setItem('pendingFirstLoginEmail', formData.email.trim().toLowerCase())
        }
        return data
    }

    const logout = () => {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        setUser(null)
    }

    const updateUser = (changes) => {
        setUser((prev) => {
            const updated = { ...prev, ...changes }
            localStorage.setItem('user', JSON.stringify(updated))
            return updated
        })
    }

    const value = {
        user,
        isAuthenticated: !!user,
        loading,
        login,
        register,
        logout,
        updateUser,
        refreshUser,
    }

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
    const context = useContext(AuthContext)
    if (!context) {
        throw new Error('useAuth debe usarse dentro de un AuthProvider')
    }
    return context
}