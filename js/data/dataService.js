const STORAGE_KEY = "estudanet_difficulties";

const IDENTITY_KEY = "estudanet_student_id";
export const DUPLICATE_MESSAGE = "Você já enviou uma resposta para este assunto.";
export function normalizeChoice(value) {
  return String(value ?? "").trim().replace(/\s+/g, " ").toUpperCase();
}
function getStudentId() {
  let id = localStorage.getItem(IDENTITY_KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(IDENTITY_KEY, id);
  }
  return id;
}
function matches(record, data, studentId) {
  return record.type === "difficulty" && record.student_id === studentId &&
    ["turma_code", "subject", "topic"].every(
      key => normalizeChoice(record[key]) === normalizeChoice(data[key])
    );
}
export function hasSubmitted(data) {
  const id = getStudentId();
  return readData().some(record => matches(record, data, id));
}
let dataHandler = null;

function readData() {
  try {
    const storedData = localStorage.getItem(STORAGE_KEY);

    if (!storedData) {
      return [];
    }

    const data = JSON.parse(storedData);

    if (!Array.isArray(data)) throw new Error("Armazenamento inválido.");
    return data;
  } catch (error) {
    console.error("Erro ao ler os dados:", error);
    throw error;
  }
}

function saveData(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function notifyDataChanged(data) {
  if (dataHandler?.onDataChanged) {
    try {
      dataHandler.onDataChanged(data);
    } catch (error) {
      console.error("Erro ao atualizar painel:", error);
    }
  }
}

export async function initializeData(handler) {
  dataHandler = handler;

  const data = readData();
  notifyDataChanged(data);

  window.addEventListener("storage", (event) => {
    if (event.key !== STORAGE_KEY) {
      return;
    }

    notifyDataChanged(readData());
  });

  return {
    isOk: true,
    data
  };
}

export async function createDifficulty(data) {
  try {
    const save = () => {
      if (["turma_code", "subject", "topic"].some(key => !normalizeChoice(data[key]))) {
        return { isOk: false, message: "Turma, disciplina e assunto são obrigatórios." };
      }
      const studentId = getStudentId();
      const currentData = readData();
      if (currentData.some(record => matches(record, data, studentId))) {
        return { isOk: false, duplicate: true, message: DUPLICATE_MESSAGE };
      }
      const record = { ...data, type: "difficulty", student_id: studentId,
        difficulty_text: String(data.difficulty_text ?? "").trim() };
      const updatedData = [...currentData, record];
      saveData(updatedData);
      notifyDataChanged(updatedData);
      return { isOk: true, data: record };
    };
    // Web Locks serializes writes across tabs when supported.
    return globalThis.navigator?.locks
      ? await navigator.locks.request(STORAGE_KEY, save)
      : save();
  } catch (error) {
    console.error("Erro ao salvar dificuldade:", error);
    return { isOk: false, error };
  }
}

export function getDifficulties() {
  return readData();
}

export function clearDifficulties() {
  localStorage.removeItem(STORAGE_KEY);
  notifyDataChanged([]);
}
