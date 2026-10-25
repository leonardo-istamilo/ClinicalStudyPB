import { useState, type SubmitEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useUsers } from "../context/UsersContext";
import type { UserRole } from "../types";

type FormValues = {
  name: string;
  email: string;
  role: UserRole | "";
  active: boolean;
  password: string;
};
type FormErrors = Partial<
  Record<"name" | "email" | "role" | "password", string>
>;

type UserFormPageProps = {
  mode: "create" | "edit";
};

const roleOptions: { value: UserRole; label: string }[] = [
  { value: "ADMIN", label: "Administrador" },
  { value: "PESQUISADOR", label: "Pesquisador" },
  { value: "COORDENADOR", label: "Coordenador" },
  { value: "PARTICIPANTE", label: "Participante" },
];

const fieldClasses =
  "mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-teal-700 focus:ring-4 focus:ring-teal-100";

export function UserFormPage({ mode }: UserFormPageProps) {
  const { userId } = useParams();
  // Remonta o editor ao trocar de registro, evitando reutilizar campos antigos.
  return (
    <UserFormEditor
      key={`${mode}:${userId ?? "new"}`}
      mode={mode}
      userId={userId}
    />
  );
}

function UserFormEditor({
  mode,
  userId,
}: UserFormPageProps & { userId?: string }) {
  const isEdit = mode === "edit";
  const navigate = useNavigate();
  const { users, createUser, updateUser } = useUsers();
  const parsedId = Number(userId);
  const editingUser =
    isEdit && Number.isSafeInteger(parsedId) && parsedId > 0
      ? users.find((user) => user.id === parsedId)
      : undefined;

  const [form, setForm] = useState<FormValues>(() => ({
    name: editingUser?.name ?? "",
    email: editingUser?.email ?? "",
    role: editingUser?.role ?? "",
    active: editingUser?.active ?? true,
    password: "",
  }));
  const [errors, setErrors] = useState<FormErrors>({});

  function changeField<K extends keyof FormValues>(
    field: K,
    value: FormValues[K],
  ) {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalizedName = form.name.trim().replace(/\s+/g, " ");
    const normalizedEmail = form.email.trim().toLowerCase();
    const nextErrors: FormErrors = {};

    if (normalizedName.length < 3 || normalizedName.length > 80) {
      nextErrors.name = "O nome deve conter entre 3 e 80 caracteres.";
    }
    if (
      normalizedEmail.length > 120 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)
    ) {
      nextErrors.email = "Informe um e-mail válido de até 120 caracteres.";
    } else if (
      users.some(
        (user) =>
          user.email.toLowerCase() === normalizedEmail &&
          user.id !== editingUser?.id,
      )
    ) {
      nextErrors.email = "Já existe um usuário com este e-mail.";
    }
    if (!roleOptions.some((option) => option.value === form.role)) {
      nextErrors.role = "Selecione um perfil de acesso.";
    }
    // Apenas validação local: a senha não entra no objeto User nem é persistida.
    if (!isEdit && form.password.length < 6) {
      nextErrors.password =
        "A senha demonstrativa deve ter pelo menos 6 caracteres.";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0 || !form.role) return;

    const input = {
      name: normalizedName,
      email: normalizedEmail,
      role: form.role,
      active: form.active,
    };

    if (isEdit && editingUser) {
      updateUser(editingUser.id, input);
    } else if (!isEdit) {
      createUser(input);
    }
    // Desmontar o formulário elimina a senha do estado local da página.
    navigate("/users", {
      replace: true,
      state: {
        notice: isEdit
          ? "Usuário atualizado nesta demonstração (somente em memória)."
          : "Usuário cadastrado nesta demonstração (somente em memória).",
      },
    });
  }

  if (isEdit && !editingUser) {
    return (
      <main className="mx-auto max-w-5xl px-4 py-12 sm:px-8">
        <h1 className="text-2xl font-bold text-slate-800">
          Usuário não encontrado
        </h1>
        <p className="mt-3 text-slate-600">
          Verifique o endereço ou volte para a listagem.
        </p>
        <Link
          to="/users"
          className="mt-6 inline-block font-semibold text-teal-700 hover:underline"
        >
          ← Voltar para usuários
        </Link>
      </main>
    );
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
          : "Preencha os dados para adicionar um usuário demonstrativo."}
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
                maxLength={80}
                autoComplete="name"
                value={form.name}
                onChange={(event) => changeField("name", event.target.value)}
                placeholder="Ex.: Maria da Silva"
                className={fieldClasses}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? "name-error" : undefined}
              />
              {errors.name && (
                <p
                  id="name-error"
                  role="alert"
                  className="mt-1 text-sm text-red-700"
                >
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
                maxLength={120}
                autoComplete="off"
                value={form.email}
                onChange={(event) => changeField("email", event.target.value)}
                placeholder="nome@exemplo.com"
                className={fieldClasses}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? "email-error" : undefined}
              />
              {errors.email && (
                <p
                  id="email-error"
                  role="alert"
                  className="mt-1 text-sm text-red-700"
                >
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
                  className={fieldClasses}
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
                  <p
                    id="role-error"
                    role="alert"
                    className="mt-1 text-sm text-red-700"
                  >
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

            {!isEdit ? (
              <div>
                <label
                  htmlFor="user-password"
                  className="text-sm font-semibold text-slate-700"
                >
                  Senha demonstrativa *
                </label>
                <input
                  id="user-password"
                  name="password"
                  type="password"
                  minLength={6}
                  autoComplete="new-password"
                  required
                  value={form.password}
                  onChange={(event) =>
                    changeField("password", event.target.value)
                  }
                  placeholder="Mínimo de 6 caracteres"
                  className={fieldClasses}
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={
                    errors.password
                      ? "password-help password-error"
                      : "password-help"
                  }
                />
                <p id="password-help" className="mt-2 text-xs text-slate-500">
                  Use apenas uma senha fictícia. Ela é validada e descartada,
                  não é salva nem autentica usuários.
                </p>
                {errors.password && (
                  <p
                    id="password-error"
                    role="alert"
                    className="mt-1 text-sm text-red-700"
                  >
                    {errors.password}
                  </p>
                )}
              </div>
            ) : (
              <p className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs leading-relaxed text-slate-600">
                Alteração de senha não está disponível nesta demonstração;
                dependerá da API de autenticação.
              </p>
            )}

            <div className="flex flex-wrap justify-end gap-3 border-t border-slate-100 pt-6">
              <Link
                to="/users"
                className="rounded-xl border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancelar
              </Link>
              <button
                type="submit"
                className="rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
              >
                {isEdit ? "Salvar alterações" : "Cadastrar usuário"}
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
            Ambiente demonstrativo: dados fictícios armazenados somente em
            memória. Ao atualizar o navegador, as alterações desaparecem.
          </p>
        </aside>
      </div>
    </main>
  );
}
