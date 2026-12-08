import { useSearchParams } from "react-router-dom";
import { FeedbackMessage } from "../../../shared/components/FeedbackMessage";
import { useAuth } from "../../auth/context/AuthContext";
import { useReportStudies } from "../../reports/hooks/useReportStudies";
import { formatGeneratedAt } from "../../reports/reportUtils";
import { StudySelect } from "../../studies/visits/scheduling/components/StudySelect";
import { statusLabels } from "../../studies/visits/scheduling/types";
import type { ScheduledVisitStatus } from "../../studies/visits/scheduling/types";
import { DistributionPanel } from "../components/DistributionPanel";
import type { DistributionRow } from "../components/DistributionPanel";
import { IndicatorCard } from "../components/IndicatorCard";
import { OccupancyPanel } from "../components/OccupancyPanel";
import { formatRate, humanizeStatus, isEmptyIndicators } from "../dashboardUtils";
import { useStudyIndicators } from "../hooks/useStudyIndicators";
import type { StudyIndicators } from "../types";

const visitColors: Record<ScheduledVisitStatus, string> = {
  AGENDADA: "bg-sky-500",
  REALIZADA: "bg-emerald-500",
  AUSENTE: "bg-amber-500",
  CANCELADA: "bg-slate-400",
};

function visitRows(indicators: StudyIndicators): DistributionRow[] {
  return (Object.keys(statusLabels) as ScheduledVisitStatus[]).map((status) => ({
    key: status,
    label: statusLabels[status],
    value: indicators.visits.byStatus[status] ?? 0,
    colorClass: visitColors[status],
  }));
}

function candidateRows(indicators: StudyIndicators): DistributionRow[] {
  return Object.entries(indicators.candidates.byStatus).map(([status, value]) => ({
    key: status,
    label: humanizeStatus(status),
    value,
    colorClass: "bg-teal-600",
  }));
}

