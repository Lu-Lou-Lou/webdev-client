import axios from "axios";

export const HTTP_SERVER = (process.env.NEXT_PUBLIC_HTTP_SERVER || "http://localhost:4000").replace(/\/$/, "");
export const STATUS_API = `${HTTP_SERVER}/lab6/status`;
const TODOS_API = `${HTTP_SERVER}/lab6/todos`;

export type Todo = { _id: string; title: string; completed: boolean };
type TodoFields = Omit<Todo, "_id">;

export async function readConnection() {
  return (await axios.get<{ mongo: boolean; note: string }>(STATUS_API)).data;
}

export async function findTodos(completed?: boolean) {
  return (await axios.get<Todo[]>(TODOS_API, { params: { completed } })).data;
}

export async function findTodoById(id: string) {
  return (await axios.get<Todo>(`${TODOS_API}/${encodeURIComponent(id)}`)).data;
}

export async function createTodo(title: string) {
  return (await axios.post<Todo>(TODOS_API, { title })).data;
}

export async function updateTodo(id: string, changes: Partial<TodoFields>) {
  return (await axios.put<Todo>(`${TODOS_API}/${encodeURIComponent(id)}`, changes)).data;
}

export async function deleteTodo(id: string) {
  await axios.delete(`${TODOS_API}/${encodeURIComponent(id)}`);
}
