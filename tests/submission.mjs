import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
Object.defineProperty(globalThis, "navigator", { value: {}, configurable: true });
const values = new Map();
let failWrite = false;
globalThis.localStorage = {
  getItem: key => values.get(key) ?? null,
  setItem(key, value) {
    if (failWrite && key === 'estudanet_difficulties') throw new Error('Simulated write failure');
    values.set(key, value);
  },
  removeItem: key => values.delete(key)
};
const source = await readFile(new URL('../js/data/dataService.js', import.meta.url), 'utf8');
const load = suffix => import('data:text/javascript;base64,' + Buffer.from(source + '\n//' + suffix).toString('base64'));
let service = await load('first');
const input = { id: 1, type: 'difficulty', turma_code: '7A', subject: 'Logica de Programação', topic: ' Estrutura For', created_at: new Date().toISOString() };
assert.equal((await service.createDifficulty(input)).isOk, true);
assert.equal(service.getDifficulties()[0].difficulty_text, '');
assert.equal(service.hasSubmitted(input), true);
console.log('PASS 1: first submission without description');
service = await load('reload');
assert.equal((await service.createDifficulty({...input, topic: '  ESTRUTURA   for  ', difficulty_text: 'Outro texto'})).duplicate, true);
assert.equal(service.getDifficulties().length, 1);
assert.equal(service.getDifficulties()[0].topic, ' Estrutura For');
console.log('PASS 2: duplicate after reload, normalization, first record preserved');
assert.equal((await service.createDifficulty({...input, topic: 'if e else'})).isOk, true);
console.log('PASS 3: another topic');
localStorage.setItem('estudanet_student_id', 'another-identity');
assert.equal((await service.createDifficulty(input)).isOk, true);
assert.equal(service.getDifficulties().length, 3);
console.log('PASS 4: another identity in same class');
failWrite = true;
const retry = {...input, topic: 'do/while'};
const originalError = console.error;
console.error = () => {};
assert.equal((await service.createDifficulty(retry)).isOk, false);
console.error = originalError;
assert.equal(service.hasSubmitted(retry), false);
assert.equal(service.getDifficulties().length, 3);
failWrite = false;
assert.equal((await service.createDifficulty(retry)).isOk, true);
assert.equal(service.getDifficulties().length, 4);
console.log('PASS 5: retry after failed write');
for (const field of ['turma_code', 'subject', 'topic']) {
  assert.equal((await service.createDifficulty({...input, [field]: '   '})).isOk, false);
}
assert.equal((await service.createDifficulty({...input, subject: 'Outra disciplina'})).isOk, true);
assert.equal((await service.createDifficulty({...input, turma_code: '7B'})).isOk, true);
console.log('PASS: required fields and independent class/subject');
// Exercise the form handlers with a minimal DOM, using the real data service.
function element(dataset = {}) {
  const classes = new Set();
  return { dataset, value: '', disabled: false, handlers: {}, children: [],
    classList: { add: (...xs) => xs.forEach(x => classes.add(x)), remove: (...xs) => xs.forEach(x => classes.delete(x)), toggle: (x,on) => on ? classes.add(x) : classes.delete(x) },
    addEventListener(name, fn) { this.handlers[name] = fn; },
    querySelector() { return this.children[0] ?? null; },
    appendChild(child) { this.children.push(child); child.remove = () => this.children.splice(this.children.indexOf(child), 1); }
  };
}
const subject = element({subject: 'Programming'});
const topics = [element({topic: ' Estrutura For'}), element({topic: 'if e else'})];
const ids = Object.fromEntries(['class-code-form','class-code','student-access-status','difficulty-form','difficulty-text','submit-difficulty-button'].map(id => [id,element()]));
globalThis.document = {
  getElementById: id => ids[id],
  querySelectorAll: selector => selector === '.subject-choice' ? [subject] : topics,
  createElement: () => element()
};
globalThis.window = { addEventListener() {} };
globalThis.testService = service;
let status = '';
globalThis.testStatus = (_id, text) => { status = text; };
let uiSource = await readFile(new URL('../js/pages/student.js', import.meta.url), 'utf8');
uiSource = uiSource.replace(/^import .*;\r?\n/gm, '');
uiSource = 'const {createDifficulty,hasSubmitted,normalizeChoice} = globalThis.testService; const showView = () => {}; const setStatus = globalThis.testStatus; const turmaNameFromCode = x => x;\n' + uiSource;
const ui = await import('data:text/javascript;base64,' + Buffer.from(uiSource).toString('base64'));
ui.setupStudentAccess(); ui.setupSubjectSelection(); ui.setupTopicSelection(); ui.setupDifficultyForm();
const event = {preventDefault() {}};
ids['class-code'].value = 'UI';
ids['class-code-form'].handlers.submit(event);
subject.handlers.click(); topics[0].handlers.click();
await ids['difficulty-form'].handlers.submit(event);
assert.equal(topics[0].disabled, true);
assert.equal(topics[0].children[0].textContent, 'J\u00e1 enviado');
assert.equal(topics[1].disabled, false);
assert.match(status, /sucesso/);
console.log('PASS UI: empty description accepted; saved topic marked and disabled; another topic available');
