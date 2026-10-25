import { createContext, useContext } from "react";
import type { User } from "../types";

type UserInput = Omit<User, "id">;

export type UsersStore = {
  users: User[];
  createUser: (input: UserInput) => void;
  updateUser: (id: number, input: UserInput) => void;
};

export const UsersContext = createContext<UsersStore | null>(null);

export function useUsers(): UsersStore {
  const context = useContext(UsersContext);
  if (!context) {
    throw new Error("useUsers precisa estar dentro de UsersProvider.");
  }
  return context;
}
