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

        const userData = {
            id,
            name,
            email: userEmail,
            rol,
            planName,
            hasPlan,
            emailVerified
        }

        localStorage.setItem('token', token)
        localStorage.setItem('user', JSON.stringify(userData))
        setUser(userData)

        return userData
    }

    const register = async (formData) => {
        const data = await authService.register(formData)

        const token = data?.token
        const userData = {
            id: data?.id || data?.user?.id,
            name: data?.name || data?.user?.name || formData.name,
            email: data?.email || data?.user?.email || formData.email,
            rol: data?.rol || data?.user?.rol || 'Client',
            planName: data?.planName || data?.user?.planName || null,
            hasPlan: data?.hasPlan || data?.user?.hasPlan || false,
            emailVerified: data?.emailVerified ?? data?.user?.emailVerified ?? false,
        }

        if (token) {
            localStorage.setItem('token', token)
        }
        localStorage.setItem('user', JSON.stringify(userData))
        setUser(userData)

        return userData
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