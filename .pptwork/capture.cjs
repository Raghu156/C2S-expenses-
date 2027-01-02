const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({channel:'chrome',headless:true});try{
const p=await b.newPage({viewport:{width:1320,height:1550},deviceScaleFactor:1.5});p.setDefaultTimeout(9000);await p.goto('http://127.0.0.1:3147',{timeout:60000});await p.waitForTimeout(2300)
for(const [i,t] of ['Fund Status','Grant Releases','Budget Matrix','Expense Ledger','Reports & Exports'].entries()){
if(i)await p.getByRole('button',{name:t,exact:true}).click()
await p.waitForTimeout(350)
const el=p.locator('main .min-w-0.space-y-5')
console.log(i,(await p.locator('body').innerText()).slice(300,630))
let box=await el.boundingBox();await p.screenshot({path:'.pptwork/'+i+'.png',clip:{...box,height:i===3?353:box.height}})
}
await p.setViewportSize({width:400,height:2100});await p.getByRole("button",{name:"Fund Status",exact:true}).click();await p.locator("main .min-w-0.space-y-5").screenshot({path:".pptwork/mobile.png"})}finally{await b.close()}})()

