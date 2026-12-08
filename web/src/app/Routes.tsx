import { createBrowserRouter, Navigate } from "react-router-dom";

// Autenticação e proteção de rotas
import { LoginPage } from "../features/auth/pages/LoginPage";
import { ForbiddenPage } from "../features/auth/pages/ForbiddenPage";
import { ProtectedRoute } from "../features/auth/components/ProtectedRoute";
import { routePermissions } from "../features/auth/access";

// Usuários
import { UsersPage } from "../features/users/pages/UsersPage";
import { UserFormPage } from "../features/users/pages/UserFormPage";
import { UsersProvider } from "../features/users/context/UsersProvider";

// Estudos
import { StudiesPage } from "../features/studies/pages/StudiesPage";
import { StudyTeamPage } from "../features/studies/pages/StudyTeamPage";
import { StudyFormPage } from "../features/studies/pages/StudyFormPage";
import { StudiesProvider } from "../features/studies/context/StudiesProvider";

import { CriteriaProvider } from "../features/studies/criteria/context/CriteriaProvider";
import { StudyCriteriaPage } from "../features/studies/criteria/pages/StudyCriteriaPage";
import { CriterionFormPage } from "../features/studies/criteria/pages/CriterionFormPage";

import { VisitsProvider } from "../features/studies/visits/context/VisitsProvider";
import { StudyVisitsPage } from "../features/studies/visits/pages/StudyVisitsPage";
import { VisitFormPage } from "../features/studies/visits/pages/VisitFormPage";
import { ActivityFormPage } from "../features/studies/visits/pages/ActivityFormPage";

// RF12: agendamento de visitas
import { SchedulingProvider } from "../features/studies/visits/scheduling/context/SchedulingProvider";
import { StudySchedulingPage } from "../features/studies/visits/scheduling/pages/StudySchedulingPage";
import { SchedulingFormPage } from "../features/studies/visits/scheduling/pages/SchedulingFormPage";

// RF14: resultados de avaliações previstas
import { ResultsProvider } from "../features/studies/visits/results/context/ResultsProvider";
import { ResultFormPage } from "../features/studies/visits/results/pages/ResultFormPage";
import { StudyResultsPage } from "../features/studies/visits/results/pages/StudyResultsPage";

//RF15: histórico de participante
import { ParticipantHistoryPage } from "../features/studies/history/pages/ParticipantHistoryPage";

// RF16: retirada de participante
import { WithdrawalProvider } from "../features/studies/withdrawal/context/WithdrawalProvider";
import { StudyParticipantsPage } from "../features/studies/withdrawal/pages/StudyParticipantsPage";

// RF21: painel de acompanhamento
import { DashboardPage } from "../features/dashboard/pages/DashboardPage";

// RF22: relatório de recrutamento e acompanhamento
import { ReportsPage } from "../features/reports/pages/ReportsPage";

// Layout compartilhado
import { CandidatesProvider } from "../features/candidates/context/CandidatesProvider";
import { CandidatesPage } from "../features/candidates/pages/CandidatesPage";
import { CandidateFormPage } from "../features/candidates/pages/CandidateFormPage";
import { CandidateDetailsPage } from "../features/candidates/pages/CandidateDetailsPage";
import { CandidateEligibilityPage } from "../features/candidates/eligibility/pages/CandidateEligibilityPage";

import { AppLayout } from "../shared/components/AppLayout";

