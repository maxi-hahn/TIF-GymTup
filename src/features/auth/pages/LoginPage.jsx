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
    const [showRegisteredBanner, setShowRegisteredBanner] = useState(
        Boolean(location.state?.justRegistered)
    )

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
        try {
            await login(formData.email, formData.password)
            navigate('/')
        } catch (error) {
            if (error.response?.status === 401) {
                toast.error(t('invalidCredentials'))
            } else {
                toast.error(t('genericError'))
            }
        }
    }

    return (
        <div className="auth-page">
            <div className="auth-card">
                <h1 className="auth-title">{t('loginTitle')}</h1>
                <p className="auth-subtitle">{t('loginSubtitle')}</p>

                {showRegisteredBanner && (
                    <div
                        style={{
                            backgroundColor: 'rgba(36, 209, 167, 0.12)',
                            border: '1px solid rgba(36, 209, 167, 0.35)',
                            borderRadius: '10px',
                            padding: '12px 14px',
                            marginBottom: '18px',
                            color: '#6ff3c4',
                            fontSize: '0.9rem',
                            lineHeight: 1.45,
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '10px',
                        }}
                    >
                        <span>✓ {t('registerSuccess')}</span>
                        <button
                            type="button"
                            onClick={() => setShowRegisteredBanner(false)}
                            style={{
                                alignSelf: 'flex-end',
                                background: '#24d1a7',
                                color: '#0f1a24',
                                border: 'none',
                                borderRadius: '6px',
                                padding: '5px 12px',
                                fontWeight: 600,
                                fontSize: '0.8rem',
                                cursor: 'pointer',
                            }}
                        >
                            {t('acceptButton')}
                        </button>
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