import { classNames } from "../config/turmas.js";

export function turmaNameFromCode(code) {
  const codigo = code.toUpperCase();

  return classNames[codigo] || `Turma ${codigo}`;
}
