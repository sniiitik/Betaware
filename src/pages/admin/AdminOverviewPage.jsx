import { AppLink } from '../../components/AppLink';
import { useAdminUsers } from '../../features/admin/useAdminUsers';
import { useAdminSubmissions } from '../../features/submissions/useAdminSubmissions';

export function AdminOverviewPage({ user }) {
  const canManageUsers = ['admin', 'owner'].includes(user.role);
  const { submissions, error: submissionsError } = useAdminSubmissions(true);
  const { users, error: usersError } = useAdminUsers(canManageUsers);
  const pendingCount = submissions.filter((item) => item.status === 'pending').length;

  return (
    <>
      {(submissionsError || usersError) && (
        <section className="panel form-message error-message">
          {submissionsError?.message || usersError?.message}
        </section>
      )}
      <section className="admin-overview-grid">
        <AppLink className="admin-overview-card admin-overview-primary" href="/admin/submissions">
          <span className="eyebrow">REVIEW QUEUE</span>
          <strong>{pendingCount}</strong>
          <span>pending submission{pendingCount === 1 ? '' : 's'}</span>
        </AppLink>
        {canManageUsers && (
          <AppLink className="admin-overview-card" href="/admin/users">
            <span className="eyebrow">ACCESS DIRECTORY</span>
            <strong>{users.length}</strong>
            <span>registered user{users.length === 1 ? '' : 's'}</span>
          </AppLink>
        )}
        <article className="admin-overview-card admin-overview-role">
          <span className="eyebrow">YOUR ACCESS</span>
          <strong className="admin-role-name">{user.role}</strong>
          <span>role-protected server permissions</span>
        </article>
      </section>
    </>
  );
}
