import { useState } from 'react';
import { useAdminUsers } from '../../features/admin/useAdminUsers';

const allRoles = ['member', 'reviewer', 'admin', 'owner'];

export function AdminUsersPage({ user }) {
  const canManagePrivilegedRoles = user.role === 'owner';
  const { users, updateRole, error } = useAdminUsers(true);
  const [selectedRoles, setSelectedRoles] = useState({});
  const [busyId, setBusyId] = useState(null);
  const [actionError, setActionError] = useState(null);

  async function saveRole(item) {
    const nextRole = selectedRoles[item.id] || item.role;
    setBusyId(item.id);
    setActionError(null);
    try {
      await updateRole(item.id, nextRole);
    } catch (requestError) {
      setActionError(requestError.message || 'The role could not be updated.');
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section className="panel admin-section-panel">
      <div className="admin-section-heading">
        <div>
          <p className="eyebrow">ACCESS DIRECTORY</p>
          <h2>Users and roles</h2>
        </div>
        <span className="status-pill status-member">{users.length} users</span>
      </div>
      <p className="admin-section-intro">
        Admins manage members and reviewers. Only an owner can grant privileged access.
      </p>

      {(actionError || error) && (
        <p className="form-message error-message">{actionError || error?.message}</p>
      )}

      <div className="admin-list admin-user-list">
        {users.map((item) => {
          const targetIsPrivileged = ['admin', 'owner'].includes(item.role);
          const cannotEdit =
            item.id === user.id || (!canManagePrivilegedRoles && targetIsPrivileged);
          const selectedRole = selectedRoles[item.id] || item.role;
          const availableRoles = canManagePrivilegedRoles ? allRoles : ['member', 'reviewer'];

          return (
            <article className="admin-card admin-user-card" key={item.id}>
              <div className="admin-card-head">
                <div>
                  <h3>{item.name}</h3>
                  <p>{item.email}</p>
                </div>
                <span className={`status-pill status-${item.role}`}>{item.role}</span>
              </div>
              <div className="admin-role-control">
                <label>
                  Access level
                  <select
                    disabled={cannotEdit}
                    onChange={(event) =>
                      setSelectedRoles((current) => ({
                        ...current,
                        [item.id]: event.target.value,
                      }))
                    }
                    value={selectedRole}
                  >
                    {availableRoles.map((role) => (
                      <option key={role} value={role}>{role}</option>
                    ))}
                  </select>
                </label>
                <button
                  className="button button-primary"
                  disabled={cannotEdit || busyId === item.id || selectedRole === item.role}
                  onClick={() => saveRole(item)}
                  type="button"
                >
                  {busyId === item.id ? 'SAVING...' : 'SAVE ROLE'}
                </button>
              </div>
              {item.id === user.id && <p className="admin-lock-note">Your own role is locked.</p>}
            </article>
          );
        })}
      </div>
    </section>
  );
}
