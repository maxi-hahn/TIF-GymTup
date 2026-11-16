import { useTranslation } from 'react-i18next'
import Button from '@/shared/components/Button'
import dayOfWeekMap from '@/utils/dayOfWeekMap'
import { getTimeUntilText, parseDate, getInscriptionDate, formatClassDate } from '@/utils/dateUtils'

const fallbackDayNames = {
  0: 'Lunes', 1: 'Martes', 2: 'Miércoles', 3: 'Jueves', 4: 'Viernes', 5: 'Sábado', 6: 'Domingo',
  '0': 'Lunes', '1': 'Martes', '2': 'Miércoles', '3': 'Jueves', '4': 'Viernes', '5': 'Sábado', '6': 'Domingo',
  'monday': 'Lunes', 'tuesday': 'Martes', 'wednesday': 'Miércoles',
  'thursday': 'Jueves', 'friday': 'Viernes', 'saturday': 'Sábado', 'sunday': 'Domingo'
}

const ClassItem = ({ item, isNext, onCancelClick }) => {
  const { t } = useTranslation(['profile', 'classes'])

  const className = item.className || item.schedule?.className || item.name || 'Clase'
  
  const rawDay = item.day ?? item.schedule?.day ?? item.dayOfWeek ?? item.schedule?.dayOfWeek
  let dayName = ''
  if (rawDay !== undefined && rawDay !== null) {
    const key = dayOfWeekMap[rawDay]
    dayName = key ? t(key, { ns: 'classes' }) : (fallbackDayNames[rawDay] || (typeof rawDay === 'string' && rawDay.length > 2 ? rawDay : `Día ${rawDay}`))
  }

  const startTime = item.startTime || item.schedule?.startTime || ''
  const endTime = item.endTime || item.schedule?.endTime || ''
  
  // Usar item.classDate o item.schedule.nextClassDate
  const rawDate = getInscriptionDate(item)
  const classDateObj = parseDate(rawDate)

  // Comparar con el timestamp actual o isActive para determinar si ya pasó
  const isPast = item.isActive === false || (classDateObj ? classDateObj.getTime() < Date.now() : item.isUpcoming === false)
  const isUpcoming = !isPast

  const dateStr = formatClassDate(rawDate)
  const timeUntilStr = isUpcoming ? getTimeUntilText(classDateObj) : ''

  return (
    <div className="profile-class-item">
      <div className="profile-class-main-info">
        <div className="profile-class-title-row">
          <h4 className="profile-class-name">{className}</h4>
          
          {/* Etiqueta: Solo muestra "Próxima" si es la clase más cercana (o del mismo día) */}
          {isUpcoming && isNext ? (
            <span className="profile-badge profile-badge-active">
              {t('classes.upcoming')}
            </span>
          ) : !isUpcoming ? (
            <span className="profile-badge profile-badge-expired">
              {t('classes.passed')}
            </span>
          ) : null}

          {timeUntilStr && (
            <span className="profile-badge profile-badge-role" style={{ color: '#24d1a7', borderColor: 'rgba(36, 209, 167, 0.3)' }}>
              ⏳ {timeUntilStr}
            </span>
          )}
        </div>

        <div className="profile-class-meta">
          {(dayName || startTime) && (
            <div className="profile-class-meta-item">
              <span>🕒</span>
              <strong style={{ color: '#ffffff' }}>
                {dayName} {startTime ? `(${startTime.slice(0, 5)}${endTime ? ` - ${endTime.slice(0, 5)}` : ''})` : ''}
              </strong>
            </div>
          )}

          {dateStr && (
            <div className="profile-class-meta-item">
              <span>📅</span>
              <span>{dateStr}</span>
            </div>
          )}
        </div>
      </div>

      {isUpcoming && (
        <Button
          size="xs"
          variant="destructive"
          onClick={() => onCancelClick(item)}
        >
          {t('classes.cancelEnrollment')}
        </Button>
      )}
    </div>
  )
}

export default ClassItem
