'use strict';
/* Shared structural quality gate; it cannot establish factual truth. */
function validateNote(n) {
  const errors=[], add=(ok,msg)=>{if(!ok)errors.push(msg)}, obj=x=>x!==null&&typeof x==="object"&&!Array.isArray(x),
  txt=(x,min=1)=>typeof x==="string"&&x.trim().length>=min&&!/^(?:待確認|待查證|未確認|TODO|TBD|N\/A|範例|示意|placeholder|待補充|略)$/i.test(x.trim()),
  date=x=>typeof x==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&Number.isFinite(Date.parse(x+"T00:00:00Z"))&&new Date(Date.parse(x+"T00:00:00Z")).toISOString().slice(0,10)===x,
  days=(a,b)=>(Date.parse(a+"T00:00:00Z")-Date.parse(b+"T00:00:00Z"))/86400000,
  list=(x,min=1)=>Array.isArray(x)&&x.length>=min&&x.every(y=>txt(y)),
  publicURL=x=>{if(typeof x!=="string"||/[\s\\\u0000-\u001f]/.test(x))return false;let m=x.match(/^https?:\/\/([a-z0-9.-]+)(?:\/[^#?]*)?(?:\?[^#]*)?(?:#.*)?$/i);if(!m)return false;let host=m[1].toLowerCase();return /^[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?\.[a-z]{2,}$/i.test(host)&&!/\.\.|(?:^|\.)(?:localhost|local|internal|example|test|invalid)$/.test(host)&&!["example.com","example.org","example.net","docs.google.com","drive.google.com"].includes(host)&&!/[?&](?:access_token|api_key|apikey|token|signature|auth|key|credential|x-amz-[^=]+)=/i.test(x)},
  cat=["AI 辦公與生產力","AI 知識管理與研究","AI 自動化與 Agent","AI 開發與 API","AI 簡報與設計","AI 影音與內容創作","AI 生活與學習","AI 工具與平台","其他實用應用"],
  criteria={practical:[25,20],accuracy:[25,20],reproducibility:[20,16],cost:[10,8],visual:[10,8],readability:[10,8]},
  sections=["use","requirements","cost","steps","example","outcome","limits"];
  if(!obj(n))return {ok:false,errors:["筆記必須為 JSON 物件"],score:0};
  const living=n.quality?.version==="1.2", latest=living?n.updatedDate:n.date;
  add(typeof n.id==="string"&&/^[a-z0-9][a-z0-9-]{2,100}$/.test(n.id)&&!n.id.startsWith("example-")&&!n.id.startsWith("test-")&&n.id!=="demo","ID 無效或屬測試資料");
  add(txt(n.title,5)&&txt(n.summary,20),"標題或一分鐘摘要不足");
  add(cat.includes(n.category),"主分類不符合標準");
  add(list(n.platforms)&&list(n.tags),"平台與標籤必填");
  add(["免費","免費額度","可試用","付費","未確認"].includes(n.cost),"費用分類無效");
  add(txt(n.difficulty),"實作難度必填");
  add(date(n.date)&&date(n.originalDate)&&n.originalDate<=n.date,"發布日期或原始發布日期無效");
  add(date(n.costChecked)&&date(latest)&&days(latest,n.costChecked)>=0&&days(latest,n.costChecked)<=7,"費用查核日期須在發布日前七日內");
  add(["資料已查核／未實測","實際測試"].includes(n.verification),"驗證狀態必須明確區分未實測與實際測試");
  const q=obj(n.quality)?n.quality:{}, scores=obj(q.criteria)?q.criteria:{};let total=0;
  add(["1.0","1.1","1.2"].includes(q.version)&&date(q.reviewed)&&date(latest)&&days(latest,q.reviewed)>=0&&days(latest,q.reviewed)<=7,"品質規範版本或審查日期無效");
  for(const [k,[max,min]] of Object.entries(criteria)){
    let v=scores[k];let s=obj(v)?v.score:undefined;add(Number.isInteger(s)&&s>=0&&s<=max,`${k} 分數無效`);add(Number.isInteger(s)&&s>=min,`${k} 未達最低 ${min} 分`);add(obj(v)&&txt(v.reason,10),`${k} 缺少具體評分理由`);if(Number.isInteger(s)&&s>=0&&s<=max)total+=s;
  }
  add(Object.keys(scores).length===Object.keys(criteria).length,"品質評分項目不符");
  add(total>=85&&q.score===total,"總分不足 85 或與各項加總不一致");
  if(n.verification==="實際測試")add(obj(q.testEvidence)&&txt(q.testEvidence.environment,5)&&txt(q.testEvidence.input,5)&&txt(q.testEvidence.result,10)&&date(q.testEvidence.date)&&q.testEvidence.date<=latest,"實際測試缺少環境、輸入、結果及日期");
  if(n.verification==="資料已查核／未實測")add(!q.testEvidence,"未實測筆記不可附聲稱為實測的證據");
  const src=Array.isArray(n.sources)?n.sources:[];
  add(src.length>=1,"缺少參考來源");
  const sourceMap=new Map();
  let orig=false,official=false;for(const s of src){
    if(!obj(s)){errors.push("來源須為物件");continue}
    const ok=publicURL(s.url)&&txt(s.title,3)&&date(s.checked)&&date(latest)&&days(latest,s.checked)>=0&&(living||days(latest,s.checked)<=7)&&["original","official","original_official","additional"].includes(s.role);
    add(ok,"來源網址、角色、標題或七日內查核日期無效");
    if(living){const validId=typeof s.id==="string"&&/^[a-z0-9][a-z0-9-]{0,63}$/.test(s.id)&&!sourceMap.has(s.id);add(validId,"來源 ID 缺漏或重複");if(validId&&ok)sourceMap.set(s.id,s);if(s.published!==undefined)add(date(s.published)&&s.published<=s.checked,"來源發布日期無效");}
    if(ok){orig||=["original","original_official"].includes(s.role);official||=["official","original_official"].includes(s.role)}
  }
  add(orig&&official,"必須同時具備原始文章及官方來源（同一官方原文可合一）");
  const refsOk=x=>Array.isArray(x)&&x.length>0&&new Set(x).size===x.length&&x.every(id=>sourceMap.has(id));
  if(living){
    add(typeof n.topicKey==="string"&&/^[a-z0-9][a-z0-9-]{2,100}$/.test(n.topicKey),"主題識別碼無效");
    add(Array.isArray(n.aliases)&&n.aliases.every(x=>txt(x)),"主題別名格式無效");
    add(date(n.updatedDate)&&date(n.date)&&n.updatedDate>=n.date,"最近更新日期不得早於初次發布");
    const revisions=Array.isArray(n.revisions)?n.revisions:[];
    add(revisions.length>0,"缺少更新紀錄");
    for(let i=0;i<revisions.length;i++){
      const r=revisions[i],prev=revisions[i-1];
      if(!obj(r)){errors.push("更新紀錄格式無效");continue}
      add(r.version===i+1&&r.type===(i===0?"created":"updated"),"更新紀錄版本順序或類型錯誤");
      add(date(r.date)&&r.date>=n.date&&r.date<=latest&&(i===0?r.date===n.date:date(prev?.date)&&r.date>=prev.date),"更新紀錄日期無效或順序錯誤");
      add(txt(r.summary,10)&&refsOk(r.sourceIds),"更新紀錄缺少具體內容或有效來源");
      if(i===revisions.length-1){
        add(r.date===latest,"最後更新紀錄日期須與 updatedDate 一致");
        const fresh=(Array.isArray(r.sourceIds)?r.sourceIds:[]).map(id=>sourceMap.get(id)).filter(s=>s&&days(latest,s.checked)>=0&&days(latest,s.checked)<=7);
        add(fresh.some(s=>["original","original_official"].includes(s.role))&&fresh.some(s=>["official","original_official"].includes(s.role)),"最新更新需具七日內查核的原文及官方來源");
      }
    }
  }
  const blocks=Array.isArray(n.blocks)?n.blocks:[];let current=[],seen=[],body={},visual=false,stepOK=false,exampleOK=false,headingCount=0;const flexible=["1.1","1.2"].includes(q.version);
  add(blocks.length>0,"內容區塊不可空白");
  for(let i=0;i<blocks.length;i++){
    let b=blocks[i];let valid=false;const label=`區塊 ${i+1}`;
    if(!obj(b)){errors.push(label+" 無效");continue}
    switch(b.type){
      case "heading":{
        const keys=flexible&&Array.isArray(b.section)?b.section:[b.section];
        valid=txt(b.text,3)&&keys.length>0&&keys.every(k=>sections.includes(k)&&!seen.includes(k))&&new Set(keys).size===keys.length;
        current=valid?keys:[];if(valid){seen.push(...keys);headingCount++}break
      }
      case "paragraph":valid=txt(b.text,15);break;
      case "list":valid=list(b.items,2);break;
      case "steps":valid=Array.isArray(b.items)&&b.items.length>=2&&b.items.every(x=>obj(x)&&txt(x.title,2)&&txt(x.text,10));if(valid&&current.includes("steps"))stepOK=true;break;
      case "diagram":valid=txt(b.caption,4)&&Array.isArray(b.nodes)&&b.nodes.length>=2&&b.nodes.every(x=>obj(x)&&txt(x.title,2)&&txt(x.detail,4))&&new Set(b.nodes.map(x=>x.title)).size===b.nodes.length;if(valid)visual=true;break;
      case "table":valid=list(b.headers,2)&&Array.isArray(b.rows)&&b.rows.length>=2&&b.rows.every(r=>Array.isArray(r)&&r.length===b.headers.length&&r.every(x=>typeof x==="string"&&x.trim()));if(valid)visual=true;break;
      case "callout":valid=txt(b.title,2)&&txt(b.text,10);break;
      case "code":valid=txt(b.label,2)&&txt(b.text,15);break;
      case "image":valid=typeof b.src==="string"&&/^assets\/[a-zA-Z0-9_.\/-]+\.(?:png|jpe?g|webp|svg)$/i.test(b.src)&&!b.src.split("/").some(x=>x===".."||x==="."||x==="")&&txt(b.alt,5)&&txt(b.caption,5)&&txt(b.credit,3)&&txt(b.license,3);if(valid)visual=true;break;
      default:valid=false;
    }
    add(valid,label+" 格式或實質內容不足");
    if(living&&(b.type==="heading"||b.sourceIds!==undefined||b.updatedDate!==undefined))add(date(b.updatedDate)&&b.updatedDate>=n.date&&b.updatedDate<=latest&&refsOk(b.sourceIds),label+" 缺少有效更新日期或來源註記");
    if(valid&&b.type!=="heading"){
      add(current.length>0,label+" 須位於指定章節內");for(const k of current)body[k]=(body[k]||0)+1;
      if(current.includes("example")&&["code","paragraph","table","steps"].includes(b.type))exampleOK=true;
    }
  }
  add(flexible?(headingCount>=3&&seen.length===sections.length&&sections.every(k=>seen.includes(k))):seen.join("|")===sections.join("|"),"七個必要內容面向須完整且不重複；v1.1 至少三個章節");
  for(const k of sections)add((body[k]||0)>0,`章節 ${k} 不可空白`);
  add(stepOK,"操作章節須包含至少兩個具體步驟");
  add(exampleOK,"案例章節須有具體案例或可用指令");
  add(visual,"至少一個有效流程圖、表格或授權圖片");
  const serialized=JSON.stringify(n);
  add(!/(?:docs\.google\.com\/spreadsheets|drive\.google\.com\/(?:drive\/folders|file\/d)|-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|\bsk-(?:proj-)?[A-Za-z0-9_-]{20,}\b|\bgh[pousr]_[A-Za-z0-9_]{20,}\b|\bgithub_pat_[A-Za-z0-9_]{20,}\b|\bAIza[A-Za-z0-9_-]{30,}\b)/i.test(serialized),"疑似私人資料網址或敏感憑證");
  return {ok:errors.length===0,errors,score:total};
}
if(typeof module!=='undefined'&&module.exports){module.exports={validateNote};}else{window.AIQuality={validateNote};}
