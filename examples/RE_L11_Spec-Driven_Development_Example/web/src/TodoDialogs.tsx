import { useState, type FormEvent, type ReactNode } from "react";
import { CircleAlert, X } from "lucide-react";
import { CATEGORIES, PRIORITIES, type TodoDTO, type TodoDraft } from "../../src/contracts";

export function Overlay({ title, onClose, children }: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <div
      className="overlay"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onMouseDown={event => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="modal" onMouseDown={event => event.stopPropagation()}>{children}</div>
    </div>
  );
}

export function TodoModal({ original, close, save }: {
  original: TodoDTO | null;
  close: () => void;
  save: (draft: TodoDraft) => Promise<void>;
}) {
  const [title, setTitle] = useState(original?.title ?? "");
  const [notes, setNotes] = useState(original?.notes ?? "");
  const [category, setCategory] = useState<TodoDTO["category"]>(original?.category ?? "Work");
  const [priority, setPriority] = useState<TodoDTO["priority"]>(original?.priority ?? "medium");
  const [dueDate, setDueDate] = useState(original?.dueDate ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent): Promise<void> {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      await save({ title, notes, category, priority, dueDate });
    } catch (caught) {
      setError((caught as Error).message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Overlay title={original ? "Edit todo" : "New todo"} onClose={close}>
      <div className="modal-head">
        <div>
          <span className="eyebrow">{original ? "REFINE THE NEXT STEP" : "CAPTURE THE NEXT STEP"}</span>
          <h2>{original ? "Edit todo" : "New todo"}</h2>
          <p>Keep it concrete, calm, and easy to begin.</p>
        </div>
        <button className="icon-button" onClick={close} aria-label="Close"><X size={19} /></button>
      </div>
      <form className="todo-form" onSubmit={submit}>
        <div className="field">
          <label htmlFor="todo-title">Task</label>
          <input id="todo-title" value={title} maxLength={100} onChange={event => setTitle(event.target.value)} placeholder="What needs your attention?" autoFocus />
        </div>
        <div className="field">
          <label htmlFor="todo-notes">Notes <span>optional</span></label>
          <textarea id="todo-notes" value={notes} maxLength={500} onChange={event => setNotes(event.target.value)} placeholder="A useful detail, first step, or reminder…" />
        </div>
        <div className="form-grid">
          <div className="field">
            <label htmlFor="todo-category">Category</label>
            <select id="todo-category" value={category} onChange={event => setCategory(event.target.value as TodoDTO["category"])}>
              {CATEGORIES.map(item => <option key={item} value={item}>{item}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="todo-due">Due date</label>
            <input id="todo-due" type="date" value={dueDate} onChange={event => setDueDate(event.target.value)} />
          </div>
        </div>
        <div className="field">
          <span className="form-field-label">Priority</span>
          <div className="segmented" role="group" aria-label="Priority">
            {PRIORITIES.map(item => (
              <button type="button" key={item} className={priority === item ? "selected" : ""} onClick={() => setPriority(item)}>
                {item[0].toUpperCase() + item.slice(1)}
              </button>
            ))}
          </div>
        </div>
        {error && <div className="inline-error"><CircleAlert size={16} /> {error}</div>}
        <div className="form-actions">
          <button type="button" className="button secondary" onClick={close}>Cancel</button>
          <button type="submit" className="button primary" disabled={saving}>
            {saving ? "Saving…" : original ? "Save changes" : "Add todo"}
          </button>
        </div>
      </form>
    </Overlay>
  );
}
