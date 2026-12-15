import { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { useTranslation } from 'react-i18next'
import toast from 'react-hot-toast'
import inscriptionService from '@/shared/services/inscriptionService'
import dayOfWeekMap from '@/utils/dayOfWeekMap'
import './ScheduleManagementModal.css'

const ScheduleEnrolledUsersModal = ({
  schedule,
  onClose,
  onUserUnsubscribed
}) => {
  const { t } = useTranslation('classes')
  const [enrolledUsers, setEnrolledUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [unsubscribingId, setUnsubscribingId] = useState(null)

  useEffect(() => {
    if (!schedule?.id) return

    const fetchEnrolled = async () => {
      setLoading(true)
      setError(false)
      try {
        const data = await inscriptionService.getScheduleEnrolledUsers(schedule.id)
        setEnrolledUsers(Array.isArray(data) ? data : [])
      } catch (err) {
        console.error('Error loading enrolled users:', err)
        setError(true)
      } finally {
        setLoading(false)
      }
    }

    fetchEnrolled()
  }, [schedule?.id])

  if (!schedule) return null

  const dayName = dayOfWeekMap[schedule.dayOfWeek]
    ? t(dayOfWeekMap[schedule.dayOfWeek])
    : schedule.dayOfWeek

  const handleUnsubscribe = async (enrolledUser) => {
    setUnsubscribingId(enrolledUser.userId)
    try {
      await inscriptionService.unsubscribeUser(enrolledUser.userId, schedule.id)
      setEnrolledUsers((prev) =>
        prev.filter((item) => item.userId !== enrolledUser.userId)
      )
      toast.success(t('unsubscribeUserSuccess', { name: enrolledUser.name }))
      if (onUserUnsubscribed) {
        await onUserUnsubscribed()
      }
    } catch (err) {
      console.error('Error unsubscribing user:', err)
      toast.error(t('unsubscribeUserError'))
    } finally {
      setUnsubscribingId(null)
    }
  }

  return createPortal(
    <div className="schedule-modal-overlay" onClick={onClose}>
      <div
        className="schedule-management-modal"
        style={{ maxWidth: '520px', width: '92%' }}
        onClick={(event) => event.stopPropagation()}
      >
        <div
          className="schedule-modal-header"
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}
        >
          <h2 style={{ margin: 0 }}>{t('enrolledUsersListTitle')}</h2>
          <button
            type="button"
            aria-label={t('close')}
            onClick={onClose}
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              border: '1px solid rgba(255, 255, 255, 0.14)',
              background: 'rgba(255, 255, 255, 0.06)',
              color: '#b0c4d6',
              fontSize: '16px',
              lineHeight: 1,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              flexShrink: 0,
            }}
          >
            ✕
          </button>
        </div>

        <p className="schedule-modal-info">
          📅 {dayName} ({schedule.startTime?.slice(0, 5)} - {schedule.endTime?.slice(0, 5)})
        </p>

        <div
          style={{
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: '12px',
            background: 'rgba(11, 22, 32, 0.55)',
            padding: '12px',
            maxHeight: '300px',
            overflowY: 'auto',
          }}
        >
          {loading ? (
            <p style={{ margin: '16px 0', textAlign: 'center', color: '#b0c4d6' }}>
              {t('loadingEnrolledUsers')}
            </p>
          ) : error ? (
            <p style={{ margin: '16px 0', textAlign: 'center', color: '#f87171' }}>
              {t('errorLoadingEnrolledUsers')}
            </p>
          ) : enrolledUsers.length === 0 ? (
            <p style={{ margin: '16px 0', textAlign: 'center', color: '#b0c4d6' }}>
              {t('noEnrolledUsers')}
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {enrolledUsers.map((enrolled) => (
                <div
                  key={enrolled.inscriptionId || enrolled.userId}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '12px',
                    padding: '10px 12px',
                    borderRadius: '8px',
                    background: 'rgba(19, 33, 45, 0.85)',
                    border: '1px solid rgba(255, 255, 255, 0.07)',
                  }}
                >
                  <div style={{ textAlign: 'left', minWidth: 0 }}>
                    <p
                      style={{
                        margin: 0,
                        fontWeight: 600,
                        color: '#ffffff',
                        fontSize: '0.95rem',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {enrolled.name}
                    </p>
                    <p
                      style={{
                        margin: '2px 0 0',
                        color: '#b0c4d6',
                        fontSize: '0.8rem',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {enrolled.email}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={unsubscribingId === enrolled.userId}
                    onClick={() => handleUnsubscribe(enrolled)}
                    style={{
                      flexShrink: 0,
                      padding: '6px 12px',
                      borderRadius: '6px',
                      border: '1px solid rgba(239, 68, 68, 0.4)',
                      background: 'rgba(239, 68, 68, 0.15)',
                      color: '#f87171',
                      fontWeight: 600,
                      fontSize: '0.8rem',
                      cursor: unsubscribingId === enrolled.userId ? 'wait' : 'pointer',
                    }}
                  >
                    {unsubscribingId === enrolled.userId ? t('canceling') : t('unsubscribeUser')}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  )
}

export default ScheduleEnrolledUsersModal
