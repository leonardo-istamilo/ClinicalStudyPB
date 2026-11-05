import { useEffect, useState } from "react";
import { useAuth } from "../../auth/context/AuthContext";
import { mockStudies } from "../../studies/data/mockStudies";
import { listStudies } from "../../studies/services/StudiesApi";
import type { Study } from "../../studies/types";

// Consulta somente os endpoints JÁ existentes de estudos. Não depende da API de candidatos.
// Em DEV demo, usa estudos demonstrativos. Com JWT, carrega as páginas da API.
export function useCandidateStudyOptions() {
  const { isDemo, token } = useAuth();
  const [studies, setStudies] = useState<Study[]>(isDemo ? mockStudies : []);
  const [loading, setLoading] = useState(!isDemo);
  const [error, setError] = useState<string | null>(null);
  const [truncated, setTruncated] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    if (isDemo) return;
    if (!token) return;

    async function load() {
      setLoading(true);
      setError(null);
      setTruncated(false);
      try {
        const all: Study[] = [];
        const perPage = 50;
        const maxPages = 20;
        let page = 0;
        let totalPages = 1;
        while (page < totalPages && page < maxPages) {
          const data = await listStudies(token!, page, perPage, controller.signal);
          all.push(...data.content);
          totalPages = data.totalPages;
          page += 1;
        }
        if (controller.signal.aborted) return;
        setStudies(all);
        setTruncated(totalPages > maxPages);
      } catch {
        if (!controller.signal.aborted) {
          setError("Não foi possível carregar estudos. Confira a API e tente novamente.");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    void load();
    return () => controller.abort();
  }, [isDemo, token, reloadKey]);

  const reload = () => setReloadKey((current) => current + 1);
  return isDemo
    ? { studies: mockStudies, loading: false, error: null, truncated: false, reload }
    : { studies, loading, error, truncated, reload };
}
