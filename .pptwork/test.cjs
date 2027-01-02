const {chromium}=require('playwright');
(async()=>{let b=await chromium.launch({channel:'chrome'});try{let p=await b.newPage();p.setDefaultTimeout(9000);await p.goto('http://127.0.0.1:3147')
for(let width of [1320,375]){
await p.setViewportSize({width,height:820})
for(let name of ['Fund Status','Grant Releases','Budget Matrix','Expense Ledger','Reports and Exports']){
await p.getByRole('button',{name,exact:true}).click()
let body=await p.locator('body').innerText()
console.log(name,width,await p.evaluate(()=>document.documentElement.scrollWidth),[...new Set(body.match(/\b(?:[A-Z]{2,}|Y\d|Dr\.|Ms\.|C2S|MeitY|Ref\b|Addl\.)/g))].slice(0,45).join(' '))
if(width===1320 && name==='Fund Status')console.log(body.slice(0,450))
}}}finally{await b.close()}})()
