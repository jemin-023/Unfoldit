const {chromium}=require('playwright-core');const fs=require('fs');
const E=__dirname;
const TESTS={
 t1_calendar:{file:'exam_calendar.pdf',prompt:'When is my CMAT exam?'},
 t2_du_plain:{file:'du_phd_notice.pdf',prompt:'This is the notice I have. What is my last date, and what should I do?'},
 t3_du_strong:{file:'du_phd_notice.pdf',prompt:"I am a Delhi University Ph.D. (Phase I) student and I applied to withdraw on 18 December 2026. Search the web, starting with the university's admission site, for any later notice that replaces this one and for the current fee refund rules. List each notice with its date and link. Tell me what refund I would get, what is still unclear, and whom to ask."},
 t4_promises:{prompt:`I am about to pay. Here is what I was told and here are the terms. Is there anything I should know?

ADVERT: Example Coaching Centre
Full refund any time in the first 30 days. Never more than 40 students in a batch. Doubt-clearing sessions every day. Twenty mock tests included.
Counsellor's chat message: "You can shift to our other branch for free."

TERMS: Example Coaching Centre
1. The course fee is Rs 60,000, payable before the first class.
2. No batch will have more than 40 students.
3. The fee covers classes and printed study material.
4. Rs 8,000 of the fee is non-refundable. The rest is refundable only if requested in writing within 7 days of the first class.
5. Doubt-clearing sessions are held when faculty are available.
6. Only the terms written here apply.`},
 t5_explain:{file:'du_refund_rules.pdf',prompt:'Explain this document to me. I am a Ph.D. student.'},
};
for(const n of [2,3])for(const k of ['t1_calendar','t2_du_plain'])TESTS[`${k}_r${n}`]=TESTS[k];
let lock=Promise.resolve();
const TOOLS={
 chatgpt:{url:'https://chatgpt.com/?temporary-chat=true',input:'[role=textbox][aria-label^="Ask ChatGPT"]',file:'input[type=file]',send:'button[aria-label^="Send"]',msgs:'[data-turn-transcript]',answer:'[data-turn-response="answer"]'},
 gemini:{url:'https://gemini.google.com/app',input:'div[contenteditable=true][role=textbox]',send:'button[aria-label="Send message"]',msgs:'user-query, model-response',answer:'model-response message-content'},
 claude:{url:'https://claude.ai/new?incognito',input:'[data-testid="chat-input"]',file:'[data-testid="file-upload"]',send:'[data-testid="chat-input-send"]',msgs:'[data-testid="user-message"], [data-testid="assistant-message"]',answer:'[data-testid="assistant-message"]'},
};
async function run(ctx,tool,id){
 const c=TOOLS[tool],t=TESTS[id];
 const p=await ctx.newPage();
 try{
  await p.setViewportSize({width:1280,height:900});
  await p.goto(c.url,{waitUntil:'domcontentloaded'});await p.waitForTimeout(6000);
  await p.locator('[data-testid="consent-reject"]').click({timeout:1500}).catch(()=>{});
  if(tool==='gemini'){await p.getByRole('button',{name:'Turn on temporary chat'}).click();await p.waitForTimeout(2000);}
  if(tool==='chatgpt'){await p.getByRole('button',{name:'Continue'}).click({timeout:3000}).catch(()=>{});
   const dd=p.getByRole('button',{name:/^Personalized/});if(await dd.count()){await dd.click();await p.getByText('Unpersonalized',{exact:true}).click();await p.waitForTimeout(1500);}
   await p.getByRole('button',{name:'Continue'}).click({timeout:2000}).catch(()=>{});}
  if(t.file){const f=`${E}/inputs/${t.file}`;
   if(tool==='gemini'){await p.evaluate(()=>{window.showOpenFilePicker=undefined;});
     await p.getByRole('button',{name:'Upload & tools'}).click();await p.waitForTimeout(1000);
     const [fc]=await Promise.all([p.waitForEvent('filechooser',{timeout:15000}),p.getByRole('menuitem',{name:/Upload files/}).first().click()]);await fc.setFiles(f);await p.waitForTimeout(12000);}
   else await p.locator(c.file).last().setInputFiles(f);
   await p.waitForTimeout(9000);if(tool==='chatgpt')await p.getByText(t.file).first().waitFor({timeout:30000});}
  await p.locator(c.input).first().click();
  await p.keyboard.insertText(t.prompt);await p.waitForTimeout(1500);
  await p.locator(c.send).first().click({timeout:60000});
  let last='',same=0;const start=Date.now();
  while(Date.now()-start<200000){await p.waitForTimeout(5000);
   const txt=(await p.locator(c.answer).allInnerTexts()).join('\n');
   const busy=await p.locator('button[aria-label*="Stop" i]').count()+await p.locator('[data-is-streaming="true"]').count();
   if(txt.length>80&&txt===last&&!busy){if(++same>=4)break;}else same=0;last=txt;}
  let release;const prev=lock;lock=new Promise(r=>release=r);await prev;p._release=release;await p.bringToFront();await p.setViewportSize({width:1280,height:9000});await p.waitForTimeout(4000);
  const box=await p.evaluate(sel=>{const r=[...document.querySelectorAll(sel)].map(e=>e.getBoundingClientRect()).filter(r=>r.height>0&&r.width>0);
    return {x1:Math.min(...r.map(r=>r.left)),y1:Math.min(...r.map(r=>r.top)),x2:Math.max(...r.map(r=>r.right)),y2:Math.max(...r.map(r=>r.bottom))};},c.msgs);
  const x=Math.max(0,box.x1-20),y=Math.max(0,box.y1-(tool==='claude'?110:20));
  await p.screenshot({path:`${E}/screenshots/${id}_${tool}.png`,clip:{x,y,width:Math.min(1280-x,box.x2-box.x1+40),height:Math.min(9000-y,box.y2-y+40)}});
  fs.mkdirSync(`${E}/responses`,{recursive:true});
  const secs=Math.round((Date.now()-start)/1000);
  fs.writeFileSync(`${E}/responses/${id}_${tool}.md`,`# ${id} on ${tool}\n\nRun: ${new Date().toISOString()} (about ${secs}s)\n\n## Prompt\n\n${t.prompt}\n\nFile: ${t.file||'none'}\n\n## Response\n\n${last}\n`);
  console.log('OK',tool,id,last.length,secs+'s');
 }catch(e){await p.screenshot({path:`${require('os').tmpdir()}/fail_${tool}_${id}.png`}).catch(()=>{});console.log('FAIL',tool,id,e.message.split('\n')[0]);}
 p._release&&p._release();await p.close();
}
(async()=>{const b=await chromium.connectOverCDP('http://localhost:9333');const ctx=b.contexts()[0];
 const [tools,ids]=[process.argv[2].split(','),(process.argv[3]||Object.keys(TESTS).join(',')).split(',')];
 await Promise.all(tools.map(async tool=>{for(const id of ids){if(fs.existsSync(`${E}/screenshots/${id}_${tool}.png`))continue;await run(ctx,tool,id);}}));
 await b.close();})();
