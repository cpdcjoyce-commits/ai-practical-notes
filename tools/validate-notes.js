'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {validateNote}=require('../quality.js');
const root=path.resolve(__dirname,'..'),dir=path.join(root,'notes'),notes=[],seen=new Set(),topics=new Set(),errors=[];
for(const name of fs.readdirSync(dir).filter(x=>x.endsWith('.json')).sort()){
 try{
  const n=JSON.parse(fs.readFileSync(path.join(dir,name),'utf8'));
  const result=validateNote(n);
  if(!result.ok)throw Error(result.errors.join('；'));
  if(name!==n.id+'.json'||seen.has(n.id))throw Error('filename / duplicate ID');
  seen.add(n.id);
  if(n.topicKey){if(topics.has(n.topicKey))throw Error('duplicate topicKey: '+n.topicKey);topics.add(n.topicKey);}
  for(const b of n.blocks.filter(b=>b.type==='image')){
   const f=path.join(root,b.src);
   if(!fs.existsSync(f)||!fs.statSync(f).isFile()||!fs.realpathSync(f).startsWith(path.join(root,'assets')+path.sep))throw Error('missing or unsafe image: '+b.src);
  }
  notes.push(n);
 }catch(e){errors.push(name+': '+e.message)}
}
if(!process.argv.includes('--sources-only')){
 try{
  const raw=fs.readFileSync(path.join(root,'notes.js'),'utf8');
  const match=raw.match(/^\s*window\.AI_NOTES\s*=\s*([\s\S]*);\s*$/);
  if(!match)throw Error('index must contain a single JSON assignment');
  const actual=JSON.parse(match[1]);
  notes.sort((a,b)=>{const x=a.updatedDate||a.date,y=b.updatedDate||b.date;return x===y?(a.id<b.id?1:a.id>b.id?-1:0):(x<y?1:-1)});
  assert.deepStrictEqual(actual,notes,'notes.js differs from validated sources');
 }catch(e){errors.push('notes.js: '+e.message)}
}
if(errors.length){console.error(errors.join('\n'));process.exit(1)}
console.log('Quality schema verified: '+notes.length+' notes; '+(process.argv.includes('--sources-only')?'sources only':'index matches'));
