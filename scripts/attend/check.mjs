// Replays the recorded rounds of messages with the Python of the browser. Run: node scripts/attend/check.mjs
// demo/attend runs the project's own rules in Pyodide. The same rules under ordinary Python wrote
// answers.json (build.py), so any difference between the two would show here.
import fs from 'node:fs';import assert from 'node:assert/strict';import {python as start,root} from '../python.mjs';
const json=p=>JSON.parse(fs.readFileSync(root+p,'utf8')),python=await start('demo/attend/app.zip');
const main=python.runPython('run.main'),ask=(messages,people,confirmed=[])=>JSON.parse(main(JSON.stringify({messages,people,month:10,year:2026,confirmed})));
const recorded=json('scripts/attend/answers.json'),first=json('demo/attend/data/ban-dau.json');let same=0,messages=0,rows=0;const errors=[];
for(const [batch,answer] of recorded.rounds){const got=ask(batch,recorded.people);try{assert.deepEqual(got,answer);same++}catch{errors.push(batch.map(m=>m.body).join(' / ').slice(0,160))}messages+=batch.length;rows+=answer.rows.length}
// The first view, a name chosen by a person, and the five sheets of the Excel file.
assert.deepEqual(ask(first.messages,first.people),first.answer,'the first view differs');
// An answer of an AI with one mistake: the browser gives what was worked out beforehand, and nothing wrong is counted.
for(const [mistake,list] of Object.entries(first.trials))for(const [turn,wanted] of list.entries()){const got=JSON.parse(main(JSON.stringify({messages:first.messages,people:first.people,month:10,year:2026,mistake,turn})));assert.deepEqual(got,wanted,mistake+' '+turn);assert.equal(got.leaked,false)}
const waiting=first.answer.rows.filter(r=>r.group==='unresolved');assert.equal(waiting.length,2);
const chosen=ask(first.messages,first.people,[{key:waiting[1].key,group:'official',employee:'NV001'}]).rows.find(r=>r.key===waiting[1].key);
assert.equal(chosen.state,'confirmed');assert.equal(chosen.name,'Nguyễn Minh Quân');
const clash=ask(first.messages,first.people,[{key:waiting[0].key,group:'official',employee:'NV001'}]).rows.find(r=>r.key===waiting[0].key);
assert.equal(clash.state,'pending','two rows for one person on one day must keep waiting');
const [bytes,sheets]=python.runPython('from pyodide.ffi import to_js\nout, sheets = run.workbook()\nto_js((out, run.json.dumps(sheets, ensure_ascii=False)))');
assert.deepEqual(JSON.parse(sheets).map(s=>s.name),['1_TIN_NHAN_GOC','2_CHAM_CONG','3_TONG_KET','4_CAN_KIEM_TRA','5_CTV']);assert(bytes.length>10000);
if(errors.length){console.error(errors.slice(0,8).join('\n'));process.exitCode=1}
console.log(`${same}/${recorded.rounds.length} rounds alike (${messages} messages, ${rows} rows); the Excel file has 5 sheets, ${bytes.length} bytes`);
process.exit();
