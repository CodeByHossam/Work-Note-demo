import { useEffect, useState } from 'react'
import { UserPlus, X, ShieldCheck, User, Mail } from 'lucide-react'
import { formatDate } from '../../../utils/formatDate'
import { getInitials } from '../../../utils/getInitials'
import { filterByQuery } from '../../../utils/filters'
import { storage } from '../../../services/storage'
import { useToast } from '../../../context/ToastContext'

export default function TeamMembers() {
  const [users, setUsers] = useState([])
  const [query, setQuery] = useState('')
  const [showAddForm, setShowAddForm] = useState(false)
  const [isUsersLoading, setIsUsersLoading] = useState(true)
  const [usersError, setUsersError] = useState(null)
  const [newUser, setNewUser] = useState({ name: '', email: '', role: 'employee' })
  const { showToast } = useToast()

  useEffect(() => {
    let active = true

    storage.getUsers()
      .then((response) => { if (active) setUsers(response.data || []) })
      .catch((err) => {
        if (active) setUsersError(err?.data?.message || 'Failed to load users')
      })
      .finally(() => { if (active) setIsUsersLoading(false) })

    return () => { active = false }
  }, [])

  const filtered = filterByQuery(users, query, ['name', 'email'])

  const handleAddUser = async (e) => {
    e.preventDefault()

    try {
      const response = await storage.saveUser(newUser)
      setUsers((current) => [...current, response.data])
      setNewUser({ name: '', email: '', role: 'employee' })
      setShowAddForm(false)
      showToast('Team member added and saved in this browser.')
    } catch (err) {
      showToast(err?.data?.message || 'Failed to add user.', 'error')
    }
  }

  return (
    <section className="users-section">
      <div className="section-head">
        <div>
          <h2>Team Members</h2>
          <p>{users.length} users saved in this browser</p>
        </div>

        <div className="section-actions">
          <button
            type="button"
            className="add-user-btn"
            onClick={() => setShowAddForm(!showAddForm)}
          >
            {showAddForm ? <X size={18} /> : <UserPlus size={18} />}
            {showAddForm ? 'Cancel' : 'Add User'}
          </button>
        </div>
      </div>

      {isUsersLoading && <div className="users-empty">Loading users...</div>}

      {usersError && <div className="users-empty users-error">{usersError}</div>}

      {!isUsersLoading && !usersError && (
        <>
          {showAddForm && (
            <form className="add-user-form" onSubmit={handleAddUser}>
              <div className="form-group">
                <label htmlFor="user-name">Full name</label>
                <input
                  id="user-name"
                  type="text"
                  placeholder="e.g. Omar Khaled"
                  value={newUser.name}
                  onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="user-email">Email</label>
                <input
                  id="user-email"
                  type="email"
                  placeholder="e.g. omar@example.com"
                  value={newUser.email}
                  onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="user-role">Role</label>
                <select
                  id="user-role"
                  value={newUser.role}
                  onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
                >
                  <option value="employee">Employee</option>
                  <option value="admin">Admin</option>
                </select>
              </div>

              <div className="form-actions">
                <button type="submit" className="save-btn">
                  <UserPlus size={16} />
                  Add Member
                </button>
              </div>
            </form>
          )}

          <div className="users-toolbar">
            <input
              type="text"
              placeholder="Search users..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          <div className="users-list">
            {filtered.length > 0 ? (
              filtered.map((user) => (
                <UserRow
                  key={user._id}
                  name={user.name}
                  email={user.email}
                  role={user.role}
                  joined={user.createdAt}
                />
              ))
            ) : (
              <div className="users-empty">No users match your search</div>
            )}
          </div>
        </>
      )}
    </section>
  )
}

function UserRow({ name, email, role, joined }) {
  return (
    <div className="user-card">
      <div className={`user-avatar avatar-${role}`}>{getInitials(name)}</div>

      <div className="user-info">
        <div className="user-name">
          <strong>{name}</strong>
          <span className={`role-badge role-${role}`}>
            {role === 'admin' ? <ShieldCheck size={12} /> : <User size={12} />}
            {role}
          </span>
        </div>
        <span className="user-email">
          <Mail size={13} />
          {email}
        </span>
      </div>

      <span className="user-joined">
        Joined {formatDate(joined)}
      </span>
    </div>
  )
}
