import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { apiRequest } from "../../../shared/api/apiClient";
import { FeedbackMessage } from "../../../shared/components/FeedbackMessage";
import { useAuth } from "../../auth/context/AuthContext";
import { useApiErrorHandler } from "../../auth/hooks/useApiErrorHandler";
import { useStudies } from "../context/StudiesContext";

type TeamMember = { userId: string; name: string; email: string; role: string };

export function StudyTeamPage() {
  const { studyId = "" } = useParams();
  const { token } = useAuth();
  return <StudyTeamEditor key={`${studyId}|${token ?? "demo"}`} />;
}

function StudyTeamEditor() {
  const { studyId = "" } = useParams();
  const { token, isDemo, user } = useAuth();
  const { findStudyById } = useStudies();
  const handleError = useApiErrorHandler();
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [email, setEmail] = useState("");
  const [ownerId, setOwnerId] = useState("");
  const [title, setTitle] = useState("Estudo");
  const [loading, setLoading] = useState(true);
  const [loaded, setLoaded] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const path = `/api/studies/${encodeURIComponent(studyId)}/team`;

  useEffect(() => {
    if (!token || isDemo) return;
    const controller = new AbortController();
    Promise.all([findStudyById(studyId), apiRequest<TeamMember[]>(path, { token, signal: controller.signal })])
      .then(([study, team]) => {
        if (controller.signal.aborted) return;
        setOwnerId(study?.responsible.id ?? "");
        setTitle(study?.title ?? "Estudo");
        setMembers(team);
        setLoaded(true);
      })
      .catch((cause: unknown) => { if (!controller.signal.aborted) setError(handleError(cause)); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [token, isDemo, studyId, path, findStudyById, handleError]);

  async function update(action: "grant" | "revoke", memberId?: string) {
    if (!token) return;
    setPending(true);
    setError(null);
    setNotice(null);
    try {
      if (action === "grant") {
        await apiRequest(path, { method: "PUT", token, body: { email: email.trim() } });
        setEmail("");
      } else {
        await apiRequest(`${path}/${encodeURIComponent(memberId ?? "")}`, { method: "DELETE", token });
      }
      setMembers(await apiRequest<TeamMember[]>(path, { token }));
      setNotice(action === "grant" ? "Profissional vinculado ao estudo." : "Vínculo removido. O profissional perdeu o acesso a este estudo.");
    } catch (cause) {
      setError(handleError(cause));
    } finally {
      setPending(false);
    }
  }

  return <main className="mx-auto max-w-4xl px-4 py-8 sm:px-8">
    <Link to="/studies" className="text-teal-700 hover:underline">← Voltar para estudos</Link>
    <h1 className="mt-4 text-3xl font-bold text-slate-900">Equipe do estudo</h1>
    <p className="mt-2 text-slate-500">{title}</p>
    <p className="mt-4 text-sm text-slate-600">Vincule pesquisadores e coordenadores cadastrados para permitir o acesso a este estudo. Somente o responsável e o administrador podem gerenciar a equipe.</p>
    {isDemo ? <p role="status" className="mt-6">O gerenciamento da equipe está disponível em uma sessão autenticada na API.</p> : <>
      {error && <div className="mt-4"><FeedbackMessage tone="error">{error}</FeedbackMessage></div>}
      {notice && <div className="mt-4"><FeedbackMessage tone="success">{notice}</FeedbackMessage></div>}
      {loading ? <p role="status" className="mt-6">Carregando equipe...</p> : loaded && <>
        <form className="mt-6 flex flex-wrap items-end gap-3" onSubmit={(event) => { event.preventDefault(); void update("grant"); }}>
          <label className="flex flex-col gap-2 text-sm font-semibold" htmlFor="team-email">E-mail do profissional
            <input id="team-email" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} disabled={pending}
              className="rounded-lg border border-slate-300 px-3 py-2" />
          </label>
          <button type="submit" disabled={pending} className="rounded-lg bg-teal-700 px-4 py-2 text-white disabled:opacity-50">Vincular profissional</button>
        </form>
        <ul aria-label="Profissionais vinculados" className="mt-6 space-y-3">
          {members.map((member) => <li key={member.userId} className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 p-4">
            <div><strong>{member.name}</strong><p>{member.email}</p><p className="text-sm text-slate-500">{member.userId === ownerId ? "Responsável pelo estudo" : member.role}</p></div>
            {member.userId !== ownerId && <button type="button" disabled={pending} aria-label={`Remover vínculo de ${member.email}`}
              onClick={() => void update("revoke", member.userId)} className="rounded-lg border border-red-200 px-3 py-2 text-red-700">Remover vínculo</button>}
          </li>)}
        </ul>
      </>}
      {!loading && user?.role !== "ADMIN" && ownerId && user?.id !== ownerId && <p role="alert">Somente o responsável pode gerenciar esta equipe.</p>}
    </>}
  </main>;
}
