import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import worker from '../public/_worker.js';

const store = new Map();
const origin = "https://alreadybuild.com";
const api = "/api/interest/fliptrack";
const env = { AB_KV: { get: async k=>store.get(k), put: async (k,v,o) => {
  assert.equal(o.expirationTtl, 2592000);
  store.set(k,JSON.parse(v));
} } };
const call = (route, options={}, context=env) =>
  worker.fetch(new Request(origin+route, options),context);
const post = (entry, from=origin, ctx=env) => call(api,{method:'POST',
  headers: {origin:from,'content-type':'application/json'}, body: JSON.stringify(entry)},ctx);
const item = { id: crypto.randomUUID(), source:'instagram', creative:'ft01a', path:'case', budget:'99' };
assert.deepEqual(await (await call(api,{},{})).json(),{open:false});
assert.equal((await post(item,origin,{})).status,503);
assert.equal((await post(item,origin,{AB_KV:{put:()=>{throw Error()}}})).status,503);
assert.equal((await post(item,"https://example.org")).status,403);
assert.equal((await post({...item, id:"x".repeat(800)})).status,413);
assert.equal((await call(api,{method:'DELETE'})).status,405);
for (const obj of [null,{}, {...item,name:"hidden"},{...item,path:"pass"},
    {...item,id:"bad"},{...item,budget:"0"},{...item,creative:"X"},{...item,source:"other"}])
  assert.equal((await post(obj)).status,400);
assert.equal(store.size,0);
for (let n=0;n<2;n++) assert.deepEqual(await (await post(item)).json(),{saved:true});
assert.equal(store.size,1);
for (const path of ['buy','case','build','pass'])
  assert.equal((await post({...item,id:crypto.randomUUID(),path,budget:path==="pass"?"0":"199"})).status,200);
assert.equal(store.size,5);
assert.deepEqual(await (await call(api)).json(),{open:true});
assert.equal((await call('/api/price-votes?project=existing')).status,200);
assert.equal((await call('/another',{}, {ASSETS:{fetch:()=>new Response("asset")}})).status,200);

const html=readFileSync(new URL('../public/projects/fliptrack/index.html',import.meta.url),'utf8');
assert.doesNotMatch(html, /data-inquiry|inquiry-widget|Pre-order|api\/orders|type="email"|href="\/(?:\?|")/i);
assert.match(html, /https:\/\/github.com\/griffotron\/FlipTrack/);
assert.match(html, /https:\/\/youtu.be\/t78lDbjub_c/);
assert.match(html, /hypothetical fee/);
assert.match(html, /With fees, tax and shipping/);
const script=html.split('<script>')[1].split('</script>')[0];
const render = async (ctx,search) => {
  const nodes={};
  const el=id=>nodes[id]??={style:{setProperty(){}},setAttribute(k,v){this[k]=v},
    classList:{toggle(){}},children:[],appendChild(n){this.children.push(n)},hidden:true};
  const document={getElementById:el,createElement:()=>el(Math.random())};
  await vm.runInNewContext(script,{URLSearchParams,document,crypto,location:{search,protocol:'https:'},
    fetch:(url,init)=>call(url,{...init, headers:{...init.headers,origin}},ctx)});
  return el;
};
const closed=await render({},'');
assert.equal(closed('survey').hidden,true);
assert.match(closed('response').textContent,/closed/);
const el=await render(env,'?utm_source=youtube&utm_content=ft01b');
assert.equal(el('board').children.length,261);
assert.equal(el('survey').hidden,false);
el('message').value='PANDA';
el('demo').onsubmit({preventDefault(){}});
assert.equal(el('board')['aria-label'],'Display reads PANDA');
el('path').value='build';
el('path').onchange();
assert.equal(el('fee').hidden,false);
el('budget').value='149';
await el('survey').onsubmit({preventDefault(){}});
assert.equal(store.size,6);
const saved=[...store.values()].at(-1);
assert.equal(saved.creative,'ft01b');
assert.equal(saved.source,'youtube');
assert.equal(saved.budget,'149');
assert(!JSON.stringify(saved).includes('PANDA'));
assert.equal(el('survey').hidden,true);
for (const creative of ['ft01a','ft01b']) {
  const page = await render(env,'?utm_source=facebook&utm_content='+creative+'&fbclid=discard-me');
  const before = store.size;
  page('path').value='case';
  page('path').onchange();
  page('budget').value='199';
  await page('survey').onsubmit({preventDefault(){}});
  assert.equal(store.size,before+1);
  const response=[...store.values()].at(-1);
  assert.equal(response.source,'facebook');
  assert.equal(response.creative,creative);
  assert.deepEqual(Object.keys(response).sort(),['budget','creative','date','path','source']);
  assert(!JSON.stringify(response).includes('discard-me'));
}
const fallback=await render(env,'?utm_source=unlisted&utm_content=unlisted');
fallback('path').value='pass';
fallback('path').onchange();
await fallback('survey').onsubmit({preventDefault(){}});
const untagged=[...store.values()].at(-1);
assert.equal(untagged.source,'direct');
assert.equal(untagged.creative,'none');
assert.equal(untagged.budget,'0');
console.log('Interest tests passed. Closed state, private choices, attribution, deduped retry, display and existing routes verified.');
