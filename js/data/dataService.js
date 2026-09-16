const STORAGE_KEY = "estudanet_difficulties";

let dataHandler = null;

function readData() {
  try {
    const storedData = localStorage.getItem(STORAGE_KEY);

    if (!storedData) {
      return [];
    }

    const data = JSON.parse(storedData);

    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.error("Erro ao ler os dados:", error);
    return [];
  }
}

function saveData(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function notifyDataChanged(data) {
  if (dataHandler?.onDataChanged) {
    dataHandler.onDataChanged(data);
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
    const currentData = readData();
    const updatedData = [...currentData, data];

    saveData(updatedData);
    notifyDataChanged(updatedData);

    return {
      isOk: true,
      data
    };
  } catch (error) {
    console.error("Erro ao salvar dificuldade:", error);

    return {
      isOk: false,
      error
    };
  }
}

export function getDifficulties() {
  return readData();
}

export function clearDifficulties() {
  localStorage.removeItem(STORAGE_KEY);
  notifyDataChanged([]);
}
