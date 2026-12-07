import axios from "axios";
import type { User } from "./AccountContext";

export const axiosWithCredentials = axios.create({ withCredentials: true });

const HTTP_SERVER = (process.env.NEXT_PUBLIC_HTTP_SERVER || "http://localhost:4000").replace(/\/$/, "");
const USERS_API = `${HTTP_SERVER}/api/users`;
type Credentials = { username: string; password: string };
type PublicUser = Omit<User, "password">;

export const signin = async (credentials: Credentials): Promise<PublicUser> => {
  const response = await axiosWithCredentials.post<PublicUser>(`${USERS_API}/signin`, credentials);
  return response.data;
};

export const signup = async (credentials: Credentials): Promise<PublicUser> => {
  const response = await axiosWithCredentials.post<PublicUser>(`${USERS_API}/signup`, credentials);
  return response.data;
};

export const profile = async (): Promise<PublicUser | null> => {
  const response = await axiosWithCredentials.get<PublicUser | null>(`${USERS_API}/profile`);
  return response.data;
};

export const updateUser = async (user: Pick<User, "_id"> & Partial<User>): Promise<PublicUser> => {
  const { _id, password, ...fields } = user;
  const response = await axiosWithCredentials.put<PublicUser>(`${USERS_API}/${encodeURIComponent(_id)}`, {
    ...fields, password: password || undefined,
  });
  return response.data;
};

export const signout = async (): Promise<void> => {
  await axiosWithCredentials.post(`${USERS_API}/signout`);
};

export function getAccountError(error: unknown, fallback: string): string {
  const message = axios.isAxiosError<{ message?: unknown }>(error)
    ? error.response?.data?.message
    : undefined;
  return typeof message === "string" ? message : fallback;
}

export async function findAllUsers(params?: { role?: string; name?: string }, signal?: AbortSignal) {
  return (await axiosWithCredentials.get<PublicUser[]>(USERS_API, { params, signal })).data;
}

export const findUsersByRole = (role: string) => findAllUsers({ role });
export const findUsersByPartialName = (name: string) => findAllUsers({ name });

export async function findUserById(id: string, signal?: AbortSignal) {
  return (await axiosWithCredentials.get<PublicUser>(`${USERS_API}/${encodeURIComponent(id)}`, { signal })).data;
}

export async function createUser(user: Partial<User> & Credentials) {
  return (await axiosWithCredentials.post<PublicUser>(USERS_API, user)).data;
}

export async function deleteUser(id: string) {
  await axiosWithCredentials.delete(`${USERS_API}/${encodeURIComponent(id)}`);
}
