import { useSearchParams } from "react-router-dom";
import { FeedbackMessage } from "../../../shared/components/FeedbackMessage";
import { useAuth } from "../../auth/context/AuthContext";
import { StudySelect } from "../../studies/visits/scheduling/components/StudySelect";
import { MetricsTable } from "../components/MetricsTable";
import type { MetricRow } from "../components/MetricsTable";
import { ReportHeader } from "../components/ReportHeader";
import { ReportSection } from "../components/ReportSection";
import { VisitsByProtocolTable } from "../components/VisitsByProtocolTable";
import { useReportStudies } from "../hooks/useReportStudies";
import { useStudyReport } from "../hooks/useStudyReport";
import { formatPercent, isEmptyReport } from "../reportUtils";
import type { StudyRecruitmentReport } from "../types";

function recruitmentRows(report: StudyRecruitmentReport): MetricRow[] {
  const r = report.recruitment;
  return [
    { label: "Candidatos cadastrados", value: r.candidates },
    { label: "Elegíveis", value: r.eligible, percent: formatPercent(r.eligible, r.candidates), note: "Última avaliação de elegibilidade" },
    { label: "Inelegíveis", value: r.ineligible, percent: formatPercent(r.ineligible, r.candidates) },
    { label: "Elegibilidade pendente", value: r.pendingEligibility, percent: formatPercent(r.pendingEligibility, r.candidates) },
    { label: "Com consentimento aceito", value: r.consented, percent: formatPercent(r.consented, r.candidates) },
    { label: "Incluídos no estudo", value: r.included, percent: formatPercent(r.included, r.candidates) },
  ];
}

function followUpRows(report: StudyRecruitmentReport): MetricRow[] {
  const f = report.followUp;
  return [
    { label: "Visitas previstas no protocolo", value: f.plannedVisits },
    { label: "Visitas agendadas", value: f.scheduledVisits },
    { label: "Realizadas", value: f.completedVisits, percent: formatPercent(f.completedVisits, f.scheduledVisits) },
    { label: "Ausentes", value: f.absentVisits, percent: formatPercent(f.absentVisits, f.scheduledVisits) },
    { label: "Canceladas", value: f.cancelledVisits, percent: formatPercent(f.cancelledVisits, f.scheduledVisits) },
    { label: "Pendentes (ainda agendadas)", value: f.pendingVisits, percent: formatPercent(f.pendingVisits, f.scheduledVisits) },
  ];
}

function participationRows(report: StudyRecruitmentReport): MetricRow[] {
  const r = report.recruitment;
  return [
    { label: "Participantes incluídos", value: r.included },
    { label: "Participantes ativos", value: r.activeParticipants, percent: formatPercent(r.activeParticipants, r.included) },
    { label: "Retiradas registradas", value: r.withdrawn, percent: formatPercent(r.withdrawn, r.included) },
  ];
}

