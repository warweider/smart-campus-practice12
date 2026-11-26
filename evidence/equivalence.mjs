// Runs the Appsmith JS Object body (taken from the exported app JSON) and the code-based
// checkContract() on the same inputs and compares isAvailable + reasonCode.
import fs from 'node:fs';
import { checkContract } from '/tmp/contract.mjs';
const app = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const body = app.actionCollectionList[0].unpublishedCollection.body.replace('export default', 'return');
const Rules = new Function(body)();
const cases = [
  ['T1','700','60',false],['T2','630','60',false],['T3','700','60',true],['T4','700','0',false],
  ['T5','700','121',false],['T6','480','60',false],['T7','660','60',false],
  ['X1 120 min','800','120',false],['X2 abc','abc','60',false],['X3 -5','-5','60',false],
  ['X4 1e3','1e3','60',false],['X5 html','<b>x</b>','60',false],['X6 empty','','',false],
  ['X7 end>1440','1400','60',false],['X8 blocked+empty','','',true],['X9 blocked+0','700','0',true]];
const bookings = [{ start: 600, end: 660 }]; const snap = JSON.stringify(bookings);
let same = 0; const rows = [];
for (const [n,s,d,b] of cases) {
  const lc = Rules.evaluate(s, d, b);
  const code = checkContract({ start: s, duration: d, blocked: b }, 540, bookings);
  const eq = lc.isAvailable === code.isAvailable && lc.reasonCode === code.reasonCode; same += eq;
  rows.push(`${n.padEnd(18)} low-code=${lc.reasonCode.padEnd(16)} code=${code.reasonCode.padEnd(16)} ${eq ? 'SAME' : 'DIFF'}`);
}
console.log(rows.join('\n'));
console.log(`\n${same}/${cases.length} identical decisions; Appsmith BOOKINGS unchanged: ${JSON.stringify(Rules.BOOKINGS) === snap}; code bookings unchanged: ${JSON.stringify(bookings) === snap}`);
