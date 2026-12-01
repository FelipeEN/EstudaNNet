import { createFeedbackCard } from "../components/feedbackCard.js";
import { turmaNameFromCode } from "../utils/helpers.js";

let currentRecords = [];


const label = value => String(value ?? "").trim().replace(/\s+/g, " ");
const identity = (id,text) => id != null && id !== "" ? ["id",String(id)] : ["text",label(text).toUpperCase()];
export function groupDifficulties(records) {
  const groups = new Map();
  records.forEach(record => {
    const key = JSON.stringify([identity(record.subject_id,record.subject), identity(record.topic_id,record.topic)]);
    if (!groups.has(key)) groups.set(key, {topic:label(record.topic), subject:label(record.subject), records:[]});
    groups.get(key).records.push(record);
  });
  return [...groups.values()].sort((a,b) => b.records.length-a.records.length || a.topic.localeCompare(b.topic,"pt-BR") || a.subject.localeCompare(b.subject,"pt-BR"));
}
export function updateTeacherStats(records, groups=groupDifficulties(records)) {
  document.getElementById("stat-total").textContent=records.length;
  document.getElementById("stat-topics").textContent=groups.length;
  document.getElementById("stat-topic").textContent=groups.length ? groups[0].topic + " · " + groups[0].subject : "—";
}

export function refreshFilter(records) {
  const filter = document.getElementById("class-filter");
  const selectedValue = filter.value;

  const codes = [...new Set(
    records.map((record) => String(record.turma_code))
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
  } else {
    filter.value = "all";
  }
}


function node(tag,css,text) {
  const el=document.createElement(tag); el.className=css;
  if(text!==undefined) el.textContent=text;
  return el;
}
export function renderFeedback() {
  const filter=document.getElementById("class-filter").value;
  const records=currentRecords.filter(r=>filter==="all" || String(r.turma_code)===filter);
  const groups=groupDifficulties(records);
  updateTeacherStats(records,groups);
  const scope=filter==="all" ? "Todas as turmas" : turmaNameFromCode(filter)+" · "+filter;
  document.getElementById("chart-title").textContent="Dificuldades por assunto — "+scope;
  const list=document.getElementById("feedback-list"); list.replaceChildren();
  const max=groups[0]?.records.length || 1;
  groups.forEach(group=>{
    const item=node("li","difficulty-group");
    const heading=node("div","difficulty-heading");
    const names=node("div","difficulty-names");
    names.append(node("h3","font-bold text-slate-900",group.topic),node("p","text-sm font-semibold text-orange-600",group.subject));
    heading.append(names,node("p","difficulty-count",group.records.length+ (group.records.length===1?" relato":" relatos")));
    const track=node("div","difficulty-track");track.setAttribute("aria-hidden","true");
    const bar=node("div","difficulty-bar");bar.style.width=group.records.length/max*100+"%";track.append(bar);
    const details=node("details","difficulty-details");
    const summary=node("summary","font-semibold text-blue-700","Ver relatos");
    summary.setAttribute("aria-label","Ver relatos: "+group.topic+", "+group.subject);
    const cards=node("div","difficulty-records");
    [...group.records].sort((a,b)=>new Date(b.created_at)-new Date(a.created_at)).forEach(record=>cards.append(createFeedbackCard(record,{showClass:filter==="all"})));
    details.append(summary,cards);item.append(heading,track,details);list.append(item);
  });
  document.getElementById("teacher-empty-state").style.display=records.length?"none":"block";
}

export function createDataHandler() {
  return {
    onDataChanged(data) {
      currentRecords = data.filter(
        (record) => record.type === "difficulty"
      );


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