// RF21: painel de acompanhamento dos indicadores de recrutamento, inclusão e visitas por estudo.
export function DashboardPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { isDemo } = useAuth();
  const {
    studies,
    loading: loadingStudies,
    error: studiesError,
    reload: reloadStudies,
  } = useReportStudies();

  const requestedId = searchParams.get("studyId") ?? "";
  const study = studies.find((item) => item.id === requestedId);
  // Os indicadores só são pedidos para um estudo da lista de autorizados.
  const { indicators, loading, error, reload } = useStudyIndicators(study ? study.id : "");

  const studiesReady = !loadingStudies && !studiesError;
  const options = [{ id: "", title: "Selecione um estudo" }, ...studies];

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-8 lg:py-10">
      <p className="text-xs font-bold uppercase tracking-[0.16em] text-teal-700">Painel</p>
      <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
        Acompanhamento dos estudos
      </h1>
      <p className="mt-2 text-sm text-slate-500 sm:text-base">
        Escolha um estudo para ver os indicadores de candidatos, participantes incluídos e visitas.
      </p>

      <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
        <div className="w-full max-w-xl">
          <StudySelect
            studies={options}
            value={study ? study.id : ""}
            onChange={(id) => setSearchParams(id ? { studyId: id } : {}, { replace: true })}
            hint="Somente os estudos aos quais você tem acesso aparecem na lista."
          />
        </div>
        <button
          type="button"
          onClick={reload}
          disabled={!study || loading}
          className="rounded-xl border border-teal-700 px-5 py-3 text-sm font-semibold text-teal-700 hover:bg-teal-50 focus:outline-none focus:ring-2 focus:ring-teal-300 disabled:opacity-60"
        >
          Atualizar dados
        </button>
      </div>

      {studiesError && (
        <div className="mt-6">
          <FeedbackMessage tone="error">
            <span>{studiesError}</span>{" "}
            <button type="button" onClick={reloadStudies} className="ml-2 font-semibold underline">
              Tentar novamente
            </button>
          </FeedbackMessage>
        </div>
      )}
      {loadingStudies && !studiesError && (
        <p role="status" className="mt-6 text-sm text-teal-700">
          Carregando estudos...
        </p>
      )}

      {studiesReady && !requestedId && studies.length === 0 && (
        <div className="mt-8 rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center shadow-sm">
          <p className="font-semibold text-slate-700">Nenhum estudo disponível.</p>
          <p className="mt-2 text-sm text-slate-500">
            Você ainda não tem acesso a estudos para acompanhar.
          </p>
        </div>
      )}

      {studiesReady && !requestedId && studies.length > 0 && (
        <div className="mt-8 rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center shadow-sm">
          <p className="font-semibold text-slate-700">Nenhum estudo selecionado.</p>
          <p className="mt-2 text-sm text-slate-500">
            Escolha um estudo na lista acima para ver o painel.
          </p>
        </div>
      )}

      {studiesReady && requestedId && !study && (
        <div className="mt-8 rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center shadow-sm">
          <p className="font-semibold text-slate-700">Estudo não encontrado ou sem acesso.</p>
          <p className="mt-2 text-sm text-slate-500">
            Escolha outro estudo na lista para ver o painel.
          </p>
        </div>
      )}

      {study && error && (
        <div className="mt-6">
          <FeedbackMessage tone="error">
            <span>{error}</span>{" "}
            <button type="button" onClick={reload} className="ml-2 font-semibold underline">
              Tentar novamente
            </button>
          </FeedbackMessage>
        </div>
      )}
      {study && loading && !error && (
        <p role="status" className="mt-6 text-sm text-teal-700">
          Carregando indicadores...
        </p>
      )}

      {study && indicators && !loading && !error && (
        <div className="mt-8 space-y-6">
          <p className="text-sm text-slate-500">
            <strong className="text-slate-700">{study.title}</strong> · atualizado em{" "}
            {formatGeneratedAt(indicators.generatedAt)}
          </p>

          {isEmptyIndicators(indicators) ? (
            <div className="rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center shadow-sm">
              <p className="font-semibold text-slate-700">
                Este estudo ainda não tem candidatos, participantes incluídos nem visitas.
              </p>
              <p className="mt-2 text-sm text-slate-500">
                Os indicadores aparecem à medida que o recrutamento e o acompanhamento avançam.
              </p>
            </div>
          ) : (
            <>
              <section aria-label="Indicadores principais" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <IndicatorCard
                  label="Candidatos cadastrados"
                  value={indicators.candidates.total}
                  tone="teal"
                />
                <IndicatorCard
                  label="Participantes incluídos"
                  value={indicators.participants.totalIncluded}
                  hint={`${indicators.participants.active} ativos · ${indicators.participants.withdrawn} retirados`}
                  tone="sky"
                />
                <IndicatorCard
                  label="Visitas realizadas"
                  value={indicators.visits.completed}
                  hint={`Comparecimento: ${formatRate(indicators.visits.attendanceRate)}`}
                  tone="emerald"
                />
                <IndicatorCard
                  label="Visitas pendentes"
                  value={indicators.visits.scheduled}
                  hint="Agendadas, ainda sem situação registrada"
                  tone="amber"
                />
              </section>

              <OccupancyPanel participants={indicators.participants} />

              <div className="grid gap-6 lg:grid-cols-2">
                <DistributionPanel
                  id="dashboard-candidates"
                  title="Candidatos por situação"
                  description="Situação de cadastro dos candidatos do estudo."
                  rows={candidateRows(indicators)}
                  total={indicators.candidates.total}
                  emptyText="Nenhum candidato cadastrado neste estudo."
                />
                <DistributionPanel
                  id="dashboard-visits"
                  title="Visitas por situação"
                  description="Situação das visitas agendadas do estudo."
                  rows={visitRows(indicators)}
                  total={indicators.visits.total}
                  emptyText="Nenhuma visita agendada neste estudo."
                />
              </div>
            </>
          )}

          {isDemo && (
            <p className="text-xs leading-relaxed text-slate-500">
              Sessão demonstrativa: os números do painel são fictícios e não vêm de nenhum estudo.
            </p>
          )}
        </div>
      )}

      {!isDemo && study && indicators && !loading && !error && (
        <p className="mt-6 text-xs leading-relaxed text-slate-500">
          Nesta versão da interface os números do painel são fictícios e não vêm de nenhum estudo. A
          consulta aos dados do sistema será integrada na task #4193.
        </p>
      )}
    </main>
  );
}