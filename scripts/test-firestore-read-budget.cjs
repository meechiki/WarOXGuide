const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const ts=require(process.cwd()+'/node_modules/typescript');
const src=fs.readFileSync('lib/firebaseCatalog.ts','utf8')+'\nexport const test={confirmedRead,refreshCatalog,gameRecord,readSite};';
let calls=[], docs=[{id:'BG001',data:()=>({id:'BG001',name:'One'})}], versionDocs=[];
const meta={fromCache:false,hasPendingWrites:false};
const firestore={
 getFirestore:()=>({}), collection:(_db,name)=>({name}),doc:(_db,name,id)=>({name,id}),query:(target,...filters)=>({...target,filters}),
 orderBy:(...args)=>({type:'order',args}), limit:(n)=>({type:'limit',n}),where:(...args)=>({type:'where',args}),
 Timestamp:class {constructor(seconds,nanoseconds){Object.assign(this,{seconds,nanoseconds})}},
 onSnapshot(target,_opts,next){calls.push(target);let stopped=false;queueMicrotask(()=>{if(stopped)return;
  let selected=target.filters?.some(f=>f.type==='limit')?versionDocs:docs;
  if(target.filters?.some(f=>f.type==='where'))selected=docs.filter(d=>d.data().catalogUpdatedAt);
  next({metadata:meta,docs:selected,forEach:fn=>selected.forEach(fn),data:()=>({revision:1}),exists:()=>true});
 });return()=>{stopped=true;};}
};
const js=ts.transpileModule(src,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
const context={exports:{},require:(name)=>{
 if(name==='firebase/app')return{getApps:()=>[],initializeApp:()=>({})};
 if(name==='firebase/auth')return{getAuth:()=>({})};
 if(name==='firebase/firestore')return firestore;
 return {};
},setTimeout,clearTimeout,queueMicrotask,TextEncoder,Date,console};
vm.runInNewContext(js,context);
const {confirmedRead,refreshCatalog,gameRecord}=context.exports.test;
(async()=>{
 let stopped=0;
 const v=await confirmedRead((next)=>{queueMicrotask(()=>{next({metadata:{fromCache:true,hasPendingWrites:false},val:1});next({metadata:meta,val:2});});return()=>stopped++;});
 assert.equal(v.val,2);assert.equal(stopped,1);
 let rejected=false;try{await confirmedRead((_n,fail)=>{queueMicrotask(()=>fail(Object.assign(Error('denied'),{code:'permission-denied'})));return()=>stopped++;});}catch(e){rejected=e.code==='permission-denied'}assert(rejected);assert.equal(stopped,2);
 let result=await refreshCatalog(false,false);assert.equal(result.records.length,1);assert.equal(calls.length,2);
 await refreshCatalog(false,false);assert.equal(calls.length,2,'fresh cache avoids all server reads');
 await refreshCatalog(true,false);assert.equal(calls.length,3,'unchanged version only probes one query');
 const updated={id:'BG002',data:()=>({id:'BG002',name:'Two',catalogUpdatedAt:{seconds:100,nanoseconds:0},catalogVersion:'a'})};
 docs.push(updated);versionDocs=[updated];result=await refreshCatalog(true,false);assert.equal(result.records.length,2);assert.equal(result.records[1].catalogUpdatedAt,undefined);
 const changed={id:'BG002',data:()=>({id:'BG002',name:'Two updated',deletedAt:'2026-12-28',catalogUpdatedAt:{seconds:101,nanoseconds:0},catalogVersion:'b'})};
 docs=[docs[0],changed];versionDocs=[changed];result=await refreshCatalog(true,false);assert.equal(result.records.length,2);assert.equal(result.records[1].deletedAt,'2026-12-28');assert(calls.at(-1).filters.some(f=>f.type==='where'));
 console.log('PASS: one-shot unsubscribe, ignore cache, permission errors, fresh cache, revision checks, delta merge and tombstones');
})().catch(e=>{console.error(e);process.exitCode=1;});
