import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import Button from '@/shared/components/Button'

const AdminQuickLinksCard = ({ role }) => {
  const { t } = useTranslation('profile')
  const navigate = useNavigate()

  const isSysAdmin = role === 'SysAdmin'

  return (
    <article className="profile-card">
      <h2 className="profile-section-title">
        <span className="profile-section-icon">🛠️</span>
        {t('sections.adminPanel')}
      </h2>

      <p className="profile-admin-desc">{t('admin.description')}</p>

      <div className="profile-admin-actions">
        <Button variant="secondary" size="sm" onClick={() => navigate('/classes')}>
          🏋️ {t('admin.manageClasses')}
        </Button>

        <Button variant="secondary" size="sm" onClick={() => navigate('/admin/plans')}>
          📋 {t('admin.managePlans')}
        </Button>

        {isSysAdmin && (
          <Button variant="secondary" size="sm" onClick={() => navigate('/admin/roles')}>
            👥 {t('admin.manageRoles')}
          </Button>
        )}
      </div>
    </article>
  )
}

export default AdminQuickLinksCard
