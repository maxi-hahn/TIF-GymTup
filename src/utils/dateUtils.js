/**
 * Utilidad para calcular la fecha del próximo día de la semana correspondiente.
 * Convención de entrada: 0=Lunes, 1=Martes, 2=Miércoles, 3=Jueves, 4=Viernes, 5=Sábado, 6=Domingo
 */
export function calculateNextClassDate(targetDayOfWeek, startTimeStr) {
  if (targetDayOfWeek === undefined || targetDayOfWeek === null) return null

  const now = new Date()
  const currentJsDay = now.getDay() // 0=Dom, 1=Lun, ..., 6=Sab
  
  // Convertir convención de la app (0=Lun, 1=Mar, ..., 6=Dom) a convención JS (0=Dom, 1=Lun, ..., 6=Sab)
  const appDayToJsDay = {
    0: 1, // Lunes
    1: 2, // Martes
    2: 3, // Miércoles
    3: 4, // Jueves
    4: 5, // Viernes
    5: 6, // Sábado
    6: 0  // Domingo
  }

  const targetJsDay = appDayToJsDay[Number(targetDayOfWeek)] ?? Number(targetDayOfWeek)
  let daysUntil = targetJsDay - currentJsDay

  // Parsear la hora de inicio si existe (ej. "09:00:00" o "09:00")
  let startHour = 0
  let startMin = 0
  if (startTimeStr) {
    const parts = startTimeStr.split(':')
    startHour = parseInt(parts[0], 10) || 0
    startMin = parseInt(parts[1], 10) || 0
  }

  // Si es el mismo día de la semana
  if (daysUntil === 0) {
    const classTimeThisDay = new Date(now)
    classTimeThisDay.setHours(startHour, startMin, 0, 0)

    // Si la hora de la clase ya pasó hoy, la próxima ocurrencia es dentro de 7 días
    if (now >= classTimeThisDay) {
      daysUntil = 7
    }
  } else if (daysUntil < 0) {
    daysUntil += 7
  }

  const resultDate = new Date(now)
  resultDate.setDate(now.getDate() + daysUntil)
  resultDate.setHours(startHour, startMin, 0, 0)

  return resultDate
}

/**
 * Obtiene la fecha de una inscripción soportando todas las variantes de payload del backend:
 * classDate, schedule.nextClassDate, nextClassDate o date.
 */
export function getInscriptionDate(item) {
  if (!item) return null
  return item.classDate || item.schedule?.nextClassDate || item.nextClassDate || item.date || null
}

/**
 * Parsea una fecha/string a un objeto Date válido sin alterar la zona horaria local.
 */
export function parseDate(dateInput) {
  if (!dateInput) return null
  if (dateInput instanceof Date) {
    return isNaN(dateInput.getTime()) ? null : dateInput
  }
  const d = new Date(dateInput)
  return isNaN(d.getTime()) ? null : d
}

/**
 * Formatea la fecha de la clase en español (Argentina) asegurando la zona horaria correcta sin desfasar el día.
 */
export function formatClassDate(dateInput) {
  const d = parseDate(dateInput)
  if (!d) return ''
  return d.toLocaleDateString('es-AR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'America/Argentina/Buenos_Aires'
  })
}

/**
 * Calcula la diferencia amigable de tiempo hasta la fecha especificada en la zona horaria local.
 * Si la clase ya pasó (timestamp <= now), devuelve '' para evitar falsos "¡Es hoy!".
 * Ejemplos: "¡Es hoy!", "Mañana", "En X días"
 */
export function getTimeUntilText(targetDate) {
  if (!targetDate) return ''

  const classObj = parseDate(targetDate)
  if (!classObj) return ''

  const now = new Date()

  // Si la fecha y hora ya pasaron, no mostrar badge de cuenta regresiva
  if (classObj.getTime() <= now.getTime()) {
    return ''
  }

  // Normalizar ambas fechas a medianoche en tiempo local
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const classDay = new Date(classObj.getFullYear(), classObj.getMonth(), classObj.getDate())

  const diffMs = classDay.getTime() - today.getTime()
  const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24))

  // Comparación por día calendario local
  const isToday = classDay.getTime() === today.getTime() || 
                  classObj.toLocaleDateString('es-AR', { timeZone: 'America/Argentina/Buenos_Aires' }) === 
                  now.toLocaleDateString('es-AR', { timeZone: 'America/Argentina/Buenos_Aires' })

  if (isToday) return '¡Es hoy!'
  if (diffDays === 1) return 'Mañana'
  if (diffDays > 1) return `En ${diffDays} días`
  return ''
}
