import { useState } from 'react'
import { useNavigate, useLocation, Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useTranslation } from 'react-i18next'
import toast from 'react-hot-toast'
import { useAuth } from '@/shared/contexts/AuthContext'
import SubmitButton from '@/shared/components/SubmitButton'
import '@/shared/layouts/AuthLayout.css'

const LoginPage = () => {
    const { t } = useTranslation('auth')
    const { login } = useAuth()
    const navigate = useNavigate()
    const location = useLocation()
    const [showRegisteredModal, setShowRegisteredModal] = useState(
        Boolean(location.state?.justRegistered)
    )
    const [loginError, setLoginError] = useState('')

    const handleAcceptModal = () => {
        setShowRegisteredModal(false)
        navigate('/login', { replace: true, state: null })
    }

    const loginSchema = z.object({
        email: z.string().min(1, t('emailRequired')).email(t('emailInvalid')),
        password: z.string().min(1, t('passwordRequired')),
    })

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm({
        resolver: zodResolver(loginSchema),
    })

    const onSubmit = async (formData) => {
        if (showRegisteredModal) return
        setLoginError('')
        try {
            await login(formData.email, formData.password)
            navigate('/')
        } catch (error) {
            const status = error.response?.status
            const msg = status === 401
                ? t('invalidCredentials')
                : status === 403
                    ? t('accountDisabled')
                    : t('genericError')
            setLoginError(msg)
            toast.error(msg, { duration: 5000 })
        }
    }

    return (
        <div className="auth-page">
            <div className="auth-card">
                <h1 className="auth-title">{t('loginTitle')}</h1>
                <p className="auth-subtitle">{t('loginSubtitle')}</p>

                {showRegisteredModal && (
                    <div
                        role="dialog"
                        aria-modal="true"
                        style={{
                            position: 'fixed',
                            inset: 0,
                            backgroundColor: 'rgba(8, 15, 22, 0.78)',
                            backdropFilter: 'blur(4px)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            padding: '20px',
                            zIndex: 1000,
                        }}
                    >
                        <div
                            style={{
                                width: '100%',
                                maxWidth: '400px',
                                backgroundColor: '#13212d',
                                border: '1px solid rgba(36, 209, 167, 0.35)',
                                borderRadius: '16px',
                                padding: '28px 24px',
                                textAlign: 'center',
                                boxShadow: '0 16px 40px rgba(0, 0, 0, 0.5)',
                            }}
                        >
                            <div
                                style={{
                                    width: '56px',
                                    height: '56px',
                                    borderRadius: '50%',
                                    backgroundColor: 'rgba(36, 209, 167, 0.15)',
                                    border: '1px solid rgba(36, 209, 167, 0.35)',
                                    color: '#6ff3c4',
                                    fontSize: '26px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    margin: '0 auto 16px',
                                }}
                            >
                                ✓
                            </div>
                            <h2 style={{ margin: '0 0 10px', color: '#ffffff', fontSize: '1.25rem' }}>
                                {t('registerModalTitle')}
                            </h2>
                            <p style={{ margin: '0 0 22px', color: '#b0c4d6', fontSize: '0.95rem', lineHeight: 1.5 }}>
                                {t('registerModalMessage')}
                            </p>
                            <button
                                type="button"
                                onClick={handleAcceptModal}
                                style={{
                                    width: '100%',
                                    padding: '11px 20px',
                                    borderRadius: '8px',
                                    border: 'none',
                                    backgroundColor: '#24d1a7',
                                    color: '#0f1a24',
                                    fontWeight: 700,
                                    fontSize: '0.95rem',
                                    cursor: 'pointer',
                                }}
                            >
                                {t('acceptButton')}
                            </button>
                        </div>
                    </div>
                )}

                <form className="auth-form" onSubmit={handleSubmit(onSubmit)} noValidate>
                    <div className="auth-field">
                        <label htmlFor="email">{t('email')}</label>
                        <input id="email" type="email" {...register('email')} />
                        {errors.email && <span className="auth-field-error">{errors.email.message}</span>}
                    </div>

                    <div className="auth-field">
                        <label htmlFor="password">{t('password')}</label>
                        <input id="password" type="password" {...register('password')} />
                        {errors.password && <span className="auth-field-error">{errors.password.message}</span>}
                        <Link to="/forgot-password" className="auth-forgot-link">{t('forgotPasswordLink')}</Link>
                    </div>

                    {loginError && (
                        <div
                            role="alert"
                            style={{
                                backgroundColor: 'rgba(239, 68, 68, 0.12)',
                                border: '1px solid rgba(239, 68, 68, 0.35)',
                                borderRadius: '8px',
                                padding: '10px 12px',
                                color: '#fca5a5',
                                fontSize: '0.875rem',
                                textAlign: 'center',
                            }}
                        >
                            ⚠️ {loginError}
                        </div>
                    )}

                    <SubmitButton className="auth-submit" loading={isSubmitting} loadingText={t('loggingIn')}>
                        {t('loginButton')}
                    </SubmitButton>
                </form>

                <p className="auth-footer">
                    {t('noAccount')} <Link to="/register">{t('registerLink')}</Link>
                </p>
            </div>
        </div>
    )
}

export default LoginPage