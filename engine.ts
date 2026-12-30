export type Finding={kind:'Task'|'Constraint'|'Excluded'|'Unclear'|'Missing',label:string,start:number,quote:string,ask:string,key:string,priority:number}
const products:Record<string,string>={
Website:'web\\s?site|site', 'Landing page':'landing page',Shop:'shop|store|e-commerce site',App:'app|application',Dashboard:'dashboard','Contact form':'contact form|enquiry form',Search:'search',Filters:'filters?',Chat:'chat|chatbot',Blog:'blog',Login:'log[ -]?in|sign[ -]?in|authentication',Payments:'payments?|checkout|stripe',Ads:'ads?|advertising',Booking:'booking|reservations?',Newsletter:'newsletter',Logo:'logo',API:'api',Report:'report', 'Sign up':'sign[ -]?up|registration', 'Dark mode':'dark mode','Admin panel':'admin panel',Cart:'cart','Product catalogue':'product catalog(?:ue)?', 'Mobile layout':'responsive|mobile-friendly', 'File upload':'file uploads?', 'Shopping list':'shopping list'}
const dates=/\b(?:\d{1,2}\s+(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*(?:,? \d{4})?|(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]* \d{1,2}(?:,? \d{4})?|\d{4}-\d\d-\d\d|(?:mon|tues|wednes|thurs|fri|satur|sun)day)\b/ig
export function review(source:string){
 const rows:Finding[]=[]
 const push=(key:string,label:string,kind:Finding['kind'],ask='',start=-1,quote='',priority=2)=>rows.push({key,label,kind,ask,start,quote,priority})
 for(const part of source.matchAll(/[^.!?;\n]+[!?]?/g)){
 let context=''
 for(const token of part[0].split(/\s+(?:but|however|except)\s+|,?\s+and\s+(?=(?:no\b|we\b|you\b|maybe|do not|optional|add\b|include\b|without))|,\s+(?=no\b|maybe|without)/i)){
 const q=token.trim();if(!q)continue
 const start=source.indexOf(q,part.index!+context.length);context=source.slice(part.index!,start+q.length)
 const negative=/\b(no(?! more than)|without|not|never|exclude|remove|avoid|skip|omit|don['’]t|won['’]t|isn['’]t|cannot|can['’]t)\b/i.test(q)
 const maybe=/\b(maybe|possibly|optional|might|could|if|unless|later|perhaps|ideally|eventually|or|consider|existing|already|currently|example|instead|would|unsure|tbd|potentially|actually|not only)\b|\?/i.test(q+ (part[0].endsWith('?')?'?':''))
 const status=maybe||/\b(either|not sure|undecided|might|possible|possibly|discuss|potential|prefer|currently|previous|previously|used to|wanted|asked about|can we|thinking about|plan to|per day)\b/i.test(q)?'Unclear':negative?'Excluded':'Task'
 function add(key:string,label:string,ask:string,kind:Finding['kind']=status,priority=1){push(key,label,kind,kind==='Unclear'?ask:'',start,q,priority)}
 const qty=q.match(/\b(one|two|three|four|five|six|seven|eight|nine|ten|\d+)[ -]pages?\b/i)
 if(qty)add('pages',qty[0],'How many pages should we deliver?',/\b(up to|at least|about|around|under|maximum)\b/i.test(q)?'Unclear':status)
 if(/\bactually\s+(?:\d+|one|two|three|four|five)\b/i.test(q)&&!qty)add('pages','Revised count','Which page count is final?','Unclear',0)
 for(const [label,pattern] of Object.entries(products)){
  if(!new RegExp('\\b(?:'+pattern+')\\b','i').test(q))continue
  if(label==='Website'&&/e-commerce site/i.test(q))continue
  if(label==='App'&&/app store/i.test(q))continue
  const incidental=/\b(for|from|on|into|like|of|to|our|my|your|the existing)\s+(?:a |the |our |my |your )?$/i.test(q.slice(0,q.search(new RegExp('\\b(?:'+pattern+')\\b','i'))))
  const bounded=/\b(?:no later than|no more than)\b/i.test(q)
  add(label,label,'Should we include '+label.toLowerCase()+' in this delivery?',incidental||bounded||/\b(or|instead of|depending on|not sure|possible|already have|currently have|do we|thinking of)\b/i.test(part[0])?'Unclear':status)
 }
 const owner=q.match(/\b(we|i|client|you|team|designer|developer)\b.{0,22}\b(supply|provide|send|write|deliver|prepare|supply|create|own|handle)\b.{0,26}\b(copy|content|text|images|photos|assets|graphics)\b/i)
 if(owner)add('owner:'+owner[3].toLowerCase(),'Content · '+owner[1]+' / '+owner[3],'Who provides the '+owner[3]+'?',negative||maybe?'Unclear':'Constraint')
 for(const date of q.matchAll(dates)){
 const key=owner?'handoff':'deadline'
 add(key,(owner?'Content date':'Project date')+' · '+date[0], 'Which date is binding for '+(owner?'content delivery':'launch')+'?',negative||maybe||/day$/i.test(date[0])||!owner&&!/\b(by|deadline|launch|due|deliver|ship|finish|before|release)\b/i.test(q)?'Unclear':'Constraint')
 }
 if(/(?:₹|\$|€|£|\bINR|\bUSD|\bbudget.{0,15})\s*\d/i.test(q))add('budget','Budget terms','What budget is fixed?',negative||maybe?'Unclear':'Constraint')
 if(/\b(send|route|forward|email)\b.*\b(submissions?|enquiries|responses?|leads?|forms?)\b.*\bto\s+\S+/i.test(q))add('destination','Form destination','Who receives submissions?',maybe||negative?'Unclear':'Constraint')
 if(/\b(home|about)\b.*\b(contact|pricing|services)\b/i.test(q))add('names','Page list','Which pages should we include?',maybe||negative?'Unclear':'Constraint')
 if(/\b(approved when|done when|accepted when|sign.off|acceptance criteria|must pass)\b/i.test(q))add('accept','Acceptance terms','What checks determine acceptance?',negative||maybe?'Unclear':'Constraint')
 for(const m of q.matchAll(/\b(modern|simple|fast|asap|quickly|soon|affordable|cheap|nice|clean|easy|beautiful|user.friendly|quick|professional|urgent|flexible|sleek)\b/ig)){
 const word=m[0];let timing=/asap|quickly|soon|urgent/i.test(word)
 add('vague',word,timing?'What exact date should we target?':/affordable|cheap/i.test(word)?'What is the maximum budget?':'What example or measurable criterion defines “'+word+'”?','Unclear',timing?1:3)
 }
 if(!rows.some(a=>a.start===start))add('other','Review wording','What should we agree about “'+q.slice(0,68)+'”?','Unclear',3)
 }
 }
 for(const key of new Set(rows.map(a=>a.key))){
 const group=rows.filter(a=>a.key===key)
 if(group.length<2||['vague','other'].includes(key))continue
 if(new Set(group.map(a=>a.kind+':'+a.label.toLowerCase())).size>1||key==='budget'){
  for(const a of group){a.kind='Unclear';a.priority=0;a.ask='Which instruction should we follow for '+key.replace('owner:','content ownership · ')+'?'}
 }
 }
 const has=(k:string)=>rows.some(a=>a.key===k)
 const yes=(k:string)=>rows.some(a=>a.key===k&&a.kind==='Task')
 function missing(key:string,label:string,question:string,p=2){if(!has(key))push(key,label,'Missing',question,-1,'',p)}
 if(/affordable|cheap/i.test(source))missing('budget','Budget ceiling','What is the maximum budget?',1)
 if(!rows.some(a=>a.kind==='Task'))missing('scope','Core delivery','What should we deliver first?',1)
 if(yes('Website')||yes('Shop')){missing('pages','Page count','How many pages should we deliver?',1);missing('names','Page list','Which pages are in scope?')}
 if(yes('Contact form'))missing('destination','Form destination','Where should form submissions go?')
 if(yes('Shop')&&!has('Payments'))missing('method','Checkout','How should customers pay?')
 if(!rows.some(a=>a.key.startsWith('owner:')))missing('owner','Content owner','Who supplies the copy and images?')
 if(!rows.some(a=>a.key==='vague'&&/asap|quickly|soon|urgent/i.test(a.label)))missing('deadline','Launch date','What exact date should we target?',1)
 if(!rows.some(a=>a.kind==='Task'&&!['Website','App','Shop','pages','Landing page'].includes(a.key)))missing('features','Required features','Which features must work at launch?')
 missing('accept','Acceptance','What must pass before you sign off?')
 const combined=rows.filter(a=>a.kind==='Task'&&a.key==='pages').filter(a=>{
  const site=rows.find(b=>b.kind==='Task'&&b.key==='Website'&&b.start===a.start)
  if(site){site.label=a.label+' website';return true}
  return false
 })
 return rows.filter(a=>!combined.includes(a))
}
