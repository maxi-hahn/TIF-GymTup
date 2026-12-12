import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import Button from '@/shared/components/Button'
import ClassItem from './ClassItem'
import CancelClassModal from './CancelClassModal'
import inscriptionService from '@/shared/services/inscriptionService'
import { parseDate, getInscriptionDate, formatClassDate } from '@/utils/dateUtils'

const MyClassesCard = ({ inscriptions = [], onClassesUpdated }) => {
  const { t } = useTranslation('profile')
  const navigate = useNavigate()
  const [selectedClass, setSelectedClass] = useState(null)
  const [canceling, setCanceling] = useState(false)

  const handleCancelConfirm = async () => {
    if (!selectedClass) return
    setCanceling(true)
    try {
      const scheduleId = selectedClass.scheduleId || selectedClass.id
      await inscriptionService.cancel(scheduleId)
      toast.success(t('toasts.classCancelled'))
      window.dispatchEvent(new Event('planUpdated'))
      window.dispatchEvent(new Event('notificationsUpdated'))
      setSelectedClass(null)
      if (onClassesUpdated) onClassesUpdated()
    } catch (err) {
      toast.error(t('toasts.classCancelError'))
    } finally {
      setCanceling(false)
    }
  }

  const now = Date.now()

  // Filtrar inscripciones: ocultar clases pasadas / inactivas
  const activeInscriptions = inscriptions.filter((item) => {
    if (item.isActive === false) return false
    const rawDate = getInscriptionDate(item)
    const dateObj = parseDate(rawDate)
    if (dateObj && dateObj.getTime() < now) return false
    return true
  })

  // 1. Ordenar usando el timestamp real: las próximas clases van primero (más cercanas arriba)
  const sortedInscriptions = [...activeInscriptions].sort((a, b) => {
    const rawDateA = getInscriptionDate(a)
    const rawDateB = getInscriptionDate(b)
    
    const dateObjA = parseDate(rawDateA)
    const dateObjB = parseDate(rawDateB)

    const timeA = dateObjA ? dateObjA.getTime() : Infinity
    const timeB = dateObjB ? dateObjB.getTime() : Infinity
    
    const isPastA = a.isActive === false || timeA < now
    const isPastB = b.isActive === false || timeB < now

    // Clases futuras primero, clases pasadas al final
    if (!isPastA && isPastB) return -1
    if (isPastA && !isPastB) return 1

    // Si ambas son futuras, ordenar de la más cercana a la más lejana
    if (!isPastA && !isPastB) {
      if (timeA !== timeB) return timeA - timeB
    }

    // Si ambas son pasadas, ordenar las más recientes primero
    if (isPastA && isPastB) {
      if (timeA !== timeB) return timeB - timeA
    }
    
    // Si coinciden en fecha, ordena por hora de inicio (convirtiendo "14:00" a minutos)
    const getMinutes = (timeStr) => {
      if (!timeStr) return 0
      const [hours, minutes] = timeStr.split(':').map(Number)
      return (hours * 60) + minutes
    }
    
    const timeStrA = a.startTime || a.schedule?.startTime || ''
    const timeStrB = b.startTime || b.schedule?.startTime || ''
    
    return getMinutes(timeStrA) - getMinutes(timeStrB)
  })

  // 2. Determinar la fecha de la próxima clase (primera clase futura) para la etiqueta "Próxima"
  const firstUpcoming = sortedInscriptions.find((item) => {
    if (item.isActive === false) return false
    const rawDate = getInscriptionDate(item)
    const dateObj = parseDate(rawDate)
    return dateObj ? dateObj.getTime() >= now : item.isUpcoming !== false
  })

  const nextClassDateStr = firstUpcoming ? formatClassDate(getInscriptionDate(firstUpcoming)) : null

  return (
    <>
      <article className="profile-card" style={{ marginTop: '1.5rem' }}>
        <h2 className="profile-section-title">
          <span className="profile-section-icon">🗓️</span>
          {t('sections.myClasses')}
        </h2>

        {activeInscriptions.length === 0 ? (
          <div className="profile-empty-state">
            <span className="profile-empty-icon">🏋️</span>
            <h3 className="profile-empty-title">{t('classes.noClassesTitle')}</h3>
            <p className="profile-empty-desc">{t('classes.noClassesDesc')}</p>
            <Button size="sm" onClick={() => navigate('/classes')}>
              {t('classes.exploreClasses')} →
            </Button>
          </div>
        ) : (
          <div className="profile-classes-list">
            {sortedInscriptions.map((item, idx) => {
              const rawDate = getInscriptionDate(item)
              const dateObj = parseDate(rawDate)
              const isPast = item.isActive === false || (dateObj ? dateObj.getTime() < now : item.isUpcoming === false)
              const itemDateStr = formatClassDate(rawDate)

              // Solo marcar como próxima si es futura y coincide en día con la primera clase futura
              const isNext = !isPast && Boolean(nextClassDateStr && itemDateStr === nextClassDateStr)

              return (
                <ClassItem
                  key={item.inscriptionId ?? `${item.scheduleId}-${item.classDate ?? ''}-${idx}`}
                  item={item}
                  isNext={isNext}
                  onCancelClick={(cls) => setSelectedClass(cls)}
                />
              )
            })}
          </div>
        )}
      </article>

      <CancelClassModal
        isOpen={Boolean(selectedClass)}
        classData={selectedClass}
        onClose={() => setSelectedClass(null)}
        onConfirm={handleCancelConfirm}
        loading={canceling}
      />
    </>
  )
}

export default MyClassesCard
