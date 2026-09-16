import { setupNavigation } from "./pages/navigation.js";

import {
  setupStudentAccess,
  setupSubjectSelection,
  setupTopicSelection,
  setupDifficultyForm,
  setSdkReady
} from "./pages/student.js";

import {
  createDataHandler,
  setupTeacher
} from "./pages/teacher.js";

import { initializeData } from "./data/dataService.js";

async function initData() {
  try {
    const result = await initializeData(createDataHandler());

    setSdkReady(result.isOk);

    if (!result.isOk) {
      console.error("Não foi possível inicializar os dados.");
    }
  } catch (error) {
    console.error("Erro ao inicializar dados:", error);
    setSdkReady(false);
  }
}

document.addEventListener("DOMContentLoaded", async () => {
  if (window.lucide) {
    lucide.createIcons();
  }

  setupNavigation();

  setupStudentAccess();
  setupSubjectSelection();
  setupTopicSelection();
  setupDifficultyForm();

  setupTeacher();

  await initData();
});
