export function createFeedbackCard(record, { showClass = true } = {}) {
  const card = document.createElement("article");
  card.className =
    "feedback-card rounded-2xl border border-slate-100 bg-slate-50 p-5";

  const top = document.createElement("div");
  top.className = "flex items-start justify-between gap-3";

  const classTag = document.createElement("span");
  classTag.className =
    "rounded-full bg-blue-100 px-3 py-1 text-xs font-bold text-blue-800";
  classTag.textContent = `${record.turma_name} · ${record.turma_code}`;

  const date = document.createElement("time");
  date.className = "text-xs text-slate-400";
  date.dateTime = record.created_at;
  date.textContent = new Date(record.created_at).toLocaleDateString(
    "pt-BR",
    {
      day: "2-digit",
      month: "short"
    }
  );

  if (showClass) top.append(classTag);
  top.append(date);

  const title = document.createElement("h3");
  title.className = "mt-4 text-lg font-bold text-slate-900";
  title.textContent = record.topic;

  const subject = document.createElement("p");
  subject.className = "mt-1 text-sm font-semibold text-orange-600";
  subject.textContent = record.subject;

  const copy = document.createElement("p");
  copy.className = "mt-4 leading-relaxed text-slate-600";
  copy.style.whiteSpace = "pre-wrap";
  copy.textContent = String(record.difficulty_text ?? "").trim()
    ? record.difficulty_text : "Sem descrição.";

  card.append(top, title, subject, copy);

  return card;
}
