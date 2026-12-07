"use client";

import { useState } from "react";
import { createTodo, deleteTodo, findTodoById, findTodos, updateTodo, type Todo } from "./client";
import { getAccountError } from "../../(kambaz)/account/client";

const button = "rounded bg-blue-600 px-3 py-1 text-white disabled:opacity-50";

export default function Todos() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [completed, setCompleted] = useState<boolean>();
  const [title, setTitle] = useState("");
  const [editing, setEditing] = useState<Todo>();
  const [loaded, setLoaded] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function show(filter?: boolean) {
    const results = await findTodos(filter);
    setTodos(results);
    setCompleted(filter);
    setLoaded(true);
  }

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setError("");
    try {
      await action();
    } catch (failure) {
      setError(getAccountError(failure, "Could not complete the todo request."));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section id="wd-lab6-todos" className="space-y-2">
      <h3 className="text-xl font-semibold">Lab 6 todos (Mongoose CRUD)</h3>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={button} disabled={busy} onClick={() => void run(() => show())}>Find all</button>
        <button type="button" className={button} disabled={busy} onClick={() => void run(() => show(true))}>Find completed</button>
        <button type="button" className={button} disabled={busy} onClick={() => void run(() => show(false))}>Find incomplete</button>
      </div>
      <form className="flex flex-wrap gap-2" onSubmit={(event) => {
        event.preventDefault();
        void run(async () => {
          await createTodo(title);
          setTitle("");
          await show();
        });
      }}>
        <input aria-label="Todo title" className="rounded border px-2 py-1" value={title}
          onChange={(event) => setTitle(event.target.value)} required />
        <button className={button} disabled={busy || !title.trim()}>Create</button>
      </form>
      {editing && <form className="flex flex-wrap gap-2" onSubmit={(event) => {
        event.preventDefault();
        void run(async () => {
          await updateTodo(editing._id, { title: editing.title });
          setEditing(undefined);
          await show(completed);
        });
      }}>
        <input aria-label="Edit todo title" className="rounded border px-2 py-1" value={editing.title}
          onChange={(event) => setEditing({ ...editing, title: event.target.value })} required />
        <button className={button} disabled={busy || !editing.title.trim()}>Save</button>
        <button type="button" className="underline" disabled={busy} onClick={() => setEditing(undefined)}>Cancel</button>
      </form>}
      {error && <p role="alert">{error}</p>}
      {loaded && !todos.length && <p>No matching todos.</p>}
      <ul className="divide-y">
        {todos.map((todo) => <li key={todo._id} className="flex flex-wrap items-center gap-3 py-2">
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={todo.completed} disabled={busy} onChange={(event) => {
              const checked = event.target.checked;
              void run(async () => {
                await updateTodo(todo._id, { completed: checked });
                await show(completed);
              });
            }} />
            {todo.title}
          </label>
          <button type="button" className="underline" disabled={busy}
            onClick={() => void run(async () => setEditing(await findTodoById(todo._id)))}>Edit</button>
          <button type="button" className="text-red-700 underline" disabled={busy} onClick={() => void run(async () => {
            await deleteTodo(todo._id);
            if (editing?._id === todo._id) setEditing(undefined);
            await show(completed);
          })}>Delete</button>
        </li>)}
      </ul>
    </section>
  );
}
