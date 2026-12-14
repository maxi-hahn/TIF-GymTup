export const translatePlanName = (name, tPlans) => {
  if (!name) return name
  const key = name.trim().toLowerCase()
  return tPlans(`planNames.${key}`, { defaultValue: name })
}

export const translatePlanBenefit = (benefit, tPlans) => {
  if (!benefit) return benefit
  const key = benefit.trim().toLowerCase()
  return tPlans(`benefitNames.${key}`, { defaultValue: benefit })
}
