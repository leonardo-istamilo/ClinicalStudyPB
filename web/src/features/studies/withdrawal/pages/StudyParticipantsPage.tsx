import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ApiHttpError } from "../../../../shared/api/apiErrors";
import { FeedbackMessage } from "../../../../shared/components/FeedbackMessage";
import { canAccessRole, routePermissions } from "../../../auth/access";
import { useAuth } from "../../../auth/context/AuthContext";
import { useApiErrorHandler } from "../../../auth/hooks/useApiErrorHandler";
import { useStudies } from "../../context/StudiesContext";
import type { Study } from "../../types";
import { useSchedulableParticipants } from "../../visits/scheduling/hooks/useSchedulableParticipants";
import type { SchedulableParticipant } from "../../visits/scheduling/types";
import { ParticipationBadge } from "../components/ParticipationBadge";
import { WithdrawalDialog } from "../components/WithdrawalDialog";
import { useWithdrawals } from "../context/WithdrawalContext";
import { formatWithdrawalDate } from "../types";

export function StudyParticipantsPage() {
  const { studyId = "" } = useParams();
  const { user, isDemo } = useAuth();
  const { studies, findStudyById } = useStudies();
  const { getWithdrawals, registerWithdrawal } = useWithdrawals();
  const { participants, loading, error, reload } = useSchedulableParticipants(studyId);
  const handleApiError = useApiErrorHandler();

  // COORDENADOR registra a retirada; PESQUISADOR apenas consulta.
  const canWrite = canAccessRole(user?.role, routePermissions.withdrawalWrite);
  const canReadHistory = canAccessRole(user?.role, routePermissions.historyRead);
  const knownStudy = studies.find((study) => study.id === studyId);
  const isKnown = Boolean(knownStudy);
  const [fetchedStudy, setFetchedStudy] = useState<Study | undefined>();
  const [target, setTarget] = useState<SchedulableParticipant | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  // Visitas que o servidor cancelou junto com a retirada recém-registrada (para a mensagem).
  const cancelledVisits = useRef(0);

  useEffect(() => {
    if (!studyId || isKnown) return;
    let active = true;
    findStudyById(studyId)
      .then((result) => {
        if (active) setFetchedStudy(result);
      })
      .catch((err: unknown) => {
        if (active) handleApiError(err);
      });
    return () => {
      active = false;
    };
  }, [studyId, isKnown, findStudyById, handleApiError]);

  const studyTitle = knownStudy?.title ?? fetchedStudy?.title ?? "Estudo";
  const withdrawals = getWithdrawals(studyId);
  // O que a API devolve vale após o F5; o registro local cobre o instante logo após registrar.
  const withdrawalOf = (participant: SchedulableParticipant) => {
    const withdrawnAt =
      withdrawals.find((item) => item.includedParticipantId === participant.id)?.withdrawnAt ??
      participant.withdrawnAt;
    return withdrawnAt ? { withdrawnAt } : undefined;
  };

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-8 lg:py-10">
      <Link to="/studies" className="text-sm font-medium text-teal-700 hover:underline">
        ← Voltar para estudos
      </Link>
      <p className="mt-6 text-xs font-bold uppercase tracking-[0.16em] text-teal-700">
        Pesquisa / Estudos
      </p>
      <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
        Participantes
      </h1>
      <p className="mt-2 break-words text-sm text-slate-500 sm:text-base">{studyTitle}</p>

      {notice && (
        <div className="mt-6">
          <FeedbackMessage tone="success" onDismiss={() => setNotice(null)}>
            {notice}
          </FeedbackMessage>
        </div>
      )}

      {!canWrite && (
        <p className="mt-6 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
          Você pode consultar os participantes. A retirada é registrada pelo coordenador.
        </p>
      )}

      {error && (
        <div className="mt-6">
          <FeedbackMessage tone="error">
            <span>{error}</span>{" "}
            <button type="button" onClick={reload} className="ml-2 font-semibold underline">
              Tentar novamente
            </button>
          </FeedbackMessage>
        </div>
      )}
      {loading && (
        <p role="status" className="mt-6 text-sm text-teal-700">
          Carregando participantes...
        </p>
      )}

      {!loading && !error && participants.length > 0 && (
        <div className="mt-8 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full min-w-[40rem] text-left text-sm">
            <thead className="border-b border-slate-100 text-xs font-semibold uppercase tracking-wide text-slate-400">
              <tr>
                <th scope="col" className="px-5 py-3">Participante</th>
                <th scope="col" className="px-5 py-3">Incluído em</th>
                <th scope="col" className="px-5 py-3">Situação</th>
                {(canWrite || canReadHistory) && (
                  <th scope="col" className="px-5 py-3">Ações</th>
                )}              
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {participants.map((participant) => {
                const withdrawal = withdrawalOf(participant);
                return (
                  <tr
                    key={participant.id}
                    className={
                      withdrawal
                        ? "border-l-4 border-l-slate-300 bg-slate-50 text-slate-500"
                        : "border-l-4 border-l-emerald-500"
                    }
                  >
                    <td className="px-5 py-4 font-medium">
                      {participant.name}
                      {participant.code && (
                        <span className="ml-2 text-xs font-normal text-slate-400">
                          {participant.code}
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-4">{formatWithdrawalDate(participant.includedAt)}</td>
                    <td className="px-5 py-4">
                      <ParticipationBadge withdrawn={Boolean(withdrawal)} />
                      {withdrawal && (
                        <span className="ml-2 text-xs text-slate-500">
                          em {formatWithdrawalDate(withdrawal.withdrawnAt)}
                        </span>
                      )}
                    </td>
                    {(canWrite || canReadHistory) && (
                      <td className="px-5 py-4">
                        <div className="flex flex-wrap items-center gap-2">
                          {canReadHistory && (
                            <Link
                              to={`/studies/${studyId}/participants/${participant.id}/history`}
                              aria-label={`Ver histórico de ${participant.name}`}
                              className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                            >
                              Ver histórico
                            </Link>
                          )}
                          {canWrite &&
                            (withdrawal ? (
                              <span className="text-xs text-slate-400">Retirada registrada</span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setTarget(participant)}
                                aria-label={`Registrar retirada de ${participant.name}`}
                                className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-200"
                              >
                                Registrar retirada
                              </button>
                            ))}
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      {!loading && !error && participants.length === 0 && (
        <div className="mt-8 rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center shadow-sm">
          <p className="font-semibold text-slate-700">Nenhum participante incluído neste estudo.</p>
          <p className="mt-2 text-sm text-slate-500">
            Inclua um candidato elegível, com aceite registrado, para ele aparecer aqui.
          </p>
          <Link
            to="/candidates"
            className="mt-5 inline-block rounded-xl border border-teal-700 px-5 py-3 text-sm font-semibold text-teal-700 hover:bg-teal-50"
          >
            Ir para candidatos
          </Link>
        </div>
      )}

      <p className="mt-6 text-xs leading-relaxed text-slate-500">
        {isDemo
          ? "Sessão demonstrativa: as retiradas ficam somente em memória e somem ao atualizar a página."
          : "As retiradas são gravadas na API e permanecem após atualizar a página. As visitas já realizadas continuam no histórico do participante."}
      </p>

      {target && (
        <WithdrawalDialog
          participant={target}
          studyTitle={studyTitle}
          demo={isDemo}
          onConfirm={async () => {
            try {
              const record = await registerWithdrawal(studyId, target.id);
              cancelledVisits.current = record.cancelledVisits ?? 0;
            } catch (err) {
              // 409: outro usuário já retirou o participante, então a lista está desatualizada.
              // Em outras falhas (ex.: rede) a lista segue como está.
              if (err instanceof ApiHttpError && err.status === 409) reload();
              throw err;
            }
          }}
          onSuccess={() => {
            const cancelled = cancelledVisits.current;
            setNotice(
              `Retirada de ${target.name} registrada com sucesso.` +
                (cancelled > 0
                  ? ` ${cancelled} ${cancelled === 1 ? "visita agendada foi cancelada" : "visitas agendadas foram canceladas"}.`
                  : ""),
            );
            setTarget(null);
          }}
          onClose={() => setTarget(null)}
        />
      )}
    </main>
  );
}
