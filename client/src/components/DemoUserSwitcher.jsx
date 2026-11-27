// DemoUserSwitcher — persistent dropdown for swapping the active demo user.
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronDown, UserRound } from 'lucide-react'

import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import seed from '../data/seed.json'

const ROLE_GROUPS = Object.freeze([
  { label: 'Admins', role: 'admin' },
  { label: 'Employees', role: 'employee' },
])

const roleLabel = (role) => (role === 'admin' ? 'Admin' : 'Employee')

export default function DemoUserSwitcher() {
  const { user, switchUser } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()
  const users = useMemo(() => seed.users, [])
  const [isSwitching, setIsSwitching] = useState(false)

  const selectedUserId = users.some((item) => item._id === user?._id)
    ? user._id
    : ''

  const handleChange = async (event) => {
    const userId = event.target.value
    const nextUser = users.find((item) => item._id === userId)
    if (!nextUser || userId === user?._id) return

    setIsSwitching(true)
    try {
      await switchUser(userId)
      showToast(`Switched to ${nextUser.name} (${roleLabel(nextUser.role)})`)
      navigate('/', { replace: true })
    } catch (error) {
      showToast(error?.data?.message || 'Could not switch demo user.', 'error')
    } finally {
      setIsSwitching(false)
    }
  }

  return (
    <div className="demo-user-switcher">
      <UserRound size={16} aria-hidden="true" />
      <label htmlFor="demo-user-select">Demo user</label>

      <div className="demo-user-select-wrap">
        <select
          id="demo-user-select"
          aria-label="Switch demo user"
          value={selectedUserId}
          onChange={handleChange}
          disabled={isSwitching}
        >
          {!selectedUserId && <option value="">Select user</option>}

          {ROLE_GROUPS.map((group) => (
            <optgroup key={group.role} label={group.label}>
              {users
                .filter((item) => item.role === group.role)
                .map((item) => (
                  <option key={item._id} value={item._id}>
                    {item.name} — {roleLabel(item.role)}
                  </option>
                ))}
            </optgroup>
          ))}
        </select>

        <ChevronDown size={14} aria-hidden="true" />
      </div>
    </div>
  )
}
