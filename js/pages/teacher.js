import { createFeedbackCard } from "../components/feedbackCard.js";
import { turmaNameFromCode } from "../utils/helpers.js";

let currentRecords = [];

export function updateTeacherStats(records) {
  document.getElementById("stat-total").textContent = records.length;

  document.getElementById("stat-classes").textContent =
    new Set(records.map((record) => record.turma_code)).size;

  const topicCount = {};

  records.forEach((record) => {
    topicCount[record.topic] = (topicCount[record.topic] || 0) + 1;
  });

  const mainTopic = Object.keys(topicCount).sort(
    (a, b) => topicCount[b] - topicCount[a]
  )[0];

  document.getElementById("stat-topic").textContent = mainTopic || "—";
}

export function refreshFilter(records) {
  const filter = document.getElementById("class-filter");
  const selectedValue = filter.value;

  const codes = [...new Set(
    records.map((record) => record.turma_code)
  )].sort();

  filter.innerHTML = '<option value="all">Todas as turmas</option>';

  codes.forEach((code) => {
    const option = document.createElement("option");

    option.value = code;
    option.textContent = `${turmaNameFromCode(code)} · ${code}`;

    filter.appendChild(option);
  });

  if ([...filter.options].some((option) => option.value === selectedValue)) {
    filter.value = selectedValue;
  }
}

export function renderFeedback() {
  const filterValue = document.getElementById("class-filter").value;

  const visibleRecords =
    filterValue === "all"
      ? [...currentRecords]
      : currentRecords.filter(
          (record) => record.turma_code === filterValue
        );

  const list = document.getElementById("feedback-list");

  list.replaceChildren();

  visibleRecords
    .sort(
      (a, b) =>
        new Date(b.created_at) - new Date(a.created_at)
    )
    .forEach((record) => {
      list.appendChild(createFeedbackCard(record));
    });

  document.getElementById("teacher-empty-state").style.display =
    visibleRecords.length ? "none" : "block";
}

export function createDataHandler() {
  return {
    onDataChanged(data) {
      currentRecords = data.filter(
        (record) => record.type === "difficulty"
      );

      updateTeacherStats(currentRecords);
      refreshFilter(currentRecords);
      renderFeedback();
    }
  };
}

export function setupTeacher() {
  document
    .getElementById("class-filter")
    .addEventListener("change", renderFeedback);
}
