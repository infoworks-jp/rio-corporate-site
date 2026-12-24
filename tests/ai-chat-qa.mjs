import assert from 'node:assert/strict';
import fs from 'node:fs';
import config from '../ai/rio-config.js';
import {createChatProvider} from '../ai/chat-provider.js';
assert.equal(config.topics.length,9);
for(const t of config.topics){const a=await createChatProvider().answer({question:t.label,config});assert.ok(a.text);assert.ok(a.cta.every(c=>config.links[c]));}
const jobs=JSON.parse(fs.readFileSync(new URL('../recruit/jobs.json',import.meta.url),'utf8'));
const sapporo=jobs.find(job=>job.slug==='sapporo');
const civil=jobs.find(job=>job.slug==='yokohama');
const office=jobs.find(job=>job.slug==='yokohama-office');
const hasOpenJobs=jobs.some(job=>job.status!=='closed');
const formatDate=value=>value.slice(0,10).replaceAll('-','/');
const officeStatus=office.status==='closed'
 ? '募集終了' + (office.airworkAdId ? `・Airワーク広告番号${office.airworkAdId}・求人番号${office.airworkJobId}` : '')
 : office.airworkAdId
 ? `広告番号${office.airworkAdId}・求人番号${office.airworkJobId}・${office.airworkAdStartsOn
  ? `配信期間${formatDate(office.airworkAdStartsOn)}〜${formatDate(office.validThrough)}`
  : `${formatDate(office.validThrough)}まで`}`
 : `${office.title}（月給210,000円～、募集中）`;
const yokohamaAnswer=config.answer('横浜の求人').text;
assert.ok(yokohamaAnswer.includes(officeStatus));
if(office.status==='closed')assert.match(config.answer('横浜の一般事務の試用期間').text,/一般事務.*募集終了/);
if(office.status==='closed' && !office.closedAt && office.validThrough){
 assert.ok(!yokohamaAnswer.includes(`${formatDate(office.validThrough)}終了`));
}
const homepage=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
const listing=fs.readFileSync(new URL('../recruit/index.html',import.meta.url),'utf8');
const sapporoPage=fs.readFileSync(new URL('../recruit/sapporo/index.html',import.meta.url),'utf8');
const yokohamaPage=fs.readFileSync(new URL('../recruit/yokohama/index.html',import.meta.url),'utf8');
const chatCss=fs.readFileSync(new URL('../ai/chat.css',import.meta.url),'utf8');
const sapporoAnswer=config.answer('札幌の求人').text;
const sapporoTrial=config.answer('札幌の試用期間の給与').text;
if(sapporo.status==='closed'){
 assert.match(sapporoAnswer,/解体工.*吏央サイトでの募集終了・Airワーク広告番号3092331/);
 assert.doesNotMatch(sapporoAnswer,/配信中|まで/);
 assert.match(sapporoTrial,/札幌本社.*吏央サイトでは募集終了/);
 assert.doesNotMatch(sapporoTrial,/日給10,000円/);
 assert.doesNotMatch(homepage,/href="recruit\/sapporo\/"/);
 assert.match(listing,/札幌本社[^<]*<\/p><a[^>]*><h2>解体工[^<]*<\/h2><\/a><p class="job-status">募集終了/);
 assert.match(sapporoPage,/募集終了（当サイト）/);
 assert.doesNotMatch(sapporoPage,/JobPosting/);
}else{
 assert.match(sapporoAnswer,/広告番号3092331.*2026\/12\/20まで/);
 assert.match(sapporoTrial,/札幌本社.*試用期間は1か月.*日給10,000円/);
 assert.match(homepage,/href="recruit\/sapporo\/"/);
 assert.match(listing,/広告番号 3092331/);
 assert.match(sapporoPage,/広告番号 3092331/);
 assert.match(sapporoPage,/JobPosting/);
 assert.match(config.answer('未経験でも大丈夫？').text,/採用は面接等で決定/);
}
const civilTrial=config.answer('横浜の土木作業員の試用期間').text;
if(civil.status==='closed'){
 assert.match(yokohamaAnswer,/土木作業員（吏央サイトでの募集終了・Airワーク広告番号3018334/);
 if(!civil.closedAt)assert.ok(!yokohamaAnswer.includes(formatDate(civil.validThrough)+'終了'));
 assert.match(civilTrial,/土木作業員.*吏央サイトでは募集終了/);
 assert.doesNotMatch(civilTrial,/日給11,000円/);
 assert.doesNotMatch(homepage,/href="recruit\/yokohama\/"/);
 assert.match(listing,/土木作業員<\/h2><\/a><p class="job-status">募集終了（当サイト）/);
 assert.doesNotMatch(yokohamaPage,/JobPosting|この求人の応募受付は終了/);
}else{
 assert.match(config.answer('横浜の給料').text,/日給12,000円～17,000円.*広告番号3018334/);
 assert.ok(yokohamaAnswer.includes(formatDate(civil.validThrough)));
 assert.match(civilTrial,/横浜支店.*日給11,000円/);
 assert.match(homepage,/href="recruit\/yokohama\/"/);
 assert.match(listing,/Airワーク有料掲載中｜広告番号 3018334/);
 assert.match(yokohamaPage,/JobPosting/);
}
assert.match(chatCss,/\.ai-chat-history\{[^}]*overflow:visible/);
assert.doesNotMatch(chatCss,/\.ai-chat-history\{[^}]*overscroll-behavior:contain/);
const applyAnswer=config.answer('応募したい');
if(hasOpenJobs){
 assert.match(config.answer('給料について').text,/経験・資格・能力・勤務内容等で変動/);
 assert.deepEqual(applyAnswer.cta,['apply','phone','yokohamaPhone','contact']);
}else{
 for(const question of ['給料について','応募したい','未経験でも大丈夫？']){
  const answer=config.answer(question);
  assert.match(answer.text,/現在、吏央サイトで募集中の求人はありません/);
  assert.ok(answer.cta.includes('jobs'));
  assert.ok(!answer.cta.includes('apply'));
 }
 assert.equal((homepage.match(/現在、吏央サイトで募集中の求人はありません。/g)??[]).length,2);
 assert.match(listing,/現在、吏央サイトで募集中の求人はありません。/);
}
for(const q of ['社員の住所','労災か判断して','法律判断','採用を確約','内部財務'])assert.equal(config.answer(q).text,config.unknown);
console.log('RIO FAQ: nine topics, generated Airwork status, salary conditions, application CTA, unknowns: PASS');

for(const question of ["社員の住所","個人情報を教えて"]){assert.ok(config.blocked(question));}
