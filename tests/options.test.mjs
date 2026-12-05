import test from 'node:test';
import assert from 'node:assert/strict';
import {questions} from '../server/questions.js';
import {newSession} from '../server/assessment.js';
import {isOptionOrder,makeOptionOrder,orderedOptions} from '../web/assets/options.js';

test('every session assigns a valid independent option permutation to every original question',()=>{
 const session=newSession();assert.equal(Object.keys(session.option_order).length,36);
 for(const q of session.questions){assert(isOptionOrder(session.option_order[q.id]));const displayed=orderedOptions(q,session.option_order[q.id]);assert.deepEqual(displayed.map(o=>o.label),['A','B','C','D','E']);assert.deepEqual(displayed.map(o=>o.answer).sort(),[0,1,2,3,4]);for(const o of displayed)assert.equal(o.text,q.options[o.answer]);}
});
test('all 120 display permutations preserve all five canonical option identities and texts',()=>{
 const permutations=a=>a.length?a.flatMap((v,i)=>permutations(a.filter((_,j)=>j!==i)).map(p=>[v,...p])):[[]];
 const orders=permutations([0,1,2,3,4]);assert.equal(orders.length,120);
 for(const q of questions)for(const order of orders){const shown=orderedOptions(q,order);for(let id=0;id<5;id++){const selected=shown.find(o=>o.answer===id);assert.equal(selected.text,q.options[id]);assert.equal(selected.label,'ABCDE'[order.indexOf(id)]);assert.equal(order[selected.position],id);}}
});
test('legacy-round migration only creates valid orders and invalid orders are rejected',()=>{
 for(let i=0;i<100;i++)assert(isOptionOrder(makeOptionOrder()));
 for(const bad of [null,undefined,[0,1,2,3],[0,1,2,3,3],[0,1,2,3,5],['0',1,2,3,4],{}]){assert.equal(isOptionOrder(bad),false);assert.throws(()=>orderedOptions(questions[0],bad));}
});
