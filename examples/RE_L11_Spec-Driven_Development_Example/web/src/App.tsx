import { useCallback, useEffect, useMemo, useState, type CSSProperties } from "react";
import {
  ArrowDownToLine, Check, CircleAlert, Inbox, LayoutList, Pencil,
  Plus, RefreshCw, Search, Sparkles, Star, Trash2, X,
} from "lucide-react";
import { CATEGORIES, type TodoDTO, type TodoDraft, type TodoListResponse } from "../../src/contracts";
import { todosApi } from "./api";
import { exportCsv } from "./exportCsv";
import { TodoModal, Overlay } from "./TodoDialogs";
import { categoryColors, priorityLabels, readableDate } from "./ui";

export default function App() {
  const [data, setData] = useState<TodoListResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<{ text: string; error?: boolean } | null>(null);
  const [editing, setEditing] = useState<TodoDTO | "new" | null>(null);
  const [removing, setRemoving] = useState<TodoDTO | null>(null);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"open" | "completed" | "all">("open");
  const [category, setCategory] = useState<"all" | TodoDTO["category"]>("all");
  const [saving, setSaving] = useState(false);

  const refresh = useCallback(async (): Promise<void> => {
    setData(await todosApi.list());
  }, []);

  useEffect(() => {
    let active = true;
    todosApi.list()
      .then(result => { if (active) setData(result); })
      .catch(error => {
        if (active) setNotice({ text: (error as Error).message, error: true });
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const todos = data?.todos ?? [];
  const shown = useMemo(() => todos
    .filter(todo =>
      (status === "all" ||
        (status === "open" && !todo.completed) ||
        (status === "completed" && todo.completed)) &&
      (category === "all" || todo.category === category) &&
      `${todo.title} ${todo.notes} ${todo.category}`.toLowerCase().includes(search.trim().toLowerCase()),
    ), [todos, status, category, search]);

  const focus = todos.find(todo => todo.id === data?.summary.focusId) ?? null;

  async function applyChange(action: () => Promise<unknown>, message: string): Promise<void> {
    await action();
    await refresh();
    setNotice({ text: message });
  }

  async function saveTodo(draft: TodoDraft): Promise<void> {
    const original = editing && editing !== "new" ? editing : null;
    await applyChange(
      () => original ? todosApi.update(original.id, draft) : todosApi.create(draft),
      original ? "Todo updated." : "Todo added.",
    );
    setEditing(null);
  }

  async function completeTodo(todo: TodoDTO): Promise<void> {
    await applyChange(
      () => todosApi.setCompleted(todo.id, !todo.completed),
      todo.completed ? "Todo reopened." : "Nice work — todo completed.",
    );
  }

  async function deleteTodo(): Promise<void> {
    if (!removing) return;
    setSaving(true);
    try {
      await applyChange(() => todosApi.remove(removing.id), "Todo removed.");
      setRemoving(null);
    } catch (error) {
      setNotice({ text: (error as Error).message, error: true });
      setRemoving(null);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-symbol"><Check size={20} /></div>
          <span>tempo<span className="brand-dot">.</span></span>
        </div>
        <div className="nav-label">MY DAY</div>
        <nav className="navigation" aria-label="Todo views">
          <button className={status === "open" ? "active" : ""} onClick={() => setStatus("open")}><Inbox size={18} /> Today</button>
          <button className={status === "all" ? "active" : ""} onClick={() => setStatus("all")}><LayoutList size={18} /> All todos</button>
          <button className={status === "completed" ? "active" : ""} onClick={() => setStatus("completed")}><Check size={18} /> Completed</button>
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-note">
            <Sparkles size={18} />
            <strong>Find the next action.</strong>
            <span>Tempo keeps starred tasks and priority within reach.</span>
          </div>
          <div className="sidebar-user">
            <span className="avatar">T</span>
            <span><strong>My workspace</strong><small>Local todo manager</small></span>
          </div>
        </div>
      </aside>

      <main className="main">
        <div className="topbar">
          <span className="crumb">Workspace <span>/</span> <strong>My day</strong></span>
          <span className="top-status"><span className="status-dot" /> Saved locally</span>
        </div>

        <div className="heading-row">
          <div>
            <div className="eyebrow">A CALMER WAY FORWARD</div>
            <h1>Make room for<br /><em>what matters.</em></h1>
            <p>Capture quickly. Choose deliberately. Finish clearly.</p>
          </div>
          <button className="button primary new-button" onClick={() => setEditing("new")}><Plus size={18} /> New todo</button>
        </div>

        {notice && (
          <div className={`toast ${notice.error ? "toast-error" : ""}`} role="status">
            <span>{notice.error ? <CircleAlert size={18} /> : <Check size={18} />} {notice.text}</span>
            <button aria-label="Dismiss" onClick={() => setNotice(null)}><X size={15} /></button>
          </div>
        )}
        {loading && <div className="loading"><RefreshCw className="spinner" size={22} /> Loading todos…</div>}
        {!loading && !data && (
          <div className="load-error">
            <CircleAlert size={24} />
            <h2>Couldn't reach the server</h2>
            <p>Start Express with <code>npm run dev:api</code>, then refresh this page.</p>
            <button className="button secondary" onClick={() => window.location.reload()}>Retry</button>
          </div>
        )}

        {data && (
          <>
            <section className="stats-grid" aria-label="Todo overview">
              <div className="stat-card focus-card">
                <div className="card-orbit orbit-one" />
                <div className="card-orbit orbit-two" />
                <div className="stat-label light">Next action <Sparkles size={17} /></div>
                {focus ? (
                  <>
                    <strong className="focus-title">{focus.title}</strong>
                    <div className="hero-divider" />
                    <button onClick={() => completeTodo(focus)}><Check size={15} /> Complete next action</button>
                  </>
                ) : (
                  <>
                    <strong className="focus-title">A clear slate</strong>
                    <div className="hero-divider" />
                    <button onClick={() => setEditing("new")}><Plus size={15} /> Add a todo</button>
                  </>
                )}
              </div>
              <div className="stat-card light-card">
                <div className="stat-icon neutral"><Inbox size={20} /></div>
                <div className="stat-label">Open</div>
                <strong className="stat-figure">{data.summary.open}</strong>
                <small>Waiting for action</small>
              </div>
              <div className="stat-card light-card">
                <div className="stat-icon mint"><Check size={20} /></div>
                <div className="stat-label">Completed</div>
                <strong className="stat-figure">{data.summary.completed}</strong>
                <small>Finished this session</small>
              </div>
            </section>

            <section className="panel todos-panel">
              <div className="panel-heading">
                <div>
                  <h2>{status === "completed" ? "Completed todos" : status === "open" ? "Today" : "All todos"}</h2>
                  <p>Simple enough to use, thoughtful enough to trust.</p>
                </div>
                <button className="button subtle" onClick={() => exportCsv(shown)}>
                  <ArrowDownToLine size={16} /> Export
                </button>
              </div>
              <div className="table-controls">
                <div className="search-wrap">
                  <Search size={17} />
                  <input aria-label="Search todos" placeholder="Search todos…" value={search} onChange={event => setSearch(event.target.value)} />
                </div>
                <div className="category-select">
                  <select aria-label="Filter category" value={category} onChange={event => setCategory(event.target.value as "all" | TodoDTO["category"])}>
                    <option value="all">All categories</option>
                    {CATEGORIES.map(item => <option key={item} value={item}>{item}</option>)}
                  </select>
                </div>
                {(search !== "" || category !== "all") && (
                  <button
                    className="button subtle filter-reset"
                    onClick={() => {
                      setSearch("");
                      setCategory("all");
                    }}
                  >
                    <X size={15} /> Clear filters
                  </button>
                )}
              </div>

              {shown.length > 0 ? (
                <div className="todo-list" role="list" aria-label="Todo list">
                  {shown.map(todo => (
                    <article className={`todo-row ${todo.completed ? "completed" : ""}`} key={todo.id} role="listitem">
                      <button className={`todo-check ${todo.completed ? "checked" : ""}`} aria-label={todo.completed ? `Reopen ${todo.title}` : `Complete ${todo.title}`} onClick={() => completeTodo(todo)}>
                        {todo.completed && <Check size={15} />}
                      </button>
                      <div className="todo-copy">
                        <strong>{todo.title}</strong>
                        {todo.notes && <small>{todo.notes}</small>}
                        <div className="todo-meta">
                          <span className="category-chip" style={{ "--chip-color": categoryColors[todo.category] } as CSSProperties}>{todo.category}</span>
                          <span className={`priority-chip ${todo.priority}`}>{priorityLabels[todo.priority]} priority</span>
                          {todo.dueDate && <span>Due {readableDate(todo.dueDate)}</span>}
                        </div>
                      </div>
                      <div className="row-actions">
                        <button className={todo.starred ? "starred" : ""} title="Next action" aria-label={`Star ${todo.title}`} disabled={todo.completed} onClick={async () => {
                          await applyChange(() => todosApi.toggleStar(todo.id), todo.starred ? "Removed from next action." : "Marked as next action.");
                        }}><Star size={16} fill={todo.starred ? "currentColor" : "none"} /></button>
                        <button title="Edit" aria-label={`Edit ${todo.title}`} onClick={() => setEditing(todo)}><Pencil size={15} /></button>
                        <button title="Delete" aria-label={`Delete ${todo.title}`} onClick={() => setRemoving(todo)}><Trash2 size={15} /></button>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="empty-state">
                  <Sparkles size={28} />
                  <strong>{todos.length === 0 ? "Your next action starts here" : "Nothing in this view"}</strong>
                  <p>{todos.length === 0 ? "Add a todo and keep the rest of the day light." : "Try another search or category."}</p>
                  {todos.length === 0 && <button className="button secondary" onClick={() => setEditing("new")}><Plus size={16} /> Add todo</button>}
                </div>
              )}
              <div className="table-footer">
                <span>Showing {shown.length} of {todos.length} todos</span>
                <span>{data.summary.open} open</span>
              </div>
            </section>

            <footer className="footer">
              <span>tempo. <span>— made with TypeScript, React &amp; Express</span></span>
              <span>Small by design.</span>
            </footer>
          </>
        )}
      </main>

      {editing && (
        <TodoModal
          original={editing === "new" ? null : editing}
          close={() => setEditing(null)}
          save={saveTodo}
        />
      )}
      {removing && (
        <Overlay title="Delete todo" onClose={() => setRemoving(null)}>
          <div className="modal-head">
            <div>
              <span className="eyebrow">CONFIRMATION</span>
              <h2>Delete this todo?</h2>
              <p>“{removing.title}” will be permanently removed.</p>
            </div>
            <button className="icon-button" onClick={() => setRemoving(null)} aria-label="Close"><X size={19} /></button>
          </div>
          <div className="confirm-actions">
            <button className="button secondary" onClick={() => setRemoving(null)}>Keep todo</button>
            <button className="button danger" disabled={saving} onClick={deleteTodo}>
              <Trash2 size={16} /> {saving ? "Deleting…" : "Delete"}
            </button>
          </div>
        </Overlay>
      )}
    </div>
  );
}
