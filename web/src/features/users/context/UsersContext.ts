import { createContext, useContext } from "react";
import type { User } from "../types";
import type { CreateUserInput, UpdateUserInput } from "../services/usersApi";

export type UsersStore = {
  users: User[];
  loading: boolean;
  error: string | null;
  page: number;
  totalElements: number;
  totalPages: number;
  setPage: (page: number) => void;
  refreshUsers: () => Promise<void>;
  findUserById: (id: string) => Promise<User | undefined>;
  createUser: (input: CreateUserInput) => Promise<void>;
  updateUser: (id: string, input: UpdateUserInput) => Promise<void>;
};
export const UsersContext = createContext<UsersStore | null>(null);
export function useUsers(): UsersStore {
  const context = useContext(UsersContext);
  if (!context) throw new Error("useUsers precisa estar dentro de UsersProvider.");
  return context;
}
