import { showView } from "./navigation.js";
import { setStatus } from "../components/status.js";

import { turmaNameFromCode } from "../utils/helpers.js";
import { createDifficulty } from "../data/dataService.js";

let selectedSubject = "";
let selectedTopic = "";
let activeClassCode = "";
let sdkReady = false;

export function setSdkReady(value) {
  sdkReady = value;
}

export function setupStudentAccess() {
  const form = document.getElementById("class-code-form");

  if (!form) {
    console.error("class-code-form não encontrado.");
    return;
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const input = document.getElementById("class-code");
    const code = input.value.trim().toUpperCase();

    if (code.length < 2) {
      setStatus(
        "student-access-status",
        "Digite o código informado pelo professor para continuar.",
        "bg-red-50 text-red-700"
      );
      return;
    }

    activeClassCode = code;

    const status = document.getElementById("student-access-status");

    if (status) {
      status.className = "hidden";
    }

    showView("student-room-view");
  });
}

export function setupSubjectSelection() {
  const buttons = document.querySelectorAll(".subject-choice");

  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      selectedSubject = button.dataset.subject;

      buttons.forEach((item) => {
        item.classList.remove("selected");
      });

      button.classList.add("selected");
    });
  });
}

export function setupTopicSelection() {
  const buttons = document.querySelectorAll(".topic-choice");

  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      selectedTopic = button.dataset.topic;

      buttons.forEach((item) => {
        item.classList.remove("selected");
      });

      button.classList.add("selected");
    });
  });
}

export function setupDifficultyForm() {
  const form = document.getElementById("difficulty-form");

  if (!form) {
    console.error("difficulty-form não encontrado.");
    return;
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const textArea = document.getElementById("difficulty-text");
    const submitButton = document.getElementById("submit-difficulty-button");
    const difficultyText = textArea.value.trim();

    if (!selectedSubject) {
      setStatus(
        "submission-status",
        "Escolha uma disciplina.",
        "bg-red-50 text-red-700"
      );
      return;
    }

    if (!selectedTopic) {
      setStatus(
        "submission-status",
        "Escolha um assunto.",
        "bg-red-50 text-red-700"
      );
      return;
    }

    if (!difficultyText) {
      setStatus(
        "submission-status",
        "Conte um pouco sobre sua dificuldade.",
        "bg-red-50 text-red-700"
      );
      return;
    }

    if (!activeClassCode) {
      setStatus(
        "submission-status",
        "Entre em uma turma antes de enviar sua dificuldade.",
        "bg-red-50 text-red-700"
      );
      return;
    }

    if (submitButton) {
      submitButton.disabled = true;
      submitButton.classList.add("opacity-60", "cursor-wait");
    }

    setStatus(
      "submission-status",
      "Enviando sua dificuldade...",
      "bg-blue-50 text-blue-700"
    );

    try {
      const dificuldade = {
        id: Date.now(),
        type: "difficulty",
        turma_code: activeClassCode,
        turma_name: turmaNameFromCode(activeClassCode),
        subject: selectedSubject,
        topic: selectedTopic,
        difficulty_text: difficultyText,
        created_at: new Date().toISOString()
      };

      const result = await createDifficulty(dificuldade);

      if (result && result.isOk) {
        textArea.value = "";
        selectedSubject = "";
        selectedTopic = "";

        document
          .querySelectorAll(".subject-choice, .topic-choice")
          .forEach((item) => {
            item.classList.remove("selected");
          });

        setStatus(
          "submission-status",
          "Sua dificuldade foi enviada com sucesso! Obrigado por dar voz ao seu aprendizado.",
          "bg-emerald-50 text-emerald-700"
        );
      } else {
        setStatus(
          "submission-status",
          "Não foi possível enviar sua dificuldade.",
          "bg-red-50 text-red-700"
        );
      }
    } catch (error) {
      console.error("ERRO AO ENVIAR:", error);

      setStatus(
        "submission-status",
        "Ocorreu um erro ao enviar sua dificuldade. Tente novamente.",
        "bg-red-50 text-red-700"
      );
    } finally {
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.classList.remove("opacity-60", "cursor-wait");
      }
    }
  });
}
