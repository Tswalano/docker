import { useEffect, useState } from "react";
import { Plus, Trash2, CheckCircle2, Circle } from "lucide-react";

const API = import.meta.env.VITE_API_URL || "http://localhost:3000";

export default function App() {
  const [todos, setTodos] = useState([]);
  const [title, setTitle] = useState("");
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  async function loadTodos() {
    try {
      const response = await fetch(`${API}/todos`);
      if (!response.ok) throw new Error("Failed to load todos");
      setTodos(await response.json());
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTodos();
  }, []);

  async function addTodo(e) {
    e.preventDefault();
    if (!title.trim()) return;

    const response = await fetch(`${API}/todos`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title })
    });

    if (response.ok) {
      setTitle("");
      loadTodos();
    }
  }

  async function toggleTodo(todo) {
    const response = await fetch(`${API}/todos/${todo.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ completed: !todo.completed })
    });

    if (response.ok) loadTodos();
  }

  async function deleteTodo(id) {
    const response = await fetch(`${API}/todos/${id}`, {
      method: "DELETE"
    });

    if (response.ok) loadTodos();
  }

  const filtered = todos.filter(todo => {
    if (filter === "active") return !todo.completed;
    if (filter === "completed") return todo.completed;
    return true;
  });

  const remaining = todos.filter(todo => !todo.completed).length;

  return (
    <main className="container">
      <header>
        <span className="eyebrow">PRODUCTIVITY APP</span>
        <h1>My Tasks<span>.</span></h1>
        <p>Keep track of what matters today.</p>
      </header>

      <section className="todo-card">
        <form onSubmit={addTodo} className="add-form">
          <input
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="What needs to get done?"
          />
          <button type="submit">
            <Plus size={18} /> Add
          </button>
        </form>

        <div className="toolbar">
          <span>{remaining} tasks remaining</span>

          <div className="filters">
            {["all", "active", "completed"].map(item => (
              <button
                key={item}
                className={filter === item ? "selected" : ""}
                onClick={() => setFilter(item)}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <div className="todo-list">
          {loading ? (
            <p className="empty">Loading tasks...</p>
          ) : filtered.length === 0 ? (
            <p className="empty">No tasks here. Add one to get started!</p>
          ) : (
            filtered.map(todo => (
              <div className="todo-item" key={todo.id}>
                <button
                  className="check"
                  onClick={() => toggleTodo(todo)}
                  aria-label="Toggle task"
                >
                  {todo.completed
                    ? <CheckCircle2 color="#16a34a" />
                    : <Circle color="#999" />}
                </button>

                <span className={todo.completed ? "done" : ""}>
                  {todo.title}
                </span>

                <button
                  className="delete"
                  onClick={() => deleteTodo(todo.id)}
                  aria-label="Delete task"
                >
                  <Trash2 size={17} />
                </button>
              </div>
            ))
          )}
        </div>
      </section>

      <footer>
        Powered by React, Node.js, PostgreSQL & Docker
      </footer>
    </main>
  );
}