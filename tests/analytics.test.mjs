import {test} from 'node:test';import assert from 'node:assert/strict';import vm from 'node:vm';import fs from 'node:fs';
const script=['../site-analytics.js','../public/site-analytics.js','../dist/site-analytics.js','./site-analytics.js'].map(p=>new URL(p,import.meta.url)).find(p=>fs.existsSync(p));
const code=fs.readFileSync(script,'utf8');
function visit({choice,host='example.com',framed=false,noStorage=false}={}){
 const all=[],cookies=[];let saved=choice;const listeners={},documentListeners={};
 class Element{constructor(tag){this.tagName=tag;this.children=[];this.dataset={};this.style={};all.push(this)}append(...items){for(const i of items){this.children.push(i);i.parent=this}}setAttribute(k,v){this[k]=v}getAttribute(k){return this[k]??null}closest(selector){assert.equal(selector,'a[href]');return this.tagName==='a'&&this.href?this:this.parent?.closest(selector)}remove(){this.removed=true;this.parent.children=this.parent.children.filter(i=>i!==this)}focus(){} }
 const doc={currentScript:{dataset:{gaId:'G-TEST123456',gaHosts:'example.com'}},documentElement:{lang:'ja'},referrer:'https://search.example/?email=secret#private',createElement:t=>new Element(t),getElementById:id=>all.find(e=>e.id===id&&!e.removed)};
 doc.head=new Element('head');doc.body=new Element('body');doc.addEventListener=(name,handler)=>{(documentListeners[name]??=[]).push(handler)};Object.defineProperty(doc,'cookie',{get:()=> '_ga=123; _ga_TEST123456=456; app_session=preserve',set:v=>cookies.push(v)});
 const ctx={document:doc,location:{hostname:host,href:'https://'+host+'/contact/?email=private@example.com#secret',pathname:'/contact/'},localStorage:{getItem(){if(noStorage)throw Error('blocked');return saved},setItem(k,v){if(noStorage)throw Error('blocked');saved=v}},URL,Date,console};ctx.window=ctx;ctx.top=framed?{}:ctx;ctx.addEventListener=(n,f)=>listeners[n]=f;vm.createContext(ctx);vm.runInContext(code,ctx);
 const events=()=>Array.from(ctx.dataLayer||[],args=>Array.from(args));const scripts=()=>doc.head.children.filter(e=>e.tagName==='script');const choose=value=>{const panel=doc.getElementById('site-analytics-notice');assert.ok(panel);panel.children.find(e=>e.tagName==='button'&&(value==='accepted'?e.dataset.accept!==undefined:e.dataset.accept===undefined)).onclick()};
 const anchor=href=>{const a=doc.createElement('a');a.setAttribute('href',href);doc.body.append(a);return a};
 const click=(target,defaultPrevented=false)=>{const event={target,defaultPrevented,preventDefault(){this.defaultPrevented=true}};for(const handler of documentListeners.click||[])handler(event);return event};
 return {ctx,doc,scripts,events,choose,cookies,listeners,anchor,click,rerun:()=>vm.runInContext(code,ctx),saved:()=>saved};
}
test('first visit sends nothing before consent, rejection persists',()=>{const v=visit();assert.equal(v.scripts().length,0);assert.equal(v.events().length,0);v.choose('declined');assert.equal(v.scripts().length,0);assert.equal(v.saved(),'declined');assert.equal(v.ctx['ga-disable-G-TEST123456'],true);assert.ok(v.cookies.every(c=>!c.startsWith('app_session=')));});
test('permission loads correct tag once and strips private URL parameters',()=>{const v=visit();v.choose('accepted');assert.equal(v.scripts().length,1);assert.match(v.scripts()[0].src,/id=G-TEST123456$/);const e=v.events().find(e=>e[0]==='config');assert.equal(e[1],'G-TEST123456');assert.equal(e[2].page_location,'https://example.com/contact/');assert.equal(e[2].page_referrer,'https://search.example/');assert.equal(e[2].allow_google_signals,false);assert.ok(!JSON.stringify(v.events()).includes('private@example.com'));});
test('saved permission applies, withdrawal disables and reacceptance updates consent',()=>{const v=visit({choice:'accepted'});assert.equal(v.scripts().length,1);v.doc.getElementById('site-analytics-settings').onclick();v.choose('declined');assert.equal(v.ctx['ga-disable-G-TEST123456'],true);assert.ok(v.events().some(e=>e[0]==='consent'&&e[1]==='update'&&e[2].analytics_storage==='denied'));v.doc.getElementById('site-analytics-settings').onclick();v.choose('accepted');assert.equal(v.scripts().length,1);assert.ok(v.events().some(e=>e[0]==='consent'&&e[1]==='update'&&e[2].analytics_storage==='granted'));});
test('saved rejection survives navigation and can be changed',()=>{const v=visit({choice:'declined'});assert.equal(v.scripts().length,0);assert.equal(v.doc.getElementById('site-analytics-notice'),undefined);v.doc.getElementById('site-analytics-settings').onclick();v.choose('accepted');assert.equal(v.scripts().length,1);});
test('local previews, foreign hosts and iframes never collect',()=>{for(const options of [{host:'localhost'},{host:'attacker.example'},{framed:true}]){const v=visit(options);assert.equal(v.scripts().length,0);assert.equal(v.doc.getElementById('site-analytics-notice'),undefined);}});
test('blocked storage does not prevent page use or explicit visit consent',()=>{const v=visit({noStorage:true});assert.equal(v.scripts().length,0);v.choose('accepted');assert.equal(v.scripts().length,1);});
test('dynamic nested phone, email and Maps clicks send only safe click types after consent',()=>{
 const v=visit();
 const phone=v.anchor('tel:+819012345678'),mail=v.anchor('mailto:private@example.com?subject=secret'),map=v.anchor('https://www.google.com/maps/search/?api=1&query=private-address');
 const nested=v.doc.createElement('span');phone.append(nested);
 const hrefs=[phone.href,mail.href,map.href];
 for(const a of [nested,mail,map])assert.equal(v.click(a).defaultPrevented,false);
 assert.equal(v.events().length,0);
 v.choose('accepted');
 for(const a of [nested,mail,map])assert.equal(v.click(a).defaultPrevented,false);
 const e=v.events().filter(e=>e[0]==='event');
 assert.equal(e.length,3);
 assert.deepEqual(e.map(e=>[e[1],e[2].contact_method]),[['contact_click','phone'],['contact_click','email'],['map_click',undefined]]);
 for(const event of e){assert.equal(event[2].send_to,'G-TEST123456');assert.equal(event[2].page_location,'https://example.com/contact/');assert.equal(event[2].page_referrer,'https://search.example/');assert.deepEqual(Object.keys(event[2]).sort(),(event[1]==='contact_click'?['contact_method','page_location','page_referrer','send_to']:['page_location','page_referrer','send_to']).sort());}
 assert.doesNotMatch(JSON.stringify(e),/private|secret|9012345678|query|subject/);
 assert.deepEqual([phone.href,mail.href,map.href],hrefs);
});
test('rejection, withdrawal and cross-tab removal stop clicks; reacceptance never doubles listeners',()=>{
 const v=visit({choice:'declined'}),phone=v.anchor('tel:0111234567');
 const count=()=>v.events().filter(e=>e[0]==='event').length;
 v.click(phone);assert.equal(count(),0);
 v.doc.getElementById('site-analytics-settings').onclick();v.choose('accepted');v.rerun();v.click(phone);assert.equal(count(),1);
 v.doc.getElementById('site-analytics-settings').onclick();v.choose('declined');v.click(phone);assert.equal(count(),1);
 v.doc.getElementById('site-analytics-settings').onclick();v.choose('accepted');v.click(phone);assert.equal(count(),2);
 v.listeners.storage({key:'site-analytics-consent-v1',newValue:null});v.click(phone);assert.equal(count(),2);
 v.listeners.storage({key:'site-analytics-consent-v1',newValue:'accepted'});v.click(phone);assert.equal(count(),3);assert.equal(v.scripts().length,1);
});
test('clicks work with blocked storage only for the consented visit; unrelated and cancelled clicks are ignored',()=>{
 const v=visit({noStorage:true});const phone=v.anchor('tel:0111234567');v.click(phone);assert.equal(v.events().length,0);v.choose('accepted');v.click(phone);
 for(const href of ['https://example.com/other/?email=private','https://attacker.example/maps/','https://www.google.com.attacker.example/maps/','https://www.google.com/search?q=maps','javascript:alert(1)'])v.click(v.anchor(href));
 v.click(phone,true);v.click(v.doc.createElement('button'));
 assert.equal(v.events().filter(e=>e[0]==='event').length,1);
 v.doc.getElementById('site-analytics-settings').onclick();v.choose('declined');v.click(phone);assert.equal(v.events().filter(e=>e[0]==='event').length,1);
});
