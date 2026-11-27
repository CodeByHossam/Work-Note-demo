import { useEffect, useState } from 'react';
import { Plus, Search, Inbox } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import NoteCard from './NoteCard';
import '../../../styles/notes/NoteList.css';

import { storage } from '../../../services/storage';
import { useToast } from '../../../context/ToastContext';

export default function NoteList() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [page, setPage] = useState(1);
  const [query, setQuery] = useState('');
  const [notes, setNotes] = useState([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  const limit = 5;
  const offset = (page - 1) * limit;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const hasNext = page < totalPages;

  useEffect(() => {
    let active = true;

    Promise.resolve()
      .then(() => {
        if (active) {
          setIsLoading(true);
          setError(null);
        }
        return storage.getNotes({ limit, offset });
      })
      .then((response) => {
        if (!active) return;
        setNotes(response.data || []);
        setTotal(response.total ?? response.data.length);
      })
      .catch((err) => {
        if (active) setError(err?.data?.message || err?.message || 'Failed to fetch notes');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => { active = false };
  }, [limit, offset, reloadKey]);

  const filtered = query
    ? notes.filter((note) =>
        `${note.title} ${note.description || ''}`
          .toLowerCase()
          .includes(query.toLowerCase()),
      )
    : notes;

  const handleEdit = (note) => {
    navigate(`/notes/edit/${note._id}`);
  };

  const handleDelete = async (note) => {
    if (!window.confirm(`Are you sure you want to delete "${note.title}"?`)) return;

    try {
      await storage.deleteNote(note._id);
      showToast('Task deleted.');
      if (notes.length === 1 && page > 1) setPage(page - 1);
      else setReloadKey((key) => key + 1);
    } catch (err) {
      showToast(err?.data?.message || 'Failed to delete note.', 'error');
    }
  };

  const handleAddTask = () => navigate('/notes/new');
  const handleNextPage = () => { if (hasNext) setPage(page + 1); };
  const handlePrevPage = () => setPage(Math.max(1, page - 1));

  return (
    <section className="notes-section">

      {/* Header */}
      <div className="notes-list-header">
        <div>
          <h2>Tasks</h2>
          <p>Tasks assigned to your team</p>
        </div>

        <button className="add-task-btn" onClick={handleAddTask}>
          <Plus size={18} />
          Add Task
        </button>
      </div>

      {/* Toolbar */}
      {!isLoading && !error && (
        <div className="notes-toolbar">
          <div className="search-box">
            <Search size={16} />
            <input
              type="text"
              placeholder="Search tasks..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          <span className="task-count">
            Showing <strong>{filtered.length}</strong> of {total} tasks
          </span>
        </div>
      )}

      {/* Loading skeletons */}
      {isLoading && (
        <div className="notes-grid">
          {[1, 2, 3].map((n) => (
            <div className="note-card skeleton-card" key={n}>
              <div className="skeleton skeleton-title" />
              <div className="skeleton skeleton-line" />
              <div className="skeleton skeleton-line short" />
            </div>
          ))}
        </div>
      )}

      {/* Error */}
      {error && <div className="notes-error">{error}</div>}

      {/* Data */}
      {!isLoading && !error && (
        <>
          <div className="notes-grid">
            {filtered.length > 0 ? (
              filtered.map((note) => (
                <NoteCard
                  key={note._id}
                  note={note}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                />
              ))
            ) : (
              <div className="notes-empty">
                <Inbox size={36} />
                <p>{query ? 'No tasks match your search' : 'No tasks yet'}</p>
                <button className="add-task-btn" onClick={handleAddTask}>
                  <Plus size={18} />
                  Create your first task
                </button>
              </div>
            )}
          </div>

          {/* Pagination Controls */}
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
  );
}
