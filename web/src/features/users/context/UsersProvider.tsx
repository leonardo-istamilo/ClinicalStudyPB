import { useState, type ReactNode } from "react";
import { mockUsers } from "../data/mockUsers";
import type { User } from "../types";
import { UsersContext } from "./UsersContext";

type UserInput = Omit<User, "id">;

export function UsersProvider({ children }: { children: ReactNode }) {
  // Cópias em memória: nada é salvo no navegador ou enviado a uma API.
  const [users, setUsers] = useState<User[]>(() =>
    mockUsers.map((user) => ({ ...user })),
  );

  function createUser(input: UserInput) {
    setUsers((current) => {
      const nextId = Math.max(0, ...current.map((user) => user.id)) + 1;
      return [...current, { id: nextId, ...input }];
    });
  }

  function updateUser(id: number, input: UserInput) {
    setUsers((current) =>
      current.map((user) => (user.id === id ? { ...user, ...input } : user)),
    );
  }

  return (
    <UsersContext.Provider value={{ users, createUser, updateUser }}>
      {children}
    </UsersContext.Provider>
  );
}
