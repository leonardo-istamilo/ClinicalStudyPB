import { useEffect, useState, type SubmitEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useUsers } from "../context/UsersContext";
import type { User, UserRole } from "../types";
import { useApiErrorHandler } from "../../auth/hooks/useApiErrorHandler";
import { FeedbackMessage } from "../../../shared/components/FeedbackMessage";
import {
  validateUserForm,
  type UserFormErrors,
  type UserFormField,
  type UserFormValues,
  type UserFormMode,
} from "../validation/userValidation";

type UserFormPageProps = { mode: UserFormMode };
const roleOptions: { value: UserRole; label: string }[] = [
  { value: "ADMIN", label: "Administrador" },
  { value: "PESQUISADOR", label: "Pesquisador" },
  { value: "COORDENADOR", label: "Coordenador" },
  { value: "PARTICIPANTE", label: "Participante" },
];
const fieldClasses =
  "mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-teal-700 focus:ring-4 focus:ring-teal-100";
const invalidFieldClasses =
  "border-red-500 focus:border-red-600 focus:ring-red-100";

export function UserFormPage({ mode }: UserFormPageProps) {
  const { userId } = useParams();
  const { users, findUserById } = useUsers();
  const handleApiError = useApiErrorHandler();
  const existing =
    mode === "edit" ? users.find((user) => user.id === userId) : undefined;
  const [fetched, setFetched] = useState<User | undefined>();
  const [loading, setLoading] = useState(mode === "edit" && !existing);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    if (mode !== "edit" || !userId || existing) return;
    let active = true;
    findUserById(userId)
      .then((result) => {
        if (active) setFetched(result);
      })
      .catch((err: unknown) => {
        if (active) setLoadError(handleApiError(err));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [mode, userId, existing, findUserById, handleApiError]);

  if (mode === "edit" && loading && !existing) {
    return (
      <main role="status" className="p-8">
        Carregando usuário...
      </main>
    );
  }
  const editingUser = existing ?? fetched;
  if (mode === "edit" && !editingUser) {
    return (
      <main className="mx-auto max-w-5xl px-4 py-12 sm:px-8">
        <h1 className="text-2xl font-bold text-slate-800">
          Usuário não encontrado
        </h1>
        {loadError && (
          <p role="alert" className="mt-3 text-red-700">
            {loadError}
          </p>
        )}
        <Link
          to="/users"
          className="mt-6 inline-block font-semibold text-teal-700"
        >
          ← Voltar para usuários
        </Link>
      </main>
    );
  }
  return (
    <UserFormEditor
      key={`${mode}:${userId ?? "new"}`}
      mode={mode}
      editingUser={editingUser}
    />
  );
}

function UserFormEditor({
  mode,
  editingUser,
}: UserFormPageProps & { editingUser?: User }) {
  const isEdit = mode === "edit";
  const navigate = useNavigate();
  const { users, createUser, updateUser } = useUsers();
  const handleApiError = useApiErrorHandler();
  const [submitting, setSubmitting] = useState(false);
  const [requestError, setRequestError] = useState<string | null>(null);
  const [form, setForm] = useState<UserFormValues>(() => ({
    name: editingUser?.name ?? "",
    email: editingUser?.email ?? "",
    role: editingUser?.role ?? "",
    active: editingUser?.active ?? true,
    password: "",
  }));
  const [errors, setErrors] = useState<UserFormErrors>({});

  function changeField<K extends keyof UserFormValues>(
    field: K,
    value: UserFormValues[K],
  ) {
    const next = { ...form, [field]: value };
    setForm(next);
    setRequestError(null);
    if (field !== "active") {
      const validatedField = field as UserFormField;
      if (!errors[validatedField]) return;
      const result = validateUserForm(next, users, mode, editingUser?.id);
      setErrors((current) => ({
        ...current,
        [validatedField]: result.errors[validatedField],
      }));
    }
  }
  function validateField(field: UserFormField) {
    const result = validateUserForm(form, users, mode, editingUser?.id);
    setErrors((current) => ({ ...current, [field]: result.errors[field] }));
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setRequestError(null);
    const {
      errors: nextErrors,
      normalizedName,
      normalizedEmail,
    } = validateUserForm(form, users, mode, editingUser?.id);
    setErrors(nextErrors);
    const firstInvalidField = (
      ["name", "email", "role", "password"] as const
    ).find((field) => Boolean(nextErrors[field]));
    if (firstInvalidField) {
      const element = event.currentTarget.elements.namedItem(firstInvalidField);
      if (element instanceof HTMLElement) element.focus();
      return;
    }
    if (!form.role) return;
    setSubmitting(true);
    try {
      if (isEdit && editingUser) {
        await updateUser(editingUser.id, {
          name: normalizedName,
          role: form.role,
          active: form.active,
          ...(form.password ? { password: form.password } : {}),
        });
      } else if (!isEdit) {
        await createUser({
          name: normalizedName,
          email: normalizedEmail,
          role: form.role,
          password: form.password,
        });
      }
      setForm((current) => ({ ...current, password: "" }));
      navigate("/users", {
        replace: true,
        state: {
          notice: isEdit
            ? "Usuário atualizado com sucesso."
            : "Usuário cadastrado com sucesso.",
        },
      });
    } catch (err) {
      setRequestError(handleApiError(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-8 lg:py-10">
      <Link
        to="/users"
        className="text-sm font-semibold text-teal-700 hover:underline"
      >
        ← Voltar para usuários
      </Link>
      <p className="mt-7 text-xs font-bold uppercase tracking-[0.16em] text-teal-700">
        Administração / Usuários
      </p>
      <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
        {isEdit ? "Editar usuário" : "Cadastrar novo usuário"}
      </h1>
      <p className="mt-2 text-sm text-slate-500 sm:text-base">
        {isEdit
          ? "Atualize as informações do usuário selecionado."
          : "Preencha os dados para cadastrar um usuário no sistema."}
      </p>

      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <section
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
          aria-labelledby="user-form-title"
        >
          <h2 id="user-form-title" className="text-lg font-bold text-slate-800">
            Informações do usuário
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Campos obrigatórios possuem asterisco (*).
          </p>

          <form
            onSubmit={handleSubmit}
            noValidate
            className="mt-6 space-y-5 border-t border-slate-100 pt-6"
          >
            {requestError && (
              <FeedbackMessage tone="error">{requestError}</FeedbackMessage>
            )}
            {Object.values(errors).some(Boolean) && (
              <FeedbackMessage tone="error">
                <strong className="block font-semibold">
                  Verifique as informações do formulário.
                </strong>
                <span>Corrija os campos destacados antes de salvar.</span>
              </FeedbackMessage>
            )}
            <div>
              <label
                htmlFor="user-name"
                className="text-sm font-semibold text-slate-700"
              >
                Nome completo *
              </label>
              <input
                id="user-name"
                name="name"
                type="text"
                required
                maxLength={150}
                autoComplete="name"
                value={form.name}
                onChange={(event) => changeField("name", event.target.value)}
                onBlur={() => validateField("name")}
                placeholder="Ex.: Maria da Silva"
                className={`${fieldClasses} ${errors.name ? invalidFieldClasses : ""}`}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? "name-error" : undefined}
              />
              {errors.name && (
                <p id="name-error" className="mt-1 text-sm text-red-700">
                  {errors.name}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="user-email"
                className="text-sm font-semibold text-slate-700"
              >
                E-mail *
              </label>
              <input
                id="user-email"
                name="email"
                type="email"
                required
                maxLength={180}
                autoComplete="off"
                readOnly={isEdit}
                value={form.email}
                onChange={(event) => changeField("email", event.target.value)}
                onBlur={() => validateField("email")}
                placeholder="nome@exemplo.com"
                className={`${fieldClasses} ${errors.email ? invalidFieldClasses : ""}`}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? "email-error" : undefined}
              />
              {isEdit && (
                <p className="mt-1 text-xs text-slate-500">
                  O backend não permite alterar o e-mail na edição.
                </p>
              )}
              {errors.email && (
                <p id="email-error" className="mt-1 text-sm text-red-700">
                  {errors.email}
                </p>
              )}
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="user-role"
                  className="text-sm font-semibold text-slate-700"
                >
                  Perfil de acesso *
                </label>
                <select
                  id="user-role"
                  name="role"
                  required
                  value={form.role}
                  onChange={(event) =>
                    changeField("role", event.target.value as UserRole | "")
                  }
                  onBlur={() => validateField("role")}
                  className={`${fieldClasses} ${errors.role ? invalidFieldClasses : ""}`}
                  aria-invalid={Boolean(errors.role)}
                  aria-describedby={errors.role ? "role-error" : undefined}
                >
                  <option value="">Selecione um perfil</option>
                  {roleOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                {errors.role && (
                  <p id="role-error" className="mt-1 text-sm text-red-700">
                    {errors.role}
                  </p>
                )}
              </div>
              <div>
                <label
                  htmlFor="user-status"
                  className="text-sm font-semibold text-slate-700"
                >
                  Situação
                </label>
                <select
                  id="user-status"
                  name="status"
                  disabled={!isEdit}
                  value={String(form.active)}
                  onChange={(event) =>
                    changeField("active", event.target.value === "true")
                  }
                  className={fieldClasses}
                >
                  <option value="true">Ativo</option>
                  <option value="false">Inativo</option>
                </select>
              </div>
            </div>

            {
              <div>
                <label
                  htmlFor="user-password"
                  className="text-sm font-semibold text-slate-700"
                >
                  {isEdit ? "Nova senha (opcional)" : "Senha *"}
                </label>
                <input
                  id="user-password"
                  name="password"
                  type="password"
                  minLength={8}
                  maxLength={72}
                  autoComplete="new-password"
                  required={!isEdit}
                  value={form.password}
                  onChange={(event) =>
                    changeField("password", event.target.value)
                  }
                  onBlur={() => validateField("password")}
                  placeholder={
                    isEdit
                      ? "Deixe vazio para manter a senha"
                      : "De 8 a 72 caracteres"
                  }
                  className={`${fieldClasses} ${errors.password ? invalidFieldClasses : ""}`}
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={
                    errors.password
                      ? "password-help password-error"
                      : "password-help"
                  }
                />
                <p id="password-help" className="mt-2 text-xs text-slate-500">
                  {isEdit
                    ? "Preencha somente se quiser alterar a senha."
                    : "A senha será enviada com segurança pela API local e armazenada no servidor como hash."}
                </p>
                {errors.password && (
                  <p id="password-error" className="mt-1 text-sm text-red-700">
                    {errors.password}
                  </p>
                )}
              </div>
            }

            <div className="flex flex-wrap justify-end gap-3 border-t border-slate-100 pt-6">
              <Link
                to="/users"
                className="rounded-xl border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancelar
              </Link>
              <button
                type="submit"
                disabled={submitting}
                className="rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
              >
                {submitting
                  ? "Salvando..."
                  : isEdit
                    ? "Salvar alterações"
                    : "Cadastrar usuário"}
              </button>
            </div>
          </form>
        </section>

        <aside
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
          aria-label="Informações sobre permissões"
        >
          <div
            aria-hidden="true"
            className="grid h-11 w-11 place-items-center rounded-xl bg-teal-50 text-xl text-teal-700"
          >
            ◇
          </div>
          <h2 className="mt-5 font-bold text-slate-800">Perfis e permissões</h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            O perfil controla quais recursos poderão ser acessados. A
            autorização definitiva será validada pelo backend.
          </p>
          <div className="my-5 border-t border-slate-100" />
          <p className="text-xs leading-relaxed text-slate-500">
            Na sessão real, as alterações são enviadas ao PostgreSQL via API. No
            modo demonstrativo, os dados permanecem temporários.
          </p>
        </aside>
      </div>
    </main>
  );
}
