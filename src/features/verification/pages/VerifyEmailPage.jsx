import { useEffect, useRef } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import authService from '@/shared/services/authService'
import { useAuth } from '@/shared/contexts/AuthContext'
import '../verification.css'

const VerifyEmailPage = () => {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { t } = useTranslation('verification')
  const { user, updateUser } = useAuth()
  const token = searchParams.get('token')
  const hasCalledRef = useRef(false)

  const updateUserRef = useRef(updateUser)
  updateUserRef.current = updateUser

  useEffect(() => {
    if (hasCalledRef.current) return
    hasCalledRef.current = true

    const verify = async () => {
      const storedUser = JSON.parse(localStorage.getItem('user') || '{}')
      if (user?.emailVerified === true || storedUser?.emailVerified === true) {
        navigate('/email-verified', { replace: true })
        return
      }

      if (!token) {
        navigate('/email-verification-failed', { replace: true })
        return
      }

      try {
        await authService.verifyEmail(token)
        updateUserRef.current({ emailVerified: true })
        localStorage.setItem('emailVerifiedSync', Date.now().toString())
        await new Promise((resolve) => setTimeout(resolve, 500))
        navigate('/email-verified', { replace: true })
      } catch (err) {
        console.error('Email verification error:', err)
        const checkUser = JSON.parse(localStorage.getItem('user') || '{}')
        if (checkUser?.emailVerified === true) {
          navigate('/email-verified', { replace: true })
        } else {
          navigate('/email-verification-failed', { replace: true })
        }
      }
    }

    verify()
  }, [token, navigate, user?.emailVerified])

  return (
    <div className="verification-page">
      <div className="verification-card">
        <div className="verification-spinner" />
        <h2 className="verification-title">{t('verifying')}</h2>
      </div>
    </div>
  )
}

export default VerifyEmailPage