export const router = createBrowserRouter([
  {
    path: "/login",
    element: <LoginPage />,
  },
  {
    path: "/403",
    element: <ForbiddenPage />,
  },
  {
    // Protege o layout compartilhado.
    element: (
      <ProtectedRoute>
        <UsersProvider>
          <StudiesProvider>
            <CandidatesProvider>
              <CriteriaProvider>
                <VisitsProvider>
                  <SchedulingProvider>
                    <ResultsProvider>
                      <WithdrawalProvider>
                        <AppLayout />
                      </WithdrawalProvider>
                    </ResultsProvider>
                  </SchedulingProvider>
                </VisitsProvider>
              </CriteriaProvider>
            </CandidatesProvider>
          </StudiesProvider>
        </UsersProvider>
      </ProtectedRoute>
    ),
    children: [
      // Recrutamento / RF08: cadastro, listagem e consulta integrados à API.
      {
        path: "/candidates",
        element: (
          <ProtectedRoute allowedRoles={routePermissions.candidatesRead}>
            <CandidatesPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "/candidates/new",
        element: (
          <ProtectedRoute allowedRoles={routePermissions.candidatesWrite}>
            <CandidateFormPage mode="create" />
          </ProtectedRoute>
        ),
      },
      {
        path: "/candidates/:candidateId/edit",
        element: (
          <ProtectedRoute allowedRoles={routePermissions.candidatesWrite}>
            <CandidateFormPage mode="edit" />
          </ProtectedRoute>
        ),
      },
      // Consulta individual real de candidato (GET /api/studies/{studyId}/candidates/{candidateId}).
      {
        path: "/studies/:studyId/candidates/:candidateId",
        element: (
          <ProtectedRoute allowedRoles={routePermissions.candidatesRead}>
            <CandidateDetailsPage />
          </ProtectedRoute>
        ),
      },
      // RF09 / Task #3621: formulário de avaliação local por critério.
      {
        path: "/candidates/:candidateId/eligibility",
        element: (
          <ProtectedRoute allowedRoles={routePermissions.eligibilityRead}>
            <CandidateEligibilityPage />
          </ProtectedRoute>
        ),
      },
      // RF05 / Task #3591: gerenciamento de critérios.
      {
        path: "/studies/:studyId/criteria",
        element: (
          <ProtectedRoute allowedRoles={routePermissions.criteriaRead}>
            <StudyCriteriaPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "/studies/:studyId/criteria/new",
        element: (
          <ProtectedRoute allowedRoles={routePermissions.criteriaWrite}>
            <CriterionFormPage mode="create" />
          </ProtectedRoute>
        ),
      },
      {
        path: "/studies/:studyId/criteria/:criterionId/edit",
        element: (
          <ProtectedRoute allowedRoles={routePermissions.criteriaWrite}>
            <CriterionFormPage mode="edit" />
          </ProtectedRoute>
        ),
      },
      // RF06 / Task #3599: gerenciamento de visitas e atividades.
      { 
        path: "/studies/:studyId/visits",
         element: (
          <ProtectedRoute allowedRoles={routePermissions.visitsRead}>
            <StudyVisitsPage />
          </ProtectedRoute>) 
      },
      { 
        path: "/studies/:studyId/visits/new", 
          element: (
            <ProtectedRoute allowedRoles={routePermissions.visitsWrite}>
              <VisitFormPage mode="create" />
            </ProtectedRoute>) 
      },
      { 
        path: "/studies/:studyId/visits/:visitId/edit", 
          element: (
            <ProtectedRoute allowedRoles={routePermissions.visitsWrite}>
              <VisitFormPage mode="edit" />
            </ProtectedRoute>) 
      },
      { 
        path: "/studies/:studyId/visits/:visitId/activities/new", 
        element: (
          <ProtectedRoute allowedRoles={routePermissions.visitsWrite}>
            <ActivityFormPage mode="create" />
          </ProtectedRoute>) 
      },
      { 
        path: "/studies/:studyId/visits/:visitId/activities/:activityId/edit", 
        element: (
          <ProtectedRoute allowedRoles={routePermissions.visitsWrite}>
            <ActivityFormPage mode="edit" />
          </ProtectedRoute>) 
      },
      // RF12 / Task #3840: agendamento individual de visitas.
      {
        path: "/studies/:studyId/scheduling",
        element: (
          <ProtectedRoute allowedRoles={routePermissions.schedulingRead}>
            <StudySchedulingPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "/studies/:studyId/scheduling/new",
        element: (
          <ProtectedRoute allowedRoles={routePermissions.schedulingWrite}>
            <SchedulingFormPage />
          </ProtectedRoute>
        ),
      },

      // RF14 / Task #3845: registro de resultado de avaliação.
      {
        path: "/studies/:studyId/results/new",
        element: (
          <ProtectedRoute allowedRoles={routePermissions.resultsWrite}>
            <ResultFormPage />
          </ProtectedRoute>
        ),
      },

      {
        path: "/studies/:studyId/results",
        element: (
          <ProtectedRoute allowedRoles={routePermissions.resultsRead}>
            <StudyResultsPage />
          </ProtectedRoute>
        ),
      },

      // RF15 / Task #3849: histórico de acompanhamento do participante.
      {
        path: "/studies/:studyId/participants/:participantId/history",
        element: (
          <ProtectedRoute allowedRoles={routePermissions.historyRead}>
            <ParticipantHistoryPage />
          </ProtectedRoute>
        ),
      },

      // RF16 / Task #3853: participantes do estudo e registro de retirada.
      {
        path: "/studies/:studyId/participants",
        element: (
          <ProtectedRoute allowedRoles={routePermissions.withdrawalRead}>
            <StudyParticipantsPage />
          </ProtectedRoute>
        ),
      },

      // RF21 / Task #4192: painel de acompanhamento dos estudos.
      {
        path: "/dashboard",
        element: (
          <ProtectedRoute allowedRoles={routePermissions.dashboardRead}>
            <DashboardPage />
          </ProtectedRoute>
        ),
      },
      
      // RF22 / Task #4198: relatório de recrutamento e acompanhamento.
      {
        path: "/reports",
        element: (
          <ProtectedRoute allowedRoles={routePermissions.reportsRead}>
            <ReportsPage />
          </ProtectedRoute>
        ),
      },

      // Gerenciamento de usuários
      {
        path: "/users",
        element: (
          <ProtectedRoute allowedRoles={routePermissions.users}>
            <UsersPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "/users/new",
        element: (
          <ProtectedRoute allowedRoles={routePermissions.users}>
            <UserFormPage mode="create" />
          </ProtectedRoute>
        ),
      },
      {
        path: "/users/:userId/edit",
        element: (
          <ProtectedRoute allowedRoles={routePermissions.users}>
            <UserFormPage mode="edit" />
          </ProtectedRoute>
        ),
      },

      // Gerenciamento de estudos
      {
        path: "/studies/:studyId/team",
        element: <ProtectedRoute allowedRoles={routePermissions.studiesWrite}><StudyTeamPage /></ProtectedRoute>,
      },
      {
        path: "/studies",
        element: (
          <ProtectedRoute allowedRoles={routePermissions.studies}>
            <StudiesPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "/studies/new",
        element: (
          <ProtectedRoute allowedRoles={routePermissions.studiesWrite}>
            <StudyFormPage mode="create" />
          </ProtectedRoute>
        ),
      },
      {
        path: "/studies/:studyId/edit",
        element: (
          <ProtectedRoute allowedRoles={routePermissions.studiesWrite}>
            <StudyFormPage mode="edit" />
          </ProtectedRoute>
        ),
      },
    ],
  },
  {
    path: "*",
    element: <Navigate to="/login" replace />,
  },
]);
