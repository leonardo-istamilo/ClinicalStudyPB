import { useCallback, useEffect, useState, type ReactNode } from "react";
import { useAuth } from "../../auth/context/AuthContext";
import { useApiErrorHandler } from "../../auth/hooks/useApiErrorHandler";
import { mockUsers } from "../data/mockUsers";
import { getUser, listUsers, postUser, putUser, type CreateUserInput, type UpdateUserInput } from "../services/usersApi";
import type { User } from "../types";
import { UsersContext } from "./UsersContext";

const PAGE_SIZE = 10;
export function UsersProvider({ children }: { children: ReactNode }) {
  const { token, isDemo, isAuthenticated, user } = useAuth();
  const handleError = useApiErrorHandler();
  const [realUsers, setRealUsers] = useState<User[]>([]);
  const [demoRecords, setDemoRecords] = useState<User[]>(() => mockUsers.map((user) => ({ ...user })));
  const users = isDemo ? demoRecords : realUsers;
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const fetchPage = useCallback(async (requestedPage: number, signal?: AbortSignal) => {
    if (isDemo) return;
    // UsersProvider também existe nas páginas de estudos: não consultar usuários
    // com token de COORDENADOR/PESQUISADOR (evita 403 e redirect indevido).
    if (!isAuthenticated || !token || user?.role !== "ADMIN") return;
    const data = await listUsers(token, requestedPage, PAGE_SIZE, signal);
    if (signal?.aborted) return;
    setRealUsers(data.content);
    setTotalElements(data.totalElements);
    setTotalPages(data.totalPages);
  }, [isDemo, isAuthenticated, token, user?.role]);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        await fetchPage(page, controller.signal);
      } catch (err) {
        if (!controller.signal.aborted) setError(handleError(err));
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    void load();
    return () => controller.abort();
  }, [page, fetchPage, handleError]);

  const refreshUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      await fetchPage(page);
    } catch (err) {
      setError(handleError(err));
    } finally {
      setLoading(false);
    }
  }, [fetchPage, page, handleError]);

  const findUserById = useCallback(async (id: string): Promise<User | undefined> => {
    const found = users.find((user) => user.id === id);
    if (found || isDemo) return found;
    if (!token) throw new Error("Sessão ausente.");
    return getUser(token, id);
  }, [users, isDemo, token]);

  const createUser = useCallback(async (input: CreateUserInput) => {
    if (isDemo) {
      setDemoRecords((current) => [...current, { id: `demo-${Date.now()}`, name: input.name, email: input.email, role: input.role, active: true }]);
      return;
    }
    if (!token) throw new Error("Sessão ausente.");
    await postUser(token, input);
    setPage(0);
    // Consulta novamente após a gravação. A API ordena por nome por padrão.
    const data = await listUsers(token, 0, PAGE_SIZE);
    setRealUsers(data.content);
    setTotalElements(data.totalElements);
    setTotalPages(data.totalPages);
  }, [isDemo, token]);

  const updateUser = useCallback(async (id: string, input: UpdateUserInput) => {
    if (isDemo) {
      setDemoRecords((current) => current.map((user) => user.id === id ? { ...user, name: input.name, role: input.role, active: input.active } : user));
      return;
    }
    if (!token) throw new Error("Sessão ausente.");
    const updated = await putUser(token, id, input);
    setRealUsers((current) => current.map((user) => user.id === id ? updated : user));
  }, [isDemo, token]);

  return <UsersContext.Provider value={{
    users, loading, error, page, totalElements: isDemo ? users.length : totalElements,
    totalPages: isDemo ? 1 : totalPages, setPage, refreshUsers,
    findUserById, createUser, updateUser,
  }}>{children}</UsersContext.Provider>;
}
