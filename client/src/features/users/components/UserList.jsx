import { useEffect, useState } from 'react'
import { Plus, Search, Inbox } from 'lucide-react'
import UserCard from './UserCard'
import { filterByQuery } from '../../../utils/filters'
import { storage } from '../../../services/storage'
import { useToast } from '../../../context/ToastContext'
import '../../../styles/users/UserList.css'
import '../../../styles/home/usersForm.css'

const EMPTY_FORM = { name: '', email: '', role: 'employee' }

export default function UserList() {
  const { showToast } = useToast()
  const [page, setPage] = useState(1)
  const [query, setQuery] = useState('')
  const [users, setUsers] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [formOpen, setFormOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)

  const limit = 6
  const offset = (page - 1) * limit

  useEffect(() => {
    let active = true

    Promise.resolve()
      .then(() => {
        if (active) {
          setIsLoading(true)
          setError(null)
        }
        return storage.getUsers()
      })
      .then((response) => { if (active) setUsers(response.data || []) })
      .catch((err) => {
        if (active) setError(err?.data?.message || 'Failed to load users')
      })
      .finally(() => { if (active) setIsLoading(false) })

    return () => { active = false }
  }, [reloadKey])

  const filtered = filterByQuery(users, query, ['name', 'email'])
  const paginated = filtered.slice(offset, offset + limit)
  const total = filtered.length
  const totalPages = Math.max(1, Math.ceil(total / limit))
  const hasNext = page < totalPages

  const openAdd = () => {
    setEditingId(null)
    setForm(EMPTY_FORM)
    setFormOpen(true)
  }

  const handleEdit = (user) => {
    setEditingId(user._id)
    setForm({ name: user.name, email: user.email, role: user.role || 'employee' })
    setFormOpen(true)
  }

  const handleDelete = async (user) => {
    if (user._id === 'u-admin') {
      showToast('The seeded demo admin cannot be deleted.', 'error')
      return
    }

    if (!window.confirm(`Are you sure you want to delete "${user.name}"?`)) return

    try {
      await storage.deleteUser(user._id)
      showToast('User deleted.')
      setReloadKey((key) => key + 1)
    } catch (err) {
      showToast(err?.data?.message || 'Failed to delete user.', 'error')
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    try {
      if (editingId) {
        await storage.updateUser(editingId, form)
        showToast('User updated.')
      } else {
        await storage.saveUser(form)
        showToast('User added.')
      }

      setFormOpen(false)
      setEditingId(null)
      setForm(EMPTY_FORM)
      setReloadKey((key) => key + 1)
    } catch (err) {
      showToast(err?.data?.message || 'Failed to save user.', 'error')
    }
  }

  const handleNextPage = () => { if (hasNext) setPage(page + 1) }
  const handlePrevPage = () => setPage(Math.max(1, page - 1))

  return (
    <section className="users-section">

      <div className="users-list-header">
        <div>
          <h2>Users</h2>
          <p>Manage team members and their roles</p>
        </div>

        <button className="add-user-btn" onClick={openAdd}>
          <Plus size={18} />
          Add User
        </button>
      </div>

      {formOpen && (
        <form className="add-user-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="user-name">Full name</label>
            <input
              id="user-name"
              type="text"
              placeholder="e.g. Omar Khaled"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="user-email">Email</label>
            <input
              id="user-email"
              type="email"
              placeholder="e.g. omar@example.com"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="user-role">Role</label>
            <select
              id="user-role"
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
            >
              <option value="employee">Employee</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          <div className="form-actions">
            <button type="button" className="cancel-btn" onClick={() => setFormOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="save-btn">
              {editingId ? 'Save Changes' : 'Add User'}
            </button>
          </div>
        </form>
      )}

      <div className="users-toolbar">
        <div className="search-box">
          <Search size={16} />
          <input
            type="text"
            placeholder="Search users..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <span className="task-count">
          Showing <strong>{paginated.length}</strong> of {total} users
        </span>
      </div>

      {isLoading && <div className="users-empty">Loading users...</div>}
      {error && <div className="users-empty users-error">{error}</div>}

      {!isLoading && !error && (
        <>
          <div className="users-grid">
            {paginated.length > 0 ? (
              paginated.map((user) => (
                <UserCard
                  key={user._id}
                  user={user}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                />
              ))
            ) : (
              <div className="users-empty">
                <Inbox size={36} />
                <p>{query ? 'No users match your search' : 'No users found'}</p>
                <button className="add-user-btn" onClick={openAdd}>
                  <Plus size={18} />
                  Add your first user
                </button>
              </div>
            )}
          </div>

          {total > limit && (
            <div className="pagination-controls">
              <button onClick={handlePrevPage} disabled={page === 1}>
                Previous
              </button>
              <span>
                Page {page} of {totalPages}
              </span>
              <button onClick={handleNextPage} disabled={!hasNext}>
                Next
              </button>
            </div>
          )}
        </>
      )}
    </section>
  )
}
