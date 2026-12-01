import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
class Element {
  constructor(){this.children=[];this.style={};this.attributes={};this.value='all';this.textContent='';this.handlers={};}
  append(...els){this.children.push(...els);}
  appendChild(el){this.append(el);}
  replaceChildren(){this.children=[];}
  setAttribute(k,v){this.attributes[k]=v;}
  addEventListener(k,v){this.handlers[k]=v;}
  set innerHTML(value){this.children=[];const all=new Element();all.value='all';this.append(all);this.value='all';}
  get options(){return this.children;}
}
const elements=Object.fromEntries(['class-filter','stat-total','stat-topics','stat-topic','chart-title','feedback-list','teacher-empty-state'].map(id=>[id,new Element()]));
globalThis.document={getElementById:id=>elements[id],createElement:()=>new Element()};
const cardSource=await readFile(new URL('../js/components/feedbackCard.js',import.meta.url),'utf8');
const card=await import('data:text/javascript;base64,'+Buffer.from(cardSource).toString('base64'));
globalThis.card=card.createFeedbackCard;
let source=await readFile(new URL('../js/pages/teacher.js',import.meta.url),'utf8');
source=source.replace(/^import .*;\r?\n/gm,'');
source='const createFeedbackCard=globalThis.card; const turmaNameFromCode=code=>"Turma "+code;\n'+source;
const teacher=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
const make=(topic,code='363',subject='Programming',text='')=>({type:'difficulty',turma_code:code,turma_name:'Turma '+code,subject,topic,difficulty_text:text,created_at:'2026-12-01'});
const records=['Estrutura For',' Estrutura   FOR ','do/while','if e else','Outro assunto'].map(t=>make(t));
const snapshot=JSON.stringify(records);
const handler=teacher.createDataHandler();teacher.setupTeacher();handler.onDataChanged(records);
assert.deepEqual(teacher.groupDifficulties(records).map(g=>g.records.length),[2,1,1,1]);
assert.equal(elements['stat-total'].textContent,5);assert.equal(elements['stat-topics'].textContent,4);assert.match(elements['stat-topic'].textContent,/Estrutura For/);
assert.equal(elements['feedback-list'].children.length,4);
assert.equal(JSON.stringify(records),snapshot);
console.log('PASS: turma 363, four bars 2/1/1/1, five reports, leading topic, no mutations');
const more=[...records,make('Estrutura For','777'),make('Estrutura For','777','Math')];
handler.onDataChanged(more);
assert.equal(elements['stat-total'].textContent,7);assert.equal(elements['stat-topics'].textContent,5);
assert.equal(teacher.groupDifficulties(more)[0].records.length,3);
elements['class-filter'].value='777';elements['class-filter'].handlers.change();
assert.equal(elements['stat-total'].textContent,2);assert.equal(elements['stat-topics'].textContent,2);assert.equal(elements['feedback-list'].children.length,2);
handler.onDataChanged([...more,make('if e else','363')]);assert.equal(elements['class-filter'].value,'777');assert.equal(elements['stat-total'].textContent,2);
console.log('PASS: all classes, separate disciplines, filter changes and selection retained on update');
handler.onDataChanged([]);assert.equal(elements['class-filter'].value,'all');assert.equal(elements['stat-total'].textContent,0);assert.equal(elements['stat-topics'].textContent,0);assert.equal(elements['feedback-list'].children.length,0);assert.equal(elements['teacher-empty-state'].style.display,'block');
const blank=card.createFeedbackCard(make('A'));assert.equal(blank.children[3].textContent,'Sem descri\u00e7\u00e3o.');
const original='  first\n second  ';assert.equal(card.createFeedbackCard(make('A','363','P',original)).children[3].textContent,original);
assert.equal(card.createFeedbackCard(make('A'),{showClass:false}).children[0].children.length,1);
assert.equal(blank.children[0].children.length,2);
assert.equal(teacher.groupDifficulties([{...make('A'),topic_id:1},{...make('A'),topic_id:2}]).length,2);
console.log('PASS: empty state, original descriptions, no empty quotes, class visibility and ID grouping');
