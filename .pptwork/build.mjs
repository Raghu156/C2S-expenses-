import fs from 'node:fs'
import path from 'node:path'
import {pathToFileURL as url} from 'node:url'
const root=process.env.RT, tools='C:/Users/raghu/.codex/plugins/cache/openai-primary-runtime/presentations/26.1221.11919/skills/presentations/container_tools/', load=f=>import(url(f).href)
const {Presentation,PresentationFile,FileBlob}=await load(import.meta.resolve? (await import('node:module')).createRequire(import.meta.url).resolve('@oai/artifact-tool'):'')
const {makeSpeakerNotesParagraphs,finalizePresentation}=await load(tools+'artifact_tool_utils.mjs')
const {defineLayoutSlot,fillLayoutSlot}=await load(tools+'native_layout_slots.mjs')
const fontPolicy={basis:'design',families:['Arial']},p=Presentation.create({slideSize:{width:1280,height:720}}),navy='#102443',teal='#007463',ink='#314661'
const style=(pt,color,bold=false)=>({fontSize:pt+'pt',typeface:'Arial',bold,color,insets:{left:0,right:0,top:0,bottom:0},verticalAlignment:'top'})
const m=p.masters.add('C2S'),l=p.layouts.add('Product walkthrough');l.setParentLayoutId(m.id)
const slot=defineLayoutSlot(l,{name:'Title',type:'title',index:0,position:{left:62,top:40,width:1160,height:68},style:style(32,navy,true)})
let s
function page(title,cue,source){
s=p.slides.add(title?{layoutId:l.id}:{});s.background.fill=title?'#F6F9FC':navy
if(title)fillLayoutSlot(s,slot,title)
s.speakerNotes.text=makeSpeakerNotesParagraphs({cues:[cue],sources:['C2S Expense Tracker, EDCSD Lab, PMEC Berhampur. '+source]})
}
function txt(name,str,x,y,w,h,pt,c=ink,b=false){let a=s.shapes.add({name,geometry:'textbox',position:{left:x,top:y,width:w,height:h},fill:'none',line:{fill:'none',width:0,style:'solid'}});a.text=str;a.text.style=style(pt,c,b)}
function pic(i,x,y,w){let blob=fs.readFileSync('.pptwork/'+i+'.png');s.images.add({blob,contentType:'image/png',alt:['Fund Status','Grant Releases','Budget Matrix','Expense Ledger','Report options'][i]||'Mobile dashboard',position:{left:x,top:y,width:w,height:w*blob.readUInt32BE(20)/blob.readUInt32BE(16)}})}
page(null,'How much of the grant can the lab spend today? Start with the mobile dashboard, then trace the balance to individual transactions.','Mobile Fund Status view and project settings in src/lib/constants.ts.')
txt('Institution','EDCSD Lab, PMEC Berhampur',76,98,730,48,20,'#74E1CD',true)
txt('Title','C2S Expense Tracker',72,239,824,104,54,'#FFFFFF',true)
txt('Subtitle','Tracking MeitY grant funds and expenditure under the Chips to Startup programme',76,359,720,136,24,'#DCEAFB')
txt('Investigators','CI: Dr. Raghunandan Swain\nCo-CI: Dr. Dinesh Kumar Dash',76,556,690,90,17,'#FFFFFF')
pic('mobile',914,40,260)
page('How much of the grant is available today?','Point to the two balances at the top right. The budget includes funds that MeitY has yet to release. The second row compares the selected year with the previous year.','Fund Status, Year 3 (2026–27). Calculations in src/lib/budget-engine.ts.')
txt('Subtitle','In this Year 3 example, the project has ₹25,13,673 left in its budget and ₹3,54,673 in released cash',62,116,1160,73,18)
pic(0,72,204,1136)
page('Grant releases and returns determine available cash','Show where to record a new tranche or return unspent funds. The pending release of ₹21,59,000 explains the gap between the two dashboard balances.','Grant Releases Tracker and Fund Status, Year 3 example.')
pic(1,60,164,773)
function pair(y,a,b,x=864,w=362){txt('Panel heading',a,x,y,w,49,21,navy,true);txt('Explanation',b,x,y+52,w,151,18)}
pair(167,'Net releases','The project received ₹56,55,602 and returned ₹8,60,602, leaving ₹47,95,000 in net releases.')
pair(401,'Available cash','Subtracting ₹44,40,327 in expenses leaves ₹3,54,673 in released cash.')
page('Budget checks across five project years','Follow the highlighted Year 3 column. A transfer changes the allocation for the affected budget heads. Open the Diversion Log to review recorded transfers.','Budget Matrix, Year 3 column. See src/components/BudgetMatrix.tsx.')
pic(2,60,123,722)
pair(153,'Seven budget heads','Each cell shows the effective allocation, spending and balance. Red indicates overspending. Amber means 20% or less remains.',816,404)
pair(425,'Year 3 example','Consumable stores cost ₹97,251 against a ₹40,000 allocation. The team can check the ₹57,251 overrun in the ledger.',816,404)
page('Which purchases explain the overrun?','Choose Year 3 and Consumable Stores. Compare the filtered total with ₹97,251 in the matrix. Open a purchase and check its receipt reference against the cash book.','Expense Ledger, unfiltered example. Year 3 Consumable Stores total from the Budget Matrix.')
txt('Subtitle','Filter the ledger by Year 3 and Consumable Stores, then compare the total with the matrix',62,115,1160,70,18)
pic(3,95,175,1090)
txt('Example','For example, the ₹848 project electronics entry refers to cash book page 21.',62,635,1160,60,18,teal,true)
page('Financial reports and ledger exports','Project Year 1 spans two financial years. Select each year separately when preparing its drafts. Before signing, verify the grant references, interest, advances and annexures.','Reports & Exports, src/lib/reports.ts and src/components/ReportsAndSettingsModal.tsx.')
txt('Subtitle','Choose the financial year for the Statement of Accounts and Utilization Certificate drafts',62,115,1160,65,18)
pic(4,62,213,1156)
pair(443,'Annual accounts','Generate both PDF drafts. Check grant references, interest, advances and annexures before signing.',62,547)
pair(443,'Supporting records','Export the ledger as a CSV file to review individual payments. Use the five-year budget matrix PDF to compare spending across project years.',663,553)
const workspaceDir=process.cwd(),candidatePath=path.resolve('.pptwork/draft.pptx'),finalPath=path.resolve('Presentation/C2S-Web-App.pptx')
await (await PresentationFile.exportPptx(p)).save(candidatePath)
await finalizePresentation({workspaceDir,candidatePath,finalPath,pythonExecutable:root+'/dependencies/python/python.exe',integrityValidatorPath:tools+'inspect_presentation_package_integrity.py',layoutValidatorPath:tools+'inspect_presentation_layout_geometry.py',layoutArgs:['--expected-slide-size-emu','12192000,6858000','--validate-bullet-geometry'],fontPolicy,verifyArtifactToolImport:true,receiptPath:path.resolve('.pptwork/final.json')})
const q=await PresentationFile.importPptx(await FileBlob.load(finalPath))
for(let [i,slide] of q.slides.items.entries())fs.writeFileSync('.pptwork/s'+i+'.png',new Uint8Array(await(await q.export({slide,format:'png'})).arrayBuffer()))

