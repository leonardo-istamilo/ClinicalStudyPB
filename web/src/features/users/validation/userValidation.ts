import type { User, UserRole } from "../types";

export type UserFormValues = {
  name: string;
  email: string;
  role: UserRole | "";
  active: boolean;
  password: string;
};

export type UserFormField = "name" | "email" | "role" | "password";
export type UserFormErrors = Partial<Record<UserFormField, string>>;
export type UserFormMode = "create" | "edit";

const validRoles: readonly UserRole[] = [
  "ADMIN", "PESQUISADOR", "COORDENADOR", "PARTICIPANTE",
];
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Regras de validação de interface, sem chamadas à API ou persistência.
// A validação e a unicidade definitivas cabem ao backend.
export function validateUserForm(
  values: UserFormValues,
  users: readonly User[],
  mode: UserFormMode,
  editingUserId?: number,
): {
  errors: UserFormErrors;
  normalizedName: string;
  normalizedEmail: string;
} {
  const errors: UserFormErrors = {};
  const normalizedName = values.name.trim().replace(/\s+/g, " ");
  const normalizedEmail = values.email.trim().toLowerCase();

  if (!normalizedName) {
    errors.name = "Informe o nome completo.";
  } else if (normalizedName.length < 3 || normalizedName.length > 80) {
    errors.name = "O nome deve conter entre 3 e 80 caracteres.";
  }

  if (!normalizedEmail) {
    errors.email = "Informe o e-mail.";
  } else if (normalizedEmail.length > 120 || !emailPattern.test(normalizedEmail)) {
    errors.email = "Informe um e-mail válido de até 120 caracteres.";
  } else if (
    users.some(
      (user) =>
        user.email.trim().toLowerCase() === normalizedEmail &&
        user.id !== editingUserId,
    )
  ) {
    errors.email = "Já existe um usuário com este e-mail.";
  }

  if (!values.role || !validRoles.includes(values.role)) {
    errors.role = "Selecione um perfil de acesso.";
  }

  if (mode === "create") {
    if (!values.password) {
      errors.password = "Informe uma senha demonstrativa.";
    } else if (values.password.length < 6) {
      errors.password = "A senha demonstrativa deve ter pelo menos 6 caracteres.";
    }
  }

  return { errors, normalizedName, normalizedEmail };
}
