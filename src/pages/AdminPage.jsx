import { AppLink } from '../components/AppLink';
import { AdminOverviewPage } from './admin/AdminOverviewPage';
import { AdminSubmissionsPage } from './admin/AdminSubmissionsPage';
import { AdminUsersPage } from './admin/AdminUsersPage';
import { AdminReportsPage } from './admin/AdminReportsPage';

const editorialRoles = ['reviewer', 'admin', 'owner'];
const userManagementRoles = ['admin', 'owner'];

export function AdminPage({ section = 'overview', user }) {
  const hasEditorialAccess = editorialRoles.includes(user?.role);
  const canManageUsers = userManagementRoles.includes(user?.role);

  if (!hasEditorialAccess) {
    return (
      <main className="stack-page">
        <section className="panel status-panel">
          <p className="eyebrow">ACCESS BLOCKED</p>
          <h2>This workspace is reserved for the Betaware editorial team.</h2>
        </section>
      </main>
    );
  }

  if (section === 'users' && !canManageUsers) {
    return (
      <main className="stack-page">
        <AdminHeader section={section} showUsers={false} />
        <section className="panel status-panel">
          <p className="eyebrow">ADMIN ACCESS REQUIRED</p>
          <h2>Reviewers cannot manage user roles.</h2>
        </section>
      </main>
    );
  }

  return (
    <main className="stack-page admin-workspace">
      <AdminHeader section={section} showUsers={canManageUsers} />
      {section === 'overview' && <AdminOverviewPage user={user} />}
      {section === 'submissions' && <AdminSubmissionsPage user={user} />}
      {section === 'reports' && <AdminReportsPage />}
      {section === 'users' && <AdminUsersPage user={user} />}
    </main>
  );
}

function AdminHeader({ section, showUsers }) {
  return (
    <section className="panel admin-header">
      <div>
        <p className="eyebrow">BET AWARE CONTROL ROOM</p>
        <h2>Admin workspace</h2>
        <p>Moderation and account access stay in separate, focused queues.</p>
      </div>
      <nav aria-label="Admin sections" className="admin-tabs">
        <AppLink className={section === 'overview' ? 'admin-tab-active' : ''} href="/admin">
          Overview
        </AppLink>
        <AppLink
          className={section === 'submissions' ? 'admin-tab-active' : ''}
          href="/admin/submissions"
        >
          Submissions
        </AppLink>
        <AppLink className={section === 'reports' ? 'admin-tab-active' : ''} href="/admin/reports">
          Reports
        </AppLink>
        {showUsers && (
          <AppLink
            className={section === 'users' ? 'admin-tab-active' : ''}
            href="/admin/users"
          >
            Users
          </AppLink>
        )}
      </nav>
    </section>
  );
}
