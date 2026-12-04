'use strict';
const assert=require('node:assert/strict'),{validateNote}=require('../quality.js');
const fixture={
  "id": "2026-12-04-fixture",
  "title": "用 AI 整理會議資料的驗證測試",
  "summary": "僅供驗證程式使用的假資料，不代表實際測試，檢查欄位與流程是否齊全。",
  "category": "AI 辦公與生產力",
  "platforms": [
    "ChatGPT"
  ],
  "cost": "免費",
  "difficulty": "入門",
  "date": "2026-12-04",
  "originalDate": "2026-12-03",
  "costChecked": "2026-12-04",
  "verification": "資料已查核／未實測",
  "tags": [
    "會議"
  ],
  "quality": {
    "version": "1.0",
    "reviewed": "2026-12-04",
    "score": 92,
    "criteria": {
      "practical": {
        "score": 23,
        "reason": "測試用評分理由，工作場景明確而具體。"
      },
      "accuracy": {
        "score": 23,
        "reason": "測試用評分理由，原始及官方來源均有欄位。"
      },
      "reproducibility": {
        "score": 18,
        "reason": "測試用評分理由，包含清楚操作流程。"
      },
      "cost": {
        "score": 9,
        "reason": "測試用評分理由，費用及查核日期齊全。"
      },
      "visual": {
        "score": 9,
        "reason": "測試用評分理由，圖解流程具有完整節點。"
      },
      "readability": {
        "score": 10,
        "reason": "測試用評分理由，文章有結構化章節。"
      }
    }
  },
  "blocks": [
    {
      "type": "heading",
      "section": "use",
      "text": "適用情境"
    },
    {
      "type": "paragraph",
      "text": "測試用情境：將一份虛構的會議資料整理成工作待辦清單。"
    },
    {
      "type": "heading",
      "section": "requirements",
      "text": "前置條件"
    },
    {
      "type": "paragraph",
      "text": "測試資料需使用虛構內容，避免任何真實的個人或企業機密。"
    },
    {
      "type": "heading",
      "section": "cost",
      "text": "費用與限制"
    },
    {
      "type": "paragraph",
      "text": "此處僅用於檢查費用欄位格式，並不是對服務價格的實際查核。"
    },
    {
      "type": "heading",
      "section": "steps",
      "text": "操作步驟"
    },
    {
      "type": "steps",
      "items": [
        {
          "title": "準備資料",
          "text": "輸入事先準備好的虛構資料，不要含有個資。"
        },
        {
          "title": "核對輸出",
          "text": "確認工作項目、期限及未確認事項是否完整。"
        }
      ]
    },
    {
      "type": "diagram",
      "caption": "測試用處理流程圖",
      "nodes": [
        {
          "title": "準備資料",
          "detail": "輸入虛構文字"
        },
        {
          "title": "人工核對",
          "detail": "確認輸出欄位"
        }
      ]
    },
    {
      "type": "heading",
      "section": "example",
      "text": "實作案例"
    },
    {
      "type": "code",
      "label": "測試 Prompt",
      "text": "請根據我提供的虛構資料整理工作清單，標示缺漏欄位。"
    },
    {
      "type": "heading",
      "section": "outcome",
      "text": "預期成果"
    },
    {
      "type": "paragraph",
      "text": "預期得到一個包含待辦事項及需要人工確認資訊的清單。"
    },
    {
      "type": "heading",
      "section": "limits",
      "text": "注意事項"
    },
    {
      "type": "paragraph",
      "text": "不得將本測試用資料當成已查核或正式發布的實際筆記。"
    }
  ],
  "sources": [
    {
      "title": "格式測試用原始來源",
      "url": "https://openai.com/",
      "checked": "2026-12-04",
      "role": "original"
    },
    {
      "title": "格式測試用官方來源",
      "url": "https://help.openai.com/",
      "checked": "2026-12-04",
      "role": "official"
    }
  ]
};
function living(n){
  n.quality.version="1.2";n.topicKey="chatgpt-meeting-notes";n.aliases=["會議待辦"];n.updatedDate=n.date;
  n.sources.forEach((s,i)=>s.id="s"+(i+1));
  n.blocks.filter(b=>b.type==="heading").forEach(b=>{b.sourceIds=["s1","s2"];b.updatedDate=n.date});
  n.revisions=[{version:1,type:"created",date:n.date,summary:"第一次建立本主題的完整操作指南。",sourceIds:["s1","s2"]}];
}
function updateLiving(n){
  living(n);n.updatedDate="2026-12-15";n.costChecked=n.updatedDate;n.quality.reviewed=n.updatedDate;
  n.sources.push({id:"s3",role:"original",title:"測試用新增功能文章",url:"https://openai.com/index/",checked:n.updatedDate,published:"2026-12-14"},{id:"s4",role:"official",title:"測試用新增官方說明",url:"https://help.openai.com/en/",checked:n.updatedDate});
  n.blocks[0].sourceIds=["s1","s3","s4"];n.blocks[0].updatedDate=n.updatedDate;
  n.revisions.push({version:2,type:"updated",date:n.updatedDate,summary:"整合新增的功能及操作技巧，保留先前來源。",sourceIds:["s3","s4"]});
}
const cases=[
  ["v1.2-initial-topic",living,true],
  ["v1.2-merge-with-historical-sources",updateLiving,true],
  ["v1.2-missing-topic",n=>{living(n);delete n.topicKey},false],
  ["v1.2-missing-history",n=>{living(n);n.revisions=[]},false],
  ["v1.2-bad-source-reference",n=>{living(n);n.blocks[0].sourceIds=["not-found"]},false],
  ["v1.2-duplicate-source-id",n=>{living(n);n.sources[1].id="s1"},false],
  ["v1.2-missing-annotation-date",n=>{living(n);delete n.blocks[0].updatedDate},false],
  ["v1.2-stale-latest-revision",n=>{updateLiving(n);n.revisions[1].sourceIds=["s1","s2"]},false],
  ["v1.2-revision-date-mismatch",n=>{updateLiving(n);n.revisions[1].date="2026-12-14"},false],
  ["v1.2-revision-version-mismatch",n=>{updateLiving(n);n.revisions[1].version=3},false],
  ["v1.1-flexible-order",n=>{n.quality.version="1.1";const tail=n.blocks.splice(11,2);n.blocks.splice(2,0,...tail)},true],
  ["v1.1-grouped-sections",n=>{n.quality.version="1.1";n.blocks[0].section=["use","requirements"];n.blocks.splice(2,1)},true],
  ["v1.1-group-duplicate",n=>{n.quality.version="1.1";n.blocks[0].section=["use","requirements"]},false],
  ["v1.1-missing-area",n=>{n.quality.version="1.1";n.blocks.splice(2,2)},false],
  ["v1.1-no-actionable-steps",n=>{n.quality.version="1.1";n.blocks[7]={type:"paragraph",text:"這是有文字卻沒有可執行步驟的測試資料。"}},false],
  ["valid",()=>{},true],
  ["low-score",n=>{n.quality.criteria.practical.score=19;n.quality.score=88},false],
  ["score-mismatch",n=>n.quality.score=100,false],
  ["missing-official",n=>n.sources.pop(),false],
  ["stale-source",n=>n.sources[0].checked="2026-11-20",false],
  ["invalid-date",n=>n.date="2026-02-30",false],
  ["no-visual",n=>n.blocks=n.blocks.filter(b=>b.type!=="diagram"),false],
  ["broken-table",n=>n.blocks[8]={type:"table",headers:["A","B"],rows:[["A"]]},false],
  ["bad-section",n=>n.blocks[0].section="limits",false],
  ["no-steps",n=>n.blocks[7].items=[n.blocks[7].items?.[0]],false],
  ["private-url",n=>n.sources[0].url="https://docs.google.com/spreadsheets/d/private",false],
  ["secret",n=>n.summary+=" sk-proj-abcdefghijklmnopqrstuvwxy",false],
  ["claimed-test",n=>n.verification="實際測試",false],
  ["bad-image",n=>n.blocks[8]={type:"image",src:"../secret.png",alt:"沒有授權的測試圖",caption:"圖片示意資料"},false],
  ["bad-id",n=>n.id="example-01",false],
  ["unknown-cost",n=>{n.costChecked="2026-11-01"},false],
  ["fake-official",n=>{n.sources[1].url="https://example.com/official"},false]
];
for(const [name,mutate,expected] of cases){const n=JSON.parse(JSON.stringify(fixture));mutate(n);const r=validateNote(n);assert.equal(r.ok,expected,name+': '+r.errors.join('; '));console.log('PASS '+name)}
console.log(cases.length+' cases passed; fixture is not published.');
