import { useEffect, useState } from "react";
import {
  Plus,
  Trash2,
  Check,
  Sparkles,
  AlertCircle,
  Loader2,
  ClipboardList,
} from "lucide-react";
import "./App.css";

const API = import.meta.env.VITE_API_URL || "http://localhost:3000";

const EMPTY_STATES = {
  all: {
    title: "No tasks yet",
    subtitle: "Add your first task above to get started.",
  },
  active: {
    title: "All caught up!",
    subtitle: "You have no remaining active tasks.",
  },
  completed: {
    title: "Nothing completed yet",
    subtitle: "Check off a task to see it here.",
  },
};

export default function App() {
  const [todos, setTodos] = useState([]);
  const [title, setTitle] = useState("");
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  async function loadTodos() {
    try {
      setError(null);
      const response = await fetch(`${API}/todos`);
      if (!response.ok) throw new Error("Failed to load tasks.");
      setTodos(await response.json());
    } catch (err) {
      setError(err.message || "Could not connect to the server.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTodos();
  }, []);

  async function addTodo(e) {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed || submitting) return;

    setSubmitting(true);
    setError(null);

    try {
      const response = await fetch(`${API}/todos`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: trimmed }),
      });

      if (!response.ok) throw new Error("Failed to add task.");
      setTitle("");
      await loadTodos();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function toggleTodo(todo) {
    const previous = todos;
    setTodos((prev) =>
      prev.map((t) =>
        t.id === todo.id ? { ...t, completed: !t.completed } : t
      )
    );

    try {
      const response = await fetch(`${API}/todos/${todo.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed: !todo.completed }),
      });

      if (!response.ok) throw new Error("Failed to update task.");
    } catch (err) {
      setTodos(previous);
      setError(err.message);
    }
  }

  async function deleteTodo(id) {
    const previous = todos;
    setTodos((prev) => prev.filter((t) => t.id !== id));

    try {
      const response = await fetch(`${API}/todos/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) throw new Error("Failed to delete task.");
    } catch (err) {
      setTodos(previous);
      setError(err.message);
    }
  }

  async function clearCompleted() {
    const completedTodos = todos.filter((t) => t.completed);
    if (completedTodos.length === 0) return;

    const previous = todos;
    setTodos((prev) => prev.filter((t) => !t.completed));

    try {
      const results = await Promise.all(
        completedTodos.map((t) =>
          fetch(`${API}/todos/${t.id}`, { method: "DELETE" })
        )
      );
      if (results.some((r) => !r.ok)) {
        throw new Error("Failed to clear some completed tasks.");
      }
    } catch (err) {
      setTodos(previous);
      setError(err.message);
    }
  }

  const totalCount = todos.length;
  const completedCount = todos.filter((t) => t.completed).length;
  const activeCount = totalCount - completedCount;
  const progress = totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);

  const filtered = todos.filter((todo) => {
    if (filter === "active") return !todo.completed;
    if (filter === "completed") return todo.completed;
    return true;
  });

  const filterTabs = [
    { key: "all", label: "All", count: totalCount },
    { key: "active", label: "Active", count: activeCount },
    { key: "completed", label: "Completed", count: completedCount },
  ];

  const today = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
  }).format(new Date());

  return (
    <div className="page">
      <main className="container">
        <header className="hero">
          <div className="hero-top">
            <span className="eyebrow">
              <Sparkles size={13} />
              {today}
            </span>
          </div>
          <h1>
            My Tasks<span className="accent-dot">.</span>
          </h1>
          <p className="subtitle">Focus on what matters most today.</p>
        </header>

        <section className="todo-card" aria-label="Task manager">
          {/* Progress header */}
          <div className="progress-section">
            <div className="progress-meta">
              <span className="progress-label">
                {activeCount === 0 && totalCount > 0
                  ? "All tasks completed!"
                  : `${activeCount} ${activeCount === 1 ? "task" : "tasks"} remaining`}
              </span>
              <span className="progress-percent">{progress}%</span>
            </div>
            <div
              className="progress-track"
              role="progressbar"
              aria-valuenow={progress}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="progress-fill"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          {/* Add task form */}
          <form onSubmit={addTodo} className="add-form">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Add a new task..."
              aria-label="New task title"
              disabled={submitting}
            />
            <button
              type="submit"
              className="add-btn"
              disabled={!title.trim() || submitting}
            >
              {submitting ? (
                <Loader2 size={18} className="spin" />
              ) : (
                <Plus size={18} />
              )}
              <span>Add</span>
            </button>
          </form>

          {/* Error banner */}
          {error && (
            <div className="error-banner" role="alert">
              <AlertCircle size={16} />
              <span>{error}</span>
              <button
                type="button"
                className="error-dismiss"
                onClick={() => setError(null)}
              >
                Dismiss
              </button>
            </div>
          )}

          {/* Filter bar */}
          <div className="toolbar">
            <div className="filters" role="tablist" aria-label="Filter tasks">
              {filterTabs.map(({ key, label, count }) => (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={filter === key}
                  className={`filter-btn ${filter === key ? "selected" : ""}`}
                  onClick={() => setFilter(key)}
                >
                  {label}
                  <span className="badge">{count}</span>
                </button>
              ))}
            </div>

            {completedCount > 0 && (
              <button
                type="button"
                className="clear-btn"
                onClick={clearCompleted}
              >
                Clear completed
              </button>
            )}
          </div>

          {/* Task list */}
          <div className="todo-list">
            {loading ? (
              <div className="skeleton-list" aria-busy="true" aria-label="Loading tasks">
                {[1, 2, 3].map((n) => (
                  <div key={n} className="skeleton-item">
                    <div className="skeleton-circle" />
                    <div className="skeleton-line" />
                  </div>
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">
                  <ClipboardList size={26} />
                </div>
                <p className="empty-title">{EMPTY_STATES[filter].title}</p>
                <p className="empty-subtitle">{EMPTY_STATES[filter].subtitle}</p>
              </div>
            ) : (
              filtered.map((todo) => (
                <div
                  className={`todo-item ${todo.completed ? "is-done" : ""}`}
                  key={todo.id}
                >
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={todo.completed}
                    className={`check-btn ${todo.completed ? "checked" : ""}`}
                    onClick={() => toggleTodo(todo)}
                    aria-label={`Mark "${todo.title}" as ${todo.completed ? "incomplete" : "complete"
                      }`}
                  >
                    {todo.completed && <Check size={14} strokeWidth={3} />}
                  </button>

                  <span
                    className="todo-title"
                    onClick={() => toggleTodo(todo)}
                  >
                    {todo.title}
                  </span>

                  <button
                    type="button"
                    className="delete-btn"
                    onClick={() => deleteTodo(todo.id)}
                    aria-label={`Delete "${todo.title}"`}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))
            )}
          </div>
        </section>

        <footer className="footer">
          Powered by React, Node.js, PostgreSQL &amp; Docker
        </footer>
      </main>
    </div>
  );
}