import test from 'node:test';
import assert from 'node:assert/strict';
import {dimensions,evaluate} from '../server/model.js';
import {questions} from '../server/questions.js';
import {VERSION,profiles,newSession,submitAssessment,computeResult} from '../server/assessment.js';
import {handleApi} from '../server/handler.js';

const answers=n=>Object.fromEntries(questions.map(q=>[q.id,n]));
const payload=(a=answers(0),extra={})=>({version:VERSION,role:0,answers:a,...extra});

test('36 original questions, 180 choices, exactly one binding each',()=>{
 assert.equal(questions.length,36);assert(questions.every(q=>q.options.length===5));
 const ids=dimensions.flatMap(d=>d.ids);assert.equal(ids.length,36);assert.deepEqual([...ids].sort((a,b)=>a-b),questions.map(q=>q.id));
 assert.deepEqual(dimensions.map(d=>d.ids.length),[5,4,4,4,5,4,4,6]);
 assert.equal(new Set(profiles.map(p=>p.color)).size,8);assert.equal(new Set(profiles.map(p=>p.name)).size,8);
});
test('all five bands are normalized correctly across unequal question counts',()=>{
 for(const [choice,value] of [[0,10],[1,8],[2,5],[3,2],[4,0]])assert(evaluate(answers(choice)).every(s=>s.value===value));
 // A four-question dimension has normalized values 5, 6.25, 10, 11.25, 15, 16.25.
 for(const [points,value] of [[[1,1,1,1],2],[[2,1,1,1],5],[[2,2,2,2],5],[[3,2,2,2],8],[[3,3,3,3],8],[[4,3,3,3],10]]){const a=answers(2);dimensions[1].ids.forEach((id,i)=>a[id]=4-points[i]);assert.equal(evaluate(a)[1].value,value);}
});
test('each primary animal can be reached without conflicts',async()=>{
 for(let i=0;i<8;i++){const a=answers(2);dimensions[i].ids.forEach(id=>a[id]=0);const r=await submitAssessment(payload(a));assert.equal(r.status,200);assert.equal(r.primary,i);assert.equal(r.mode,'single');assert.deepEqual(r.high,[i]);}
});
test('ties preserve composite representation and all zero remains exploratory',()=>{
 const max=computeResult(answers(0));assert.equal(max.mode,'composite');assert.equal(max.primary,null);assert.equal(max.top.length,8);
 const zero=computeResult(answers(4));assert.equal(zero.mode,'explore');assert.equal(zero.primary,null);assert(zero.scores.every(s=>s.value===0));
 const a=answers(2);dimensions[0].ids.forEach(id=>a[id]=0);dimensions[4].ids.forEach(id=>a[id]=0);const r=computeResult(a);assert.deepEqual(r.top,[0,4]);assert.equal(r.primary,null);
});
test('contradiction requires explicit confirmation without changing scores',async()=>{
 const a=answers(0);a[4]=4;const warning=await submitAssessment(payload(a));assert.equal(warning.status,409);assert.equal(warning.code,'REVIEW_RECOMMENDED');assert.equal(warning.conflicts[0].dimension,'战略布道力');
 const accepted=await submitAssessment(payload(a,{confirmed:true}));assert.equal(accepted.status,200);assert.equal(accepted.scores[0].value,evaluate(a)[0].value);
});
test('reject missing, invalid, unknown questions, role, version, client-provided score',async()=>{
 const a=answers(0);delete a[3];assert.equal((await submitAssessment(payload(a))).code,'INCOMPLETE');
 assert.equal((await submitAssessment(payload({...answers(0),2:8}))).status,400);
 assert.equal((await submitAssessment(payload({...answers(0),37:0}))).status,400);
 assert.equal((await submitAssessment(payload(answers(0),{role:9}))).code,'INVALID_ROLE');
 assert.equal((await submitAssessment(payload(answers(0),{version:'old'}))).code,'VERSION_CHANGED');
 const r=await submitAssessment(payload(answers(4),{scores:[10,10],primary:1}));assert(r.scores.every(s=>s.value===0));assert.equal(r.primary,null);
});
test('same answers deterministically return same result, role never changes scores',async()=>{
 const a=answers(1);const one=await submitAssessment(payload(a)),two=await submitAssessment(payload(a));assert.equal(one.result_id,two.result_id);
 const other=await submitAssessment(payload(a,{role:4}));assert.deepEqual(one.scores,other.scores);
});
test('session order is a permutation and public profiles have no scoring bindings',()=>{
 const a=newSession(),b=newSession();assert.equal(a.order.length,36);assert.equal(new Set(a.order).size,36);assert.notEqual(a.session_id,b.session_id);assert(a.profiles.every(p=>!('ids' in p)));assert(a.questions.every(q=>!('dimension' in q)&&!('points' in q)));
});
test('HTTP API rejects malformed, cross-origin and large requests',async()=>{
 const endpoint='https://example.test/api/assessment/submit';
 assert.equal((await handleApi(new Request(endpoint,{method:'POST',body:'invalid'}))).status,400);
 assert.equal((await handleApi(new Request(endpoint,{method:'POST',body:'null'}))).status,400);
 assert.equal((await handleApi(new Request(endpoint,{method:'POST',headers:{Origin:'https://other.test'},body:'{}'}))).status,403);
 assert.equal((await handleApi(new Request(endpoint,{method:'POST',body:' '.repeat(32769)}))).status,413);
 const r=await handleApi(new Request(endpoint,{method:'POST',body:JSON.stringify(payload())}));assert.equal(r.status,200);assert.equal(r.headers.get('cache-control'),'no-store');
});
