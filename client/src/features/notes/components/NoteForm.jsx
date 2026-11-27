import { useEffect, useState } from 'react'
import { Save, X } from 'lucide-react'
import { useNavigate, useParams } from 'react-router-dom'
import '../../../styles/notes/NoteForm.css'

import { storage } from '../../../services/storage'
import { useToast } from '../../../context/ToastContext'

export default function NoteForm() {
  const { id } = useParams()
  const isEditing = Boolean(id)
  const [note, setNote] = useState(null)
  const [users, setUsers] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState(null)

  useEffect(() => {
    let active = true

    Promise.resolve()
      .then(() => {
        if (active) setIsLoading(true)
        return Promise.all([
          isEditing ? storage.getNote(id) : Promise.resolve(null),
          storage.getUserDropdown(),
        ])
      })
      .then(([noteResponse, userResponse]) => {
        if (!active) return
        setNote(noteResponse?.data || null)
        setUsers(userResponse.data || [])
      })
      .catch((err) => {
        if (active) setLoadError(err?.data?.message || 'Failed to load the task.')
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => { active = false }
  }, [id, isEditing])

  if (isLoading) {
    return (
      <form className="note-form">
        <p>Loading...</p>
      </form>
    )
  }

  if (loadError) {
    return (
      <form className="note-form">
        <p className="form-error">{loadError}</p>
      </form>
    )
  }

  return (
    <NoteFormFields
      key={isEditing ? (note?._id || id) : 'new'}
      initialNote={note}
      users={users}
      isEditing={isEditing}
    />
  )
}

function NoteFormFields({ initialNote, users, isEditing }) {
  const navigate = useNavigate()
  const { showToast } = useToast()

  const [title, setTitle] = useState(initialNote?.title || '')
  const [description, setDescription] = useState(initialNote?.description || '')
  const [assignedTo, setAssignedTo] = useState(initialNote?.assignedTo?._id || '')
  const [state, setState] = useState(initialNote?.state || 'pending')
  const [error, setError] = useState(null)
  const [isSaving, setIsSaving] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)

    if (!title.trim()) {
      setError('Task title is required.')
      return
    }
    if (!description.trim()) {
      setError('Description is required.')
      return
    }
    if (!assignedTo) {
      setError('Please assign the task to an employee.')
      return
    }

    setIsSaving(true)
    try {
      if (isEditing) {
        await storage.updateNote(initialNote._id, { title, description, assignedTo, state })
        showToast('Task updated.')
      } else {
        await storage.saveNote({ title, description, assignedTo })
        showToast('Task created.')
      }

      navigate('/notes')
    } catch (err) {
      setError(err?.data?.message || 'Failed to save the task.')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <form className="note-form" onSubmit={handleSubmit}>

      <div className="form-header">
        <div>
          <h1>{isEditing ? 'Update Task' : 'Create Task'}</h1>
          <p>
            {isEditing
              ? 'Update the task details.'
              : 'Assign a new task to an employee.'}
          </p>
        </div>
      </div>

      {error && (
        <p className="form-error">{error}</p>
      )}

      <div className="form-group">
        <label htmlFor="title">Task Title</label>

        <input
          id="title"
          type="text"
          placeholder="Enter task title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="description">Description</label>

        <textarea
          id="description"
          placeholder="Describe the task..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows="6"
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="assignedTo">Assign To</label>

        <select
          id="assignedTo"
          value={assignedTo}
          onChange={(e) => setAssignedTo(e.target.value)}
          required
        >
          <option value="">Select an employee</option>
          {users.map((user) => (
            <option key={user._id} value={user._id}>
              {user.name}
            </option>
          ))}
        </select>
      </div>

      {isEditing && (
        <div className="form-group">
          <label htmlFor="state">Status</label>

          <select
            id="state"
            value={state}
            onChange={(e) => setState(e.target.value)}
          >
            <option value="pending">Pending</option>
            <option value="started">Started</option>
            <option value="completed">Completed</option>
          </select>
        </div>
      )}

      <div className="form-actions">

        <button
          type="button"
          className="cancel-btn"
          onClick={() => navigate('/notes')}
        >
          <X size={18} />
          Cancel
        </button>

        <button
          type="submit"
          className="save-btn"
          disabled={isSaving}
        >
          <Save size={18} />
          {isSaving
            ? 'Saving...'
            : isEditing
              ? 'Update Task'
              : 'Create Task'}
        </button>

      </div>

    </form>
  )
}
