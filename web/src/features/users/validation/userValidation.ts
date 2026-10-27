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

const validRoles: readonly UserRole[] = ["ADMIN", "PESQUISADOR", "COORDENADOR", "PARTICIPANTE"];
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// O backend é a fonte definitiva de validação e de e-mails já cadastrados.
export function validateUserForm(
  values: UserFormValues, users: readonly User[], mode: UserFormMode, editingUserId?: string,
) {
  const errors: UserFormErrors = {};
  const normalizedName = values.name.trim().replace(/\s+/g, " ");
  const normalizedEmail = values.email.trim().toLowerCase();
  if (!normalizedName) errors.name = "Informe o nome completo.";
  else if (normalizedName.length < 3 || normalizedName.length > 150) errors.name = "O nome deve conter entre 3 e 150 caracteres.";

  if (!normalizedEmail) errors.email = "Informe o e-mail.";
  else if (normalizedEmail.length > 180 || !emailPattern.test(normalizedEmail)) errors.email = "Informe um e-mail válido de até 180 caracteres.";
  else if (mode === "create" && users.some((u) => u.email.toLowerCase() === normalizedEmail && u.id !== editingUserId)) errors.email = "Já existe um usuário com este e-mail.";

  if (!values.role || !validRoles.includes(values.role)) errors.role = "Selecione um perfil de acesso.";
  if (mode === "create" && !values.password) errors.password = "Informe uma senha.";
  else if (values.password && (values.password.length < 8 || values.password.length > 72)) errors.password = "A senha deve ter entre 8 e 72 caracteres.";
  return { errors, normalizedName, normalizedEmail };
}