// RF22: relatório de recrutamento e acompanhamento por estudo, com versão para impressão.
export function ReportsPage() {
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
  // O relatório só é pedido para um estudo da lista de autorizados.
  const { report, loading, error, reload } = useStudyReport(study ? study.id : "");

  const studiesReady = !loadingStudies && !studiesError;
  const options = [{ id: "", title: "Selecione um estudo" }, ...studies];

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-8 lg:py-10 print:max-w-none print:p-0">
      <div className="print:hidden">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-teal-700">Relatórios</p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Recrutamento e acompanhamento
        </h1>
        <p className="mt-2 text-sm text-slate-500 sm:text-base">
          Escolha um estudo para consultar o relatório consolidado de candidatos, participantes,
          visitas e retiradas.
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
            onClick={() => window.print()}
            disabled={!report || loading || Boolean(error)}
            className="rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white hover:bg-teal-800 focus:outline-none focus:ring-2 focus:ring-teal-300 disabled:opacity-60"
          >
            Imprimir / salvar como PDF
          </button>
        </div>
      </div>

      {studiesError && (
        <div className="mt-6 print:hidden">
          <FeedbackMessage tone="error">
            <span>{studiesError}</span>{" "}
            <button type="button" onClick={reloadStudies} className="ml-2 font-semibold underline">
              Tentar novamente
            </button>
          </FeedbackMessage>
        </div>
      )}
      {loadingStudies && !studiesError && (
        <p role="status" className="mt-6 text-sm text-teal-700 print:hidden">
          Carregando estudos...
        </p>
      )}

      {studiesReady && !requestedId && studies.length === 0 && (
        <div className="mt-8 rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center shadow-sm print:hidden">
          <p className="font-semibold text-slate-700">Nenhum estudo disponível.</p>
          <p className="mt-2 text-sm text-slate-500">
            Você ainda não tem acesso a estudos para gerar relatórios.
          </p>
        </div>
      )}

      {studiesReady && !requestedId && studies.length > 0 && (
        <div className="mt-8 rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center shadow-sm print:hidden">
          <p className="font-semibold text-slate-700">Nenhum estudo selecionado.</p>
          <p className="mt-2 text-sm text-slate-500">
            Escolha um estudo na lista acima para gerar o relatório.
          </p>
        </div>
      )}

      {studiesReady && requestedId && !study && (
        <div className="mt-8 rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center shadow-sm print:hidden">
          <p className="font-semibold text-slate-700">
            Estudo não encontrado ou sem acesso.
          </p>
          <p className="mt-2 text-sm text-slate-500">
            Escolha outro estudo na lista para gerar o relatório.
          </p>
        </div>
      )}

      {study && error && (
        <div className="mt-6 print:hidden">
          <FeedbackMessage tone="error">
            <span>{error}</span>{" "}
            <button type="button" onClick={reload} className="ml-2 font-semibold underline">
              Tentar novamente
            </button>
          </FeedbackMessage>
        </div>
      )}
      {study && loading && !error && (
        <p role="status" className="mt-6 text-sm text-teal-700 print:hidden">
          Gerando relatório...
        </p>
      )}

      {study && report && !loading && !error && (
        <article className="mt-8 space-y-6 print:mt-0">
          <ReportHeader study={study} generatedAt={report.generatedAt} />

          {isEmptyReport(report) ? (
            <div className="rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center shadow-sm">
              <p className="font-semibold text-slate-700">
                Este estudo ainda não tem registros de recrutamento nem de acompanhamento.
              </p>
              <p className="mt-2 text-sm text-slate-500">
                O relatório será preenchido à medida que houver candidatos, inclusões e visitas
                agendadas.
              </p>
            </div>
          ) : (
            <>
              <ReportSection
                id="report-recruitment"
                title="Recrutamento e inclusão"
                description="Percentuais calculados sobre o total de candidatos cadastrados."
              >
                <MetricsTable
                  rows={recruitmentRows(report)}
                  percentHeader="% dos candidatos"
                />
              </ReportSection>

              <ReportSection
                id="report-follow-up"
                title="Acompanhamento e visitas"
                description="Percentuais calculados sobre o total de visitas agendadas."
              >
                <MetricsTable rows={followUpRows(report)} percentHeader="% das agendadas" />
              </ReportSection>

              <ReportSection
                id="report-protocol"
                title="Visitas por etapa do protocolo"
                description="Situação das visitas agendadas em cada visita prevista."
              >
                <VisitsByProtocolTable visits={report.visitsByProtocol} />
              </ReportSection>

              <ReportSection
                id="report-withdrawals"
                title="Participação e retiradas"
                description="Percentuais calculados sobre os participantes incluídos."
              >
                <MetricsTable
                  rows={participationRows(report)}
                  percentHeader="% dos incluídos"
                />
              </ReportSection>
            </>
          )}

          {isDemo && (
            <p className="text-xs leading-relaxed text-slate-500">
              Sessão demonstrativa: os números do relatório são fictícios e não vêm de nenhum estudo.
            </p>
          )}
        </article>
      )}
    </main>
  );
}