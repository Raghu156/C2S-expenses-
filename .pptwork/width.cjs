const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({channel:'chrome'});try{
const p=await b.newPage();p.setDefaultTimeout(8000);await p.goto('http://127.0.0.1:3147')
for(const width of [1920,1366,768,375]){
await p.setViewportSize({width,height:900})
for(const name of ['Fund Status','Grant Releases','Budget Matrix','Expense Ledger','Reports and Exports']){
await p.getByRole('button',{name,exact:true}).click()
const result=await p.evaluate(()=>[document.documentElement.scrollWidth,document.querySelector('main').offsetWidth,document.querySelector('main .space-y-5').offsetWidth])
if(name==='Fund Status'||result[0]!==width||result[1]!==width)console.log(width,name,result)
}}}finally{await b.close()}})()
