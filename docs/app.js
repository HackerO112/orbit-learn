'use strict'
const $=s=>document.querySelector(s), main=$('#main'), modal=$('#modal'), KEY='orbit-edu-1'
const esc=s=>String(s??'').replace(/[<>&"']/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[c]))
const ic=(name,n=19,cls='')=>'<svg viewBox="0 0 24 24" width="'+n+'" height="'+n+'" aria-hidden="true" class="icon '+cls+'">'+shapes[name]+'</svg>'
const btn=(a,t,i='',cl='')=>'<button class="btn '+cl+'" data-do="'+a+'">'+(i?ic(i,18):'')+t+'</button>'
const ib=(a,t,i,cl='')=>'<button title="'+t+'" aria-label="'+t+'" class="ib '+cl+'" data-do="'+a+'">'+ic(i,20)+'</button>'
const badge=(i,n=22)=>'<span class="badge">'+ic(i,n)+'</span>'
const bar=p=>'<span class="progress"><i style="width:'+Math.min(100,p)+'%"></i></span>'
const art=c=>'<img class="art" src="assets/'+courses[c].art+'.svg" alt="">'
const paint=c=>'style="--accent:'+courses[c].color+'"'
const section=(name,tag='')=>'<div class="sectionTop"><h2>'+name+'</h2>'+tag+'</div>'
const title=(t,d='',back='',r='')=>'<div class="pageHeading">'+(back?ib(back,'Back','chevron-left'):'')+'<div class="grow"><h1>'+t+'</h1>'+(d?'<p class="muted">'+d+'</p>':'')+'</div>'+r+'</div>'
const formulaText=l=>'<div class="formula toks">'+l.rule.trim().split(/ {3,}/).map(t=>'<span style="white-space:normal">'+esc(t)+'</span>').join('')+'</div>'
const seq=arr=>'<ol class="steps">'+arr.map(x=>'<li><span>'+esc(x)+'</span></li>').join('')+'</ol>'
const shuffle=a=>{const b=[...a];for(let i=b.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b}
const random=a=>a[Math.floor(Math.random()*a.length)]
const count=(a,fn)=>a.filter(fn).length
const pad=n=>String(n).padStart(2,'0')
function day(n=0){let d=new Date();d.setDate(d.getDate()+n);return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
const initial=()=>({version:1,done:[],solved:[],mistakes:[],saved:[],stars:[],recent:0,steps:{},days:{},answers:0,hits:0,notes:{},drafts:{},inputs:{},exams:{},goal:30,hinglish:true,records:[],seen:{},earned:[]})
let S=initial(),storageOK=true
try{Object.assign(S,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch{storageOK=false}
let ticker,worker,timeout,toastID,quiz,flash,route='',params=[],lessonState,activeLab='',examIndex=0
const xp=()=>Object.values(S.days).reduce((a,b)=>a+b,0)
function streak(){let n=0,i=S.days[day()]!==undefined?0:1;while(S.days[day(-i)]!==undefined&&i<5000){n++;i++}return n}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch{if(storageOK)toast('Storage is full. Export your progress from your profile.');storageOK=false}}
function earn(value){S.days[day()]=(S.days[day()]||0)+value;save();header()}
function toast(msg){let t=$('#notice');t.textContent=msg;t.classList.add('visible');clearTimeout(toastID);toastID=setTimeout(()=>t.classList.remove('visible'),2900)}
function toggle(arr,x){let i=arr.indexOf(x);if(i<0)arr.push(x);else arr.splice(i,1);save();return i<0}
function openDialog(t,content){modal.innerHTML='<div class="row"><h2>'+t+'</h2>'+ib('close','Close','x','plain')+'</div>'+content
 if(!modal.open)modal.showModal();modal.scrollTop=0
}
modal.addEventListener('click',e=>{if(e.target===modal&&e.target.getBoundingClientRect().width&&(e.clientX<modal.getBoundingClientRect().left||e.clientX>modal.getBoundingClientRect().right||e.clientY<modal.getBoundingClientRect().top||e.clientY>modal.getBoundingClientRect().bottom))modal.close()})
function header(){
 let current=({lesson:'courses',course:'courses',saved:'courses',quiz:'practice',cards:'practice',exam:'practice',review:'practice',exams:'practice'})[route]||route
 let nav=[['home','house','Home'],['courses','book-open','Courses'],['practice','target','Practice'],['lab','code-xml','Code Lab']]
 $('#top').innerHTML=`<div class="topInner">
 <a href="#home" class="brand" aria-label="Orbit home"><img src="assets/orbit.svg" alt="">Orbit</a>
 <nav class="navs" aria-label="Main">${nav.map(([key,icon,text])=>`<a href="#${key}" class="navLink ${current===key?'active':''}" ${current===key?'aria-current="page"':''}>${ic(icon)}${text}</a>`).join('')}</nav>
 <div class="tools"><button class="stat fire" title="Day streak" aria-label="View study streak" data-do="go:progress">${ic('flame',21,'fill')}${streak()}</button>
 <button class="stat" title="Experience points" data-do="go:progress">${ic('zap',20,'fill')}${xp()} XP</button>
 <i class="sep"></i><button class="avatar" data-do="profile" title="Profile and settings" aria-label="Profile and settings"><img src="assets/avatar.svg" alt=""></button></div>
 </div>`
}
function courseCard(c,i){
 let all=byCourse[i],n=count(all,l=>S.done.includes(l.id)),p=Math.round(n*100/all.length)
 return `<a href="#course/${i}" class="course" ${paint(i)}>${art(i)}
 <div>${badge(['triangle-right','chart-spline','code-xml'][i],21)}<h3>${c.name}</h3><div class="small">${n} of ${all.length} lessons</div></div>
 <div class="row">${bar(p)}<b>${p}%</b></div></a>`
}
function quick(){
 return '<div class="quickGrid">'+[
  ['choose:quiz','timer','Quick quiz','5 questions','#d2a3ff'],
  ['choose:cards','gallery-vertical-end','Flashcards','Recall & revise','#71dbf3'],
  ['go:exams','file-pen-line','Exam mode','50-mark papers','#ffbf76'],
  ['mistakes','rotate-ccw','Mistakes',S.mistakes.length?S.mistakes.length+' to review':'Review answers','#ff94ae']
 ].map(([a,i,t,d,col])=>`<button class="quick" style="--accent:${col}" data-do="${a}">${badge(i,23)}<span><b>${t}</b><small>${d}</small></span></button>`).join('')+'</div>'
}
function home(){
 let l=lessons[S.recent]||lessons[0],repeat=S.done.includes(l.id),resume=S.steps[l.id]>0&&!repeat
 main.innerHTML=`<section class="hero">
  <div class="heroArt"><img src="assets/mission.webp" fetchpriority="high" alt=""></div>
  <div class="heroBody"><div class="caption mission">${ic('rocket',19)}${resume?'Continue learning':"Today's mission"}</div>
  <h1 class="${l.title.length>21?'long':''}">${esc(l.title)}</h1>
  <div class="meta"><span>${ic('book-open',17,'subjectIco')}${courses[l.c].name}</span><b class="dot"></b><span>${ic('clock-3',17)}${l.min} min</span><b class="dot"></b><span>${ic(repeat?'circle-check':'zap',17,repeat?'lime':'lime fill')}${repeat?'Review':'+30 XP'}</span></div>
  <div class="actions"><button data-do="go:lesson/${l.id}" class="btn primary">${ic('play',17,'fill')}${resume?'Resume lesson':repeat?'Review lesson':'Start lesson'}</button><button class="btn ghost" data-do="shuffle" aria-label="Shuffle topic" title="Shuffle topic">${ic('shuffle',18)}<span class="swaptxt">Shuffle</span></button></div></div>
 </section>
 ${section('My courses','<button class="textBtn" data-do="search">'+ic('search',17)+'Search lessons</button>')}
 <div class="courseGrid">${courses.map(courseCard).join('')}</div>
 ${section('Quick practice','<button class="textBtn" data-do="go:saved">'+ic('bookmark',17)+'Saved</button>')}
 ${quick()}
 ${!storageOK?'<p class="footerline">Progress is temporary. Open your profile to export a backup.</p>':''}`
}
const completed=l=>S.done.includes(l.id)
function lessonRow(l){
 return `<a href="#lesson/${l.id}" class="flat" ${paint(l.c)}><span class="badge ${completed(l)?'lime':''}">${ic(completed(l)?'circle-check':S.steps[l.id]?'circle-play':l.c===2?'code-xml':'book-open',20)}</span>
 <span class="grow"><b>${esc(l.title)}</b><small>${courses[l.c].name} · ${l.min} min${completed(l)?' · Completed':S.steps[l.id]?' · In progress':''}</small></span>${S.saved.includes(l.id)?ic('bookmark',17,'accent fill'):''}${ic('chevron-right',18,'muted')}</a>`
}
function groups(list){
 let out='',group=''
 list.forEach(l=>{if(l.group!==group){if(group)out+='</div>';group=l.group
 out+='<h3 class="group">'+esc(group)+' <span>'+count(list,k=>k.group===group&&completed(k))+' / '+count(list,k=>k.group===group)+'</span></h3><div class="chapters">'}
 out+=lessonRow(l)})
 return out+(group?'</div>':'<div class="empty">No lessons found. Try a different topic.</div>')
}
const searchBox=()=>`<div class="search">${ic('search',20)}<input id="find" type="search" placeholder="Search topics, formulas or Python…" aria-label="Search lessons" autocomplete="off"></div>`
function matches(text,ls){
 let terms=text.toLowerCase().trim().split(/\s+/)
 return ls.filter(l=>terms.every(t=>[l.title,l.group,l.rule,l.en,l.hi,l.ex,courses[l.c].name].join(' ').toLowerCase().includes(t)))
}
function library(){
 let b=route==='saved',c=route==='course'?Number(params[0]):-1,course=courses[c],ls=b?S.saved.map(id=>lessons[id]):course?byCourse[c]:lessons
 if(!ls.length){main.innerHTML='<div class="narrow">'+title('Saved lessons','','go:home')+'<div class="panel centerCard">'+badge('bookmark',30)+'<h2>Keep a lesson handy</h2><p class="muted">Tap the bookmark in a lesson to save its formula, example and your notes here.</p>'+btn('go:courses','Browse courses','book-open','primary')+'</div></div>';return}
 let next=ls.find(l=>l.id===S.recent&&!completed(l))||ls.find(l=>!completed(l))||ls[0],n=count(ls,completed)
 main.innerHTML=`<div class="medium">
 ${course?`<div class="row" style="margin-bottom:18px"><button class="textBtn" data-do="go:courses">${ic('chevron-left')}All courses</button>${btn('choose:quiz:'+c,'Quiz me','timer','compact')}</div>
 <section class="panel subjectTop" ${paint(c)}>${art(c)}<span class="caption accent">${c<2?'PSBTE · ':''}${course.code}</span><h1>${course.name}</h1><div class="track"><span class="muted small">${n} of ${ls.length} lessons complete</span><div class="flex" style="margin-top:9px">${bar(n*100/ls.length)}</div></div>
 ${btn('go:lesson/'+next.id,n===ls.length?'Review':S.steps[next.id]||n?'Continue':'Start course','play','primary compact')}</section>`:title(b?'Saved lessons':'Courses',b?'Your bookmarked lessons and notes.':'PSBTE Maths I & II · Python programming',b?'go:home':'',b?'':ib('go:saved','Saved lessons','bookmark'))}
 ${!course&&!b?'<div class="courseGrid breathe">'+courses.map(courseCard).join('')+'</div>':''}
 <div class="breathe">${searchBox()}</div>
 <div id="results">${groups(ls)}</div></div>`
 $('#find').oninput=e=>$('#results').innerHTML=groups(matches(e.target.value,ls))
}
function searchDialog(){
 openDialog('Find a lesson',searchBox()+'<div id="matches" class="chapters breathe"></div>')
 const input=modal.querySelector('#find')
 input.oninput=()=>{let a=matches(input.value,lessons);$('#matches').innerHTML=a.length?a.map(lessonRow).join(''):'<p class="empty">Try “slope”, “loop” or “circle”.</p>'}
 input.oninput();input.focus()
}
function profile(){
 openDialog('Your Orbit',`<div class="stack">
 <a class="flat" href="#progress">${badge('chart-no-axes-column')}<span class="grow"><b>Your progress</b><small>${S.done.length} lessons · ${xp()} XP · ${streak()} day streak</small></span>${ic('chevron-right',17)}</a>
 <div><h4>Explanations</h4><div class="chips" style="margin-top:10px">${btn('language:1','English + Hinglish','',S.hinglish?'active':'')}${btn('language:0','English','',!S.hinglish?'active':'')}</div></div>
 <div><h4>Daily goal</h4><div class="chips" style="margin-top:10px">${[30,60,90].map(n=>btn('goal:'+n,n+' XP','',n===S.goal?'active':'')).join('')}</div></div>
 <hr><h4>Study on another device</h4>
 <p class="muted small">Progress and code stay in this browser. Export a backup before clearing site data, or import it on another device.</p>
 <div class="actions">${btn('export','Export','download','compact')}${btn('import','Import','upload','compact')}</div>
 <details><summary>About the courses</summary><div class="stack small muted"><p>Maths I (0101) and Maths II (0106) practise topics from Punjab PSBTE 2023 onwards papers. Lessons and mock questions are original study material. The exam page links to the May 2026 papers.</p><p>Python follows the Semester 5 topics from basics to modules. Code Lab uses MicroPython in this browser. Some desktop packages are unavailable.</p><a class="lime" href="https://ccetdiploma.edu.in/assets/pdf/psbte/QPPattern.PDF" target="_blank" rel="noopener">Board exam pattern ${ic('external-link',15)}</a></div></details>
 </div>`)
}
function progress(){
 let days=Array.from({length:7},(_,i)=>i-6),p=S.days[day()]||0
 main.innerHTML=`<div class="narrow">${title('Your progress','', 'go:home',ib('profile','Settings','settings'))}<div class="stack">
 <div class="panel stack"><div class="row"><b>Today’s goal</b><b class="lime">${p} / ${S.goal} XP</b></div><div class="flex">${bar(100*p/S.goal)}</div>
 <div class="week">${days.map(i=>{let d=new Date();d.setDate(d.getDate()+i);return '<div class="day '+(S.days[day(i)]!==undefined?'done ':'')+(!i?'today':'')+'"><small>'+d.toLocaleDateString('en',{weekday:'short'})+'</small><br>'+(S.days[day(i)]!==undefined?ic('check'):d.getDate())+'</div>'}).join('')}</div>
 <div class="row"><span class="muted small">Last 7 days</span><b class="flex">${ic('flame',18,'gold fill')}${streak()} day streak</b></div></div>
 <div class="panel three">${[[xp(),'Total XP'],[S.done.length,'Lessons'],[S.answers?Math.round(S.hits/S.answers*100)+'%':'—','Accuracy']].map(([n,t])=>'<div><div class="big">'+n+'</div><small>'+t+'</small></div>').join('')}</div>
 ${courses.map((c,i)=>{let n=count(byCourse[i],completed);return `<a href="#course/${i}" class="flat" ${paint(i)}>${badge(['triangle-right','chart-spline','code-xml'][i])}<div class="grow"><div class="row"><b>${c.name}</b><small>${n} / ${byCourse[i].length}</small></div><div class="flex" style="margin-top:8px">${bar(n/byCourse[i].length*100)}</div></div></a>`}).join('')}
 <div class="row">${btn('go:lab/challenges','Coding tasks · '+S.stars.length+'/'+challenges.length,'code-xml','compact')}${btn('mistakes','Mistakes · '+S.mistakes.length,'rotate-ccw','compact')}</div>
 ${S.records.length?'<h3>Recent results</h3>'+S.records.slice(0,8).map(r=>'<div class="flat row"><div><b>'+esc(r.name)+'</b><small>'+esc(r.day)+'</small></div><b class="lime">'+esc(r.score)+'</b></div>').join(''):''}
 <p class="muted small">Earn 30 XP for each new lesson and 20 XP per new coding challenge. A first correct answer to a quiz question earns 5 XP. Accuracy counts all lesson and quiz attempts.</p></div></div>`
}

function mathDemo(l){
 let id=l.id
 if(![0,1,2,3,4,5,7,15,16,17,22,30,31,36].includes(id))return ''
 let angle=id<=5||id===7,circle=id===17,area=id===36,point=[15,16].includes(id),min=angle?5:area||circle?1:-4,max=angle?85:circle?6:4,start=angle?30:circle?3:point?2:area?3:1
 let label=angle?'Angle':circle?'Radius':area?'Upper limit':point?'Rise':'Point on y = x²'
 return `<div class="liveMath"><svg id="plot" role="img" aria-label="Interactive diagram" viewBox="0 0 340 138"></svg><label class="row small">${label}<b id="value"></b></label><input type="range" id="slider" aria-label="${label}" min="${min}" max="${max}" value="${start}" step="${angle?5:1}"><output for="slider" id="reading"></output></div>`
}
function plot(id){
 let r=$('#slider');if(!r)return
 let v=Number(r.value),angle=id<=5||id===7,shape='',read=''
 const round=v=>Number(v.toFixed(3)),line=(x,y,x2,y2,s='#606178')=>`<line x1="${x}" y1="${y}" x2="${x2}" y2="${y2}" stroke="${s}" stroke-width="1.4"/>`
 const text=(x,y,t)=>`<text x="${x}" y="${y}" fill="#e6e6f5" font-size="13" text-anchor="middle">${t}</text>`
 const point=(x,y)=>`<circle cx="${x}" cy="${y}" r="4" fill="var(--lime)"/>`
 $('#value').textContent=angle?v+'°':v
 if(angle){
 let t=v*Math.PI/180,c=Math.cos(t),s=Math.sin(t),x=105+117*c,y=120-117*s
 shape=`<path d="M105 120H${x}V${y}Z" stroke="var(--accent)" stroke-width="2" fill="#aa84ff21"/>`+line(105,120,253,120)+line(105,120,x,y,'var(--lime)')+point(x,y)+text((105+x)/2,135,id===7?'a':'A')+text(x+15,Math.min(111,(120+y)/2),id===7?'b':'O')+text((105+x)/2-9,(120+y)/2-11,id===7?'r':'H')+text(79,119,v+'°')
 read=id===1?v+'° = '+round(t)+' radians':'sin '+round(s)+'  ·  cos '+round(c)+'  ·  tan '+round(s/c)
 if(id===2)read='sin² θ + cos² θ = '+round(s*s)+' + '+round(c*c)+' = 1'
 if(id===3)read='sin('+v+'° + 30°) = sin '+(v+30)+'° = '+round(Math.sin(t+Math.PI/6))
 if(id===4)read='sin '+2*v+'° = '+round(2*s*c)+'  ·  cos '+2*v+'° = '+round(c*c-s*s)
 if(id===5)read='For A = 10 m, height O = '+round(10*s/c)+' m'
 if(id===7)read='r = 5  ·  z ≈ '+round(5*c)+' + '+round(5*s)+'i'
 }else if(id===17){
 shape=line(80,69,260,69)+line(170,3,170,135)+`<circle cx="170" cy="69" r="${v*10}" fill="#b296fc15" stroke="var(--accent)" stroke-width="2"/>`+line(170,69,170+v*10,69,'var(--lime)')+point(170,69)+text(195,60,'r = '+v)
 read='x² + y² = '+v*v
 }else if(id===15||id===16){
 shape=line(50,69,285,69)+line(102,5,102,133)+line(102,69,222,69-v*13,'var(--accent)')+point(102,69)+point(222,69-v*13)+line(222,69,222,69-v*13,'var(--lime)')+text(73,85,'(0, 0)')+text(255,73-v*13,'(3, '+v+')')
 read='Distance = '+round(Math.hypot(3,v))+'  ·  Slope = '+round(v/3)
 }else{
 const X=t=>170+31*t,Y=t=>117-6*t*t
 const curve=(a,b)=>Array.from({length:81},(_,i)=>a+(b-a)*i/80).map(t=>X(t)+','+Y(t)).join(' ')
 shape=line(17,117,323,117)+line(170,7,170,133)+`<polyline points="${curve(-4.3,4.3)}" fill="none" stroke="var(--accent)" stroke-width="2.2"/>`
 if(id===36){shape+=`<polygon points="170,117 ${curve(0,v)} ${X(v)},117" fill="#73ebd43d"/>`;read='Area from 0 to '+v+' = '+round(v**3/3)}
 else {shape+=line(X(v)-105,Y(v)+12*v*105/31,X(v)+105,Y(v)-12*v*105/31,'var(--lime)');read='y = '+v*v+'  ·  Tangent slope = '+2*v}
 shape+=point(X(v),Y(v))+text(60,24,'y = x²')
 }
 $('#plot').innerHTML=shape;$('#reading').textContent=read;r.oninput=()=>plot(id)
}
function lessonStart(id){
 const l=lessons[id]
 S.recent=id
 lessonState={id,step:S.steps[id]||0,choice:null,options:null}
 save();lesson()
}
function notebook(){
 let l=lessons[lessonState.id]
 if(!S.saved.includes(l.id))S.saved.push(l.id);const bm=$('[data-do=saveLesson]');if(bm){bm.classList.add('lime');bm.setAttribute('aria-label','Remove bookmark');bm.title='Remove bookmark'}
 save()
 openDialog('Lesson notes',`<div class="stack"><span class="accent">${esc(l.title)}</span><textarea rows="7" id="notes" maxlength="8000" placeholder="Write the idea in your own words…" aria-label="Lesson notes">${esc(S.notes[l.id]||'')}</textarea><small>Autosaved in this lesson. Find it under Saved.</small>${btn('close','Done','check','primary')}</div>`)
 $('#notes').oninput=e=>{S.notes[l.id]=e.target.value;save()}
 $('#notes').focus()
}
function qBody(q,o,picked,action,show=true){
 let checked=picked!==null&&show,ok=picked===q.a
 return `<h2>${esc(q.q)}</h2><div class="chapters">${o.map((t,i)=>{
 const cl=checked?t===q.a?'good':picked===t?'bad':'':picked===t?'selected':''
 return `<button class="option ${cl}" ${checked?'disabled':''} data-do="${action}:${i}"><em>${'ABCD'[i]}</em><span class="grow">${esc(t)}</span>${cl?ic(cl==='bad'?'circle-x':'circle-check',20):''}</button>`
 }).join('')}</div>${checked?`<div role="status" class="feedback ${ok?'':'bad'}" style="--accent:${ok?'var(--lime)':'var(--red)'}"><b class="accent flex">${ic(ok?'circle-check':'circle-alert')}${ok?'Correct':"Answer · "+esc(q.a)}</b><p>${esc(q.why)}</p>${!ok&&S.hinglish?'<details class="breathe question-guide"><summary>Samjho in Hinglish</summary><p>'+esc(lessons[q.id].hi)+'</p></details><span class="muted small">Saved in Mistakes for another try.</span>':''}</div>`:''}`
}
function remember(q,ok,practice=false){
 S.answers++
 if(ok)S.hits++
 if(!ok&&!S.mistakes.includes(q.key))S.mistakes.push(q.key)
 if(ok&&practice)S.mistakes=S.mistakes.filter(k=>k!==q.key)
 S.seen[q.key]=(S.seen[q.key]||0)+1
 save()
}
function lesson(){
 let u=lessonState,l=lessons[u.id],c=courses[l.c],s=u.step,q=l.qs[s-2],body='',footer=''
 const smallTitle=['Concept','Worked example','Check 1 of 2','Check 2 of 2'][s]
 if(s===0){
 body=`<h2>${esc(l.title)}</h2><p>${esc(l.en)}</p>${formulaText(l)}${mathDemo(l)}${S.hinglish?'<div class="hint"><b class="flex accent">'+ic('lightbulb')+'Hinglish</b><p>'+esc(l.hi)+'</p></div>':''}`
 }else if(s===1){
 body=`<h2>${esc(l.c===2?'Try it in Python':l.ex)}</h2>${l.c===2?inlineCode(l):''}${seq(l.steps)}`
 }else if(q){
 if(!u.options)u.options=shuffle(q.choices)
 body=qBody(q,u.options,u.choice,'answer')
 if(u.choice===null)body+='<details><summary class="small">Show hint</summary><p>'+esc(l.rule)+'</p></details>'
 }
 const ready=!q||u.choice!==null,wrong=q&&ready&&u.choice!==q.a
 footer=`<div class="studyFoot">${s?btn('step:-1','Back','','ghost'):btn('note','Notes','notebook-pen','ghost')}${ready?btn(wrong?'retry':'step:1',wrong?'Try again':s===0?'See example':s===1?'Test yourself':s===2?'Next question':'Finish lesson',wrong?'rotate-ccw':s===3?'check':'','primary'):btn('note','Notes','notebook-pen','ghost')}</div>`
 main.innerHTML=`<div class="narrow" ${paint(l.c)}><div class="lessonHeader">${ib('go:course/'+l.c,'Exit to course','x')}<div class="crumb"><b class="small">${c.name} · ${esc(l.group)}</b>${bar(25*(s+1))}</div>${ib('saveLesson',S.saved.includes(l.id)?'Remove bookmark':'Save lesson','bookmark',S.saved.includes(l.id)?'lime':'')}</div>
 <article class="panel study"><div class="row"><span class="caption accent">${smallTitle}</span><span class="muted small">${s+1} / 4</span></div>${body}${footer}</article>
 ${s?'<div class="row footerline"><span>'+esc(l.title)+'</span>'+ib('note','Edit notes','notebook-pen','plain')+'</div>':''}</div>`
 plot(l.id)
 if(l.c===2&&s===1)bindEditor('example'+l.id,l.ex)
}
function finishLesson(){
 let l=lessons[lessonState.id],fresh=!completed(l)
 delete S.steps[l.id]
 if(fresh)S.done.push(l.id)
 let next=byCourse[l.c].find(t=>!completed(t)&&t.id>l.id)||byCourse[l.c].find(t=>!completed(t))
 S.recent=(next||lessons.find(t=>!completed(t))||l).id
 earn(fresh?30:0)
 main.innerHTML=`<div class="narrow panel centerCard">${badge('award',36)}<span class="caption lime">${fresh?'+30 XP':'Review complete'}</span><h1>${esc(l.title)}</h1><p class="muted">Both answers correct. ${S.mistakes.some(k=>questions[k].id===l.id)?'Try the missed question again in Practice to clear it.':'You can review this lesson any time.'}</p>${formulaText(l)}<div class="actions center">${btn('go:home','Home','house','ghost')}${next?btn('go:lesson/'+next.id,'Next lesson','play','primary'):btn('choose:quiz:'+l.c,'Course quiz','target','primary')}</div>${next?'<small>Up next · '+esc(next.title)+'</small>':''}</div>`
}
function practice(){
 main.innerHTML=`<div class="medium">${title('Practice','Pick a short drill or sit a full paper.')}${quick()}
 ${section('Pick a subject')}<div class="stack">${courses.map((c,i)=>`<div class="flat wrap" ${paint(i)}>${badge(i===2?'code-xml':i?'chart-spline':'triangle-right')}<span class="grow"><b>${c.name}</b><small>${byCourse[i].length*2} questions</small></span><div class="actions">${btn('choose:cards:'+i,'Cards','','compact')}${btn('choose:quiz:'+i,'Quiz','','compact active')}</div></div>`).join('')}</div>
 ${section('Revision sheets')}<div class="stack">${courses.map((c,i)=>`<button class="flat" data-do="go:review/${i}" ${paint(i)}>${badge(i===2?'square-terminal':'sigma')}<span class="grow"><b>${c.name} · ${i===2?'Syntax':'Formulas'}</b><small>Open any topic for a full example</small></span>${ic('chevron-right')}</button>`).join('')}</div></div>`
}
function sheets(n){
 main.innerHTML='<div class="narrow">'+title(courses[n].name+(n===2?' syntax':' formulas'),'Tap a rule to open the lesson.','go:practice')+searchBox()+'<div class="chapters breathe" id="rules"></div></div>'
 const render=ls=>$('#rules').innerHTML=ls.map(l=>`<a class="flat" href="#lesson/${l.id}" ${paint(n)}><span class="grow"><small>${esc(l.title)}</small><b class="accent">${esc(l.rule)}</b></span>${ic('chevron-right')}</a>`).join('')||'<p class="empty">No matching rules.</p>'
 render(byCourse[n]);$('#find').oninput=e=>render(matches(e.target.value,byCourse[n]))
}
function pickMode(type,c=-1){
 let isQuiz=type==='quiz'
 openDialog(isQuiz?'Quick quiz':'Flashcards',`<div class="stack"><p class="muted">${isQuiz?'5 questions with instant explanations. Unseen topics come first.':'Flip each card to reveal the rule. Repeat the ones you find hard.'}</p>${(c<0?[-1,0,1,2]:[c]).map(i=>btn('begin:'+type+':'+i,i<0?'Mixed subjects':courses[i].name,i<0?'shuffle':i===2?'code-xml':'book-open',c>=0?'primary':'')).join('')}${!isQuiz&&S.saved.length&&c<0?btn('begin:cards:-2','Saved lessons','bookmark'):''}</div>`)
}
function startQuiz(c,mistakes=false){
 let qs=mistakes?shuffle(S.mistakes.map(k=>questions[k])):shuffle(Object.values(questions).filter(q=>c<0||q.c===c)).sort((a,b)=>(S.seen[a.key]||0)-(S.seen[b.key]||0)).slice(0,5)
 if(!qs.length){openDialog('Mistakes','<div class="centerCard"><div class="lime">'+ic('circle-check',36)+'</div><h3>No missed questions</h3><p class="muted">Miss a question in a lesson or quiz and it will appear here. A correct practice answer clears it.</p>'+btn('choose:quiz','Start a quiz','timer','primary')+'</div>');return}
 quiz={c,mistakes,qs,index:0,picked:null,points:0,right:0,wrong:[],name:mistakes?'Mistake review':c<0?'Mixed quiz':courses[c].name+' quiz'}
 go('quiz')
}
function quizView(){
 if(!quiz){go('practice',true);return}
 let u=quiz,q=u.qs[u.index]
 if(!q){
 if(!u.logged){S.records.unshift({name:u.name,day:day(),score:u.right+' / '+u.qs.length});S.records=S.records.slice(0,24);u.logged=true;save()}
 main.innerHTML=`<div class="narrow panel centerCard">${badge('trophy',36)}<span class="caption lime">Quiz complete · +${u.points} XP</span><h1>${u.right} / ${u.qs.length} correct</h1><p class="muted">${u.wrong.length?'Review the explanations below or try your mistakes again.':'All clear. Try another subject or choose a new lesson.'}</p><div class="actions center">${btn('go:practice','Practice','','ghost')}${u.wrong.length?btn('mistakes','Retry mistakes','rotate-ccw','primary'):btn('begin:quiz:'+u.c,'New quiz','shuffle','primary')}</div></div>
 <div class="narrow stack breathe">${u.wrong.map(q=>'<div class="panel stack"><b>'+esc(q.q)+'</b><strong class="lime">'+esc(q.a)+'</strong><p>'+esc(q.why)+'</p>'+btn('go:lesson/'+q.id,'Review lesson','book-open','compact')+'</div>').join('')}</div>`;return
 }
 if(!u.options)u.options=shuffle(q.choices)
 main.innerHTML=`<div class="narrow" ${paint(q.c)}><div class="lessonHeader">${ib('go:practice','Exit quiz','x')}<div class="crumb"><b>${u.name}</b>${bar((u.index+1)/u.qs.length*100)}</div><b class="lime small">+${u.points} XP</b></div><article class="panel study"><div class="row"><span class="caption accent">${courses[q.c].name}</span><small>${u.index+1} / ${u.qs.length}</small></div>${qBody(q,u.options,u.picked,'quizPick')}${u.picked!==null?btn('quizNext',u.index+1===u.qs.length?'See results':'Next question','','primary'):''}</article></div>`
}
function startFlash(c){
 let all=c===-2?S.saved.map(i=>lessons[i]):c<0?lessons:byCourse[c]
 flash={pile:shuffle(all),known:0,n:all.length,flip:false,c};go('cards')
}
function cards(){
 if(!flash){go('practice',true);return}
 let u=flash,l=u.pile[0]
 if(!l){main.innerHTML='<div class="narrow panel centerCard">'+badge('badge-check',34)+'<h1>'+u.known+' cards reviewed</h1>'+btn('go:practice','Finish','check','primary')+'</div>';return}
 main.innerHTML=`<div class="narrow" ${paint(l.c)}>${title('Flashcards','','go:practice','<small>'+u.known+' / '+u.n+' recalled</small>')}<div class="stack"><div class="flex">${bar(100*u.known/u.n)}</div>
 <button class="panel flash" data-do="flip"><span class="caption accent">${courses[l.c].name} · ${u.flip?'Rule':'Recall'}</span><h2>${esc(u.flip?l.rule:l.title)}</h2>${u.flip?'<p>'+esc(S.hinglish?l.hi:l.en)+'</p>':''}<small class="flex">${ic('rotate-ccw',16)}Tap to flip</small></button>
 ${u.flip?'<div class="actions">'+btn('rate:0','Repeat later','rotate-ccw','grow')+btn('rate:1','Got it','check','primary grow')+'</div>':btn('flip','Reveal answer','gallery-vertical-end','primary')}
 <div class="center">${btn('go:lesson/'+l.id,'Open lesson','book-open','ghost compact')}</div></div></div>`
}
function editorBox(code,token,simple=false){
 return `<div class="stack" style="gap:10px"><div class="row"><span class="flex small muted">${ic('square-terminal',17)}main.py</span><div class="flex">${!simple?ib('copy','Copy code','copy','plain'):''}${ib('resetCode','Restore starter code','rotate-ccw','plain')}</div></div>
 <textarea class="editor" id="code" aria-label="Python code" wrap="off" maxlength="32000" spellcheck="false" autocapitalize="off" autocorrect="off" autocomplete="off" ${simple?'style="min-height:105px;height:'+Math.min(310,code.split('\n').length*27+48)+'px"':''}>${esc(S.drafts[token]??code)}</textarea>
 <div class="keys">${['Tab',':','(',')','[',']','=','"','_'].map((k,i)=>'<button class="key" data-do="type:'+i+'">'+esc(k)+'</button>').join('')}</div>
 <details ${S.inputs[token]?'open':''}><summary class="small">Program input</summary><textarea id="stdin" rows="2" autocomplete="off" autocorrect="off" aria-label="Program input" placeholder="One line per input() call" maxlength="6000">${esc(S.inputs[token]||'')}</textarea></details>
 <div class="row"><small>${simple?'MicroPython':'MicroPython · Local'}</small><button class="btn primary" data-do="run" id="run">${ic('play',16,'fill')}Run code</button></div>
 </div>`
}
function inlineCode(l){
 return editorBox(l.ex,'example'+l.id,true)+'<div id="inlineOut" hidden><pre class="codeArea" role="status" id="output"></pre></div>'
}
const starter=(i,solution=false)=>{let t=challenges[i];return 'def '+t[2]+'('+t[3]+'):\n    '+t[solution?7:4].replaceAll('↵','\n')+'\n\nprint('+t[2]+'('+t[5][0][0].map(x=>JSON.stringify(x)).join(', ')+'))'}
function lab(){
 let mode=params[0]||'free',idx=Number(params[1]||0)
 if(mode==='challenges'&&!challenges[idx])idx=0
 let guided=mode==='challenges',ex=mode==='examples'
 if(ex&&!byCourse[2][idx])idx=0
 let task=challenges[idx],l=byCourse[2][idx],token=guided?'task'+idx:ex?'example'+l.id:'free'
 let code=guided?starter(idx):ex?l.ex:'# Change the scores and press Run\nscores = [12, 18, 25]\n\nfor level, score in enumerate(scores, 1):\n    print("Level", level, "=", score)\n\nprint("Total XP", sum(scores))'
 main.innerHTML=`${title('Code Lab','Write and run Python in your browser.','','<span class="hidePhone tag">'+ic('trophy',16)+S.stars.length+' / '+challenges.length+' solved</span>')}
 <div class="tabbar" style="max-width:550px;margin-bottom:18px">${[['free','Playground'],['examples','Examples'],['challenges','Challenges']].map(([k,t])=>btn('go:lab/'+k,t,'',mode===k?'active':'')).join('')}</div>
 <div class="labGrid"><div class="panel stack">${guided||ex?`<select id="selectLab" aria-label="${guided?'Challenge':'Example'}">${(guided?challenges:byCourse[2]).map((x,i)=>'<option value="'+i+'" '+(i===idx?'selected':'')+'>'+(i+1)+'. '+(guided&&S.stars.includes(i)?'✓ ':'')+esc(guided?x[0]:x.title)+'</option>').join('')}</select><p>${esc(guided?task[1]:l.en)}</p>${guided?'<div class="hint small">Example · '+esc(starter(idx).split('print(')[1].slice(0,-1))+' should return '+esc(String(task[5][0][1]).replace(/^true$/,'True'))+'</div>':''}`:''}
 ${editorBox(code,token)}</div>
 <div class="stack"><div class="panel stack"><div class="row"><h3 class="flex">${ic('terminal',20,'lime')}Output</h3><span class="muted mini" id="runtime"></span></div><pre class="codeArea muted" role="status" id="output">Run your code to see the result.</pre><div id="tests" hidden></div></div>
 ${guided?`<div class="panel stack"><h3>Stuck?</h3><details><summary>Get a hint</summary><p>${esc(task[6])}</p></details><details><summary>See solution</summary><pre class="codeArea">${esc(starter(idx,true))}</pre></details>${btn('go:lab/challenges/'+((idx+1)%challenges.length),'Next challenge','target')}</div>`:
 ex?`<div class="panel stack"><h3>How it works</h3>${seq(l.steps)}${S.hinglish?'<div class="hint">'+esc(l.hi)+'</div>':''}${btn('go:lesson/'+l.id,'Open lesson','book-open')}</div>`:
 `<div class="panel stack"><h3>Try a challenge</h3><p class="muted">Write a score counter and test it against three different games.</p>${btn('go:lab/challenges','Open challenges','target')}<details><summary class="small">Runner details</summary><p class="small muted">Code runs in a fresh MicroPython worker with an 8-second limit. Use Program input for input() calls. Most Python basics work. Desktop-only packages such as pandas are unavailable.</p></details></div>`}
 </div></div>`
 if(guided||ex)$('#selectLab').onchange=e=>go('lab/'+mode+'/'+e.target.value)
 bindEditor(token,code,guided?idx:-1)
}
function writeKey(v){
 const t=$('#code');if(!t)return
 t.setRangeText(v,t.selectionStart,t.selectionEnd,'end');t.focus();t.oninput()
}
function bindEditor(token,base,challenge=-1){
 activeLab={token,base,challenge}
 const code=$('#code'),stdin=$('#stdin')
 code.oninput=()=>{S.drafts[token]=code.value;save();if($('#runtime'))$('#runtime').textContent='Edited';if($('#tests'))$('#tests').hidden=true}
 stdin.oninput=()=>{S.inputs[token]=stdin.value;save()}
 code.onkeydown=e=>{
 if(e.key==='Tab'&&!e.shiftKey){e.preventDefault();writeKey('    ')}
 if(e.key==='Enter'){
 e.preventDefault()
 if(e.ctrlKey||e.metaKey)runPython()
 else{let line=code.value.slice(0,code.selectionStart).split('\n').pop();writeKey('\n'+line.match(/^\s*/)[0]+(line.trimEnd().endsWith(':')?'    ':''))}
 }}
}
function stopWorker(){
 clearTimeout(timeout);if(worker){worker.terminate();worker=null}
 if($('#run'))$('#run').innerHTML=ic('play',16,'fill')+'Run code'
}
function runPython(){
 const output=$('#output'),tests=$('#tests'),i=activeLab.challenge,task=challenges[i]
 if($('#inlineOut'))$('#inlineOut').hidden=false
 if(worker){stopWorker();output.textContent='Execution stopped.';return}
 if(tests){tests.hidden=true;tests.innerHTML=''}
 output.className='codeArea';output.textContent='Running…'
 let engine
 function done({out='',error='',results=[]}){
 if(engine!==worker)return
 stopWorker()
 if($('#runtime'))$('#runtime').textContent=error?'Check code':'Finished'
 output.textContent=out+(out&&error?'\n':'')+error||'No output. Use print() to show a value.'
 if(error){
 output.classList.add('red')
 const tips=[['IndentationError','Align each block with four spaces.'],['SyntaxError','Check the colon, brackets and quotes on this line.'],['NameError','Check spelling and define each name before using it.'],['TypeError','Check your data types. Try int() for numbers read from input.'],['ZeroDivisionError','Check that the divisor is not zero.'],['ValueError','Check that the input can be converted to the requested type.']]
 for(const [key,help] of tips)if(error.includes(key)){output.textContent+='\n\n'+help;break}
 }else if(task&&tests&&Array.isArray(results)&&results.length===task[5].length){
 let won=results.every(r=>r.ok),fresh=won&&!S.stars.includes(i)
 if(fresh){S.stars.push(i);earn(20);let opt=$('#selectLab').selectedOptions[0];opt.textContent=opt.textContent.replace('. ','. ✓ ');if($('.hidePhone.tag'))$('.hidePhone.tag').innerHTML=ic('trophy',16)+S.stars.length+' / '+challenges.length+' solved'}
 tests.hidden=false
 tests.innerHTML='<b class="'+(won?'lime':'gold')+'">'+count(results,r=>r.ok)+' / '+results.length+' tests passed'+(fresh?' · +20 XP':'')+'</b>'+results.map(r=>`<div class="test"><span class="flex ${r.ok?'lime':'red'}">${ic(r.ok?'circle-check':'circle-x',18)}<code>${esc(r.call)}</code></span><small>Expected ${esc(r.expected)} · Got ${esc(r.actual)}</small></div>`).join('')
 }
 if(output.getBoundingClientRect().bottom>innerHeight-95)output.scrollIntoView({block:'center'})
 }
 try{
 engine=worker=new Worker('python/runner.js',{type:'module'})
 $('#run').innerHTML=ic('x',16)+'Stop'
 worker.onmessage=e=>done(e.data)
 worker.onerror=e=>done({error:'The Python runner could not start. Reload with a connection and try again. '+(e.message||'')})
 worker.postMessage({code:$('#code').value,input:$('#stdin').value,fn:task?.[2],tests:task?.[5]})
 timeout=setTimeout(()=>done({error:'Stopped after 8 seconds. Check loop conditions or reduce the input size.'}),8000)
 }catch(e){output.textContent='Cannot start Python here. Open Orbit in a current browser.';stopWorker()}
}
const secs=[['A',0,12,9,1],['B',12,19,5,4],['C',19,24,3,7]]
const segment=i=>secs.find(([,a,b])=>i>=a&&i<b)
const clock=ms=>{let s=Math.max(0,Math.ceil(ms/1000));return pad(Math.floor(s/3600))+':'+pad(Math.floor(s/60)%60)+':'+pad(s%60)}
function exams(){
 main.innerHTML=`<div class="medium">${title('Exam mode','PSBTE · 2023 onwards · Original mock papers','go:practice')}
 <div class="two">${courses.slice(0,2).map((c,i)=>{
 let e=S.exams[i]
 return `<article class="panel subjectTop" ${paint(i)}>${art(i)}<span class="caption accent">${c.code}</span><h2>${c.name}</h2><small>3 hours · 50 marks</small>${btn('examOpen:'+i,e?e.finished?'Review results':'Resume mock':'Start mock',e?'file-text':'timer','primary compact')}${e?.finished?btn('examNew:'+i,'New attempt','rotate-ccw','compact'):''}
 <a class="textBtn small" href="${c.paper}" target="_blank" rel="noopener">May 2026 paper ${ic('external-link',15)}</a></article>`}).join('')}</div>
 ${section('How marks work')}<article class="panel stack">${secs.map(([s,a,b,n,m])=>`<div class="row"><b>Section ${s}</b><span class="muted small">Attempt ${n} of ${b-a}</span><b class="lime">${n} × ${m} = ${n*m}</b></div>`).join('')}<hr>
 <p>Orbit marks Section A automatically. For B and C, write your working here or on paper and compare it with the worked solutions after submission. Give yourself a mark for each correct step.</p><p class="small muted">Each attempt draws new objective questions from your course. The written problems stay the same, so you can compare your steps across attempts.</p>
 </article></div>`
}
function examOpen(i,force=false){
 if(S.exams[i]&&!force){examIndex=0;go('exam/'+i);return}
 openDialog('Start '+courses[i].name+' mock?',`<div class="stack"><p>You have 3 hours. The timer keeps running if you leave. Answers are saved in this browser.</p><p class="muted">Choose 9 questions in A, 5 in B and 3 in C. Submit early at any time.</p>${force?'<p class="gold">Starting replaces the previous answer sheet for this subject.</p>':''}${btn('examStart:'+i,'Start timer','timer','primary')}${btn('close','Cancel')}</div>`)
}
function newExam(c){
 let items=shuffle(byCourse[c]).slice(0,12).map(l=>{let q=random(l.qs);return {key:q.key,opts:shuffle(q.choices)}})
 S.exams[c]={items,answers:{},paper:[],marks:{},end:Date.now()+10800000,finished:false,index:0}
 save();go('exam/'+c)
}
const attempted=(e,i)=>!!(e.answers[i]?.trim()||e.paper.includes(i))
const sectionDone=(e,s)=>count(Array.from({length:s[2]-s[1]},(_,n)=>s[1]+n),i=>attempted(e,i))
function examPage(c){
 let e=S.exams[c]
 if(!e){go('exams',true);return}
 if(e.finished){summary(c);return}
 if(e.end<=Date.now()){submit(c);return}
 clearInterval(ticker)
 examIndex=e.index||0
 let i=examIndex,s=segment(i),n=sectionDone(e,s),q=e.items[i],a=e.answers[i]||'',disabled=n>=s[3]&&!attempted(e,i)
 main.innerHTML=`<div class="medium" style="max-width:1020px">
 <div class="pageHeading">${ib('go:exams','Save and exit','x')}<div class="grow"><h2>${courses[c].name} mock</h2><small>50 marks</small></div><div class="timing flex lime">${ic('timer')}<span id="clock">${clock(e.end-Date.now())}</span></div></div>
 <div class="examgrid">
 <article class="panel study"><div class="row"><span class="caption lime">Question ${s[0]} · ${i-s[1]+1}</span><small>${s[4]} mark${i>=12?'s':''}</small></div>
 ${disabled?'<div class="hint">You have chosen '+s[3]+' questions in section '+s[0]+'. Clear another answer in this section to switch.</div>':''}
 ${i<12?qBody(questions[q.key],q.opts,a||null,'examPick',false):`<h3>${esc(written[c][i-12][0])}</h3>
 <textarea rows="7" id="working" ${disabled?'disabled':''} aria-label="Your written answer" maxlength="9000" placeholder="Write your steps here, or work on paper and tap the button below.">${esc(a)}</textarea>
 <button ${disabled?'disabled':''} class="btn ${e.paper.includes(i)?'active':''}" data-do="paper">${ic(e.paper.includes(i)?'square-check-big':'pencil')}Answered on paper</button>`}
 <div class="row"><button class="textBtn" data-do="examClear">${ic('rotate-ccw',16)}Clear answer</button><small id="chosen">${n} of ${s[3]} chosen</small></div>
 <div class="studyFoot">${i?btn('examJump:'+(i-1),'Previous','','ghost'):'<span></span>'}${i===23?btn('confirmSubmit','Submit mock','check','primary'):btn('examJump:'+(i+1),'Next','','primary')}</div></article>
 <aside class="panel stack" id="navigator"></aside></div></div>`
 if(disabled)document.querySelectorAll('.option').forEach(b=>b.disabled=true)
 if($('#working'))$('#working').oninput=v=>{e.answers[i]=v.target.value;save();navExam(e)}
 navExam(e)
 ticker=setInterval(()=>{if(e.end<=Date.now()){modal.close();submit(c)}else if($('#clock'))$('#clock').textContent=clock(e.end-Date.now())},1000)
}
function navExam(e){
 let seg=segment(examIndex)
 $('#chosen').textContent=sectionDone(e,seg)+' of '+seg[3]+' chosen'
 $('#navigator').innerHTML=secs.map(s=>`<div class="row"><b>Section ${s[0]}</b><small>${sectionDone(e,s)} / ${s[3]} chosen</small></div><div class="examnav">${Array.from({length:s[2]-s[1]},(_,n)=>btn('examJump:'+(n+s[1]),n+1,'',(attempted(e,n+s[1])?'answered ':'')+(examIndex===n+s[1]?'current':''))).join('')}</div>`).join('')+btn('confirmSubmit','Submit mock','check','ghost')
}
function points(e){
 let auto=count(e.items,({key},i)=>e.answers[i]===questions[key].a),manual=Object.values(e.marks).reduce((a,b)=>a+b,0)
 return {auto,manual,total:auto+manual}
}
function submit(c){
 clearInterval(ticker)
 const e=S.exams[c]
 if(!e.finished){
 e.finished=true
 e.items.forEach(({key},i)=>{if(e.answers[i]&&e.answers[i]!==questions[key].a&&!S.mistakes.includes(key))S.mistakes.push(key)})
 earn(0)
 }
 summary(c)
}
function summary(c){
 let e=S.exams[c],{auto,manual,total}=points(e)
 let missing=written[c].filter((_,n)=>attempted(e,n+12)&&e.marks[n+12]===undefined).length
 main.innerHTML=`<div class="narrow">${title(courses[c].name+' results','','go:exams')}<div class="panel stack">
 <div class="row"><div><small>Score so far</small><h1 class="lime" id="total">${total} / 50</h1></div>${badge('file-text',24)}</div>
 <div class="flex" id="marked">${bar(total*2)}</div>
 <div class="row"><span class="small">Section A · ${auto} / 9</span><span class="small" id="manual">B & C · ${manual} / 41</span></div>
 <p class="muted small" id="pending">${missing?missing+(missing===1?' written answer':' written answers')+' left to mark. Open each solution and score your work.':'No written answers left to mark.'}</p></div>
 ${section('Section A')}<div class="chapters">${e.items.map(({key},i)=>{let q=questions[key],a=e.answers[i];return `<details><summary class="${a?a===q.a?'lime':'red':'muted'}">${i+1}. ${esc(q.q)} · ${!a?'Skipped':a===q.a?'Correct':'Missed'}</summary><p>Your answer · ${esc(a||'—')}</p><p class="lime">Correct · ${esc(q.a)}</p><p class="muted">${esc(q.why)}</p></details>`}).join('')}</div>
 ${secs.slice(1).map(s=>section('Section '+s[0])+'<div class="chapters">'+written[c].slice(s[1]-12,s[2]-12).map(([q,a],k)=>{
 const i=s[1]+k,taken=attempted(e,i)
 return `<details><summary>${k+1}. ${esc(q)} <small id="score${i}"> · ${taken?(e.marks[i]??'—')+' / '+s[4]:'Skipped'}</small></summary><div class="stack">
 ${e.answers[i]?'<pre class="codeArea">'+esc(e.answers[i])+'</pre>':''}${e.paper.includes(i)?'<small>Answered on paper</small>':''}
 ${seq(a.split('|'))}${taken?'<label class="row">Your marks<select aria-label="Mark answer '+s[0]+(k+1)+'" data-grade="'+i+'" class="scoreInput"><option value="">—</option>'+Array.from({length:s[4]+1},(_,j)=>'<option '+(j===e.marks[i]?'selected':'')+'>'+j+'</option>').join('')+'</select></label>':''}
 </div></details>`
 }).join('')+'</div>').join('')}
 <div class="studyFoot breathe">${btn('go:exams','Exam mode')}${btn('top','See score','trophy','primary')}</div></div>`
 document.querySelectorAll('[data-grade]').forEach(el=>el.onchange=()=>{
 let i=+el.dataset.grade
 if(el.value==='')delete e.marks[i];else e.marks[i]=+el.value
 save()
 let p=points(e),left=written[c].filter((_,n)=>attempted(e,n+12)&&e.marks[n+12]===undefined).length
 $('#manual').textContent='B & C · '+p.manual+' / 41';$('#total').textContent=p.total+' / 50';$('#marked').innerHTML=bar(p.total*2)
 $('#pending').textContent=left?left+(left===1?' written answer':' written answers')+' left to mark.':'No written answers left to mark.'
 $('#score'+i).textContent=' · '+(e.marks[i]??'—')+' / '+segment(i)[4]
 })
 window.scrollTo(0,0)
}
function go(url,replace=false){
 modal.close()
 if(replace){history.replaceState(null,'','#'+url);render();return}
 if(location.hash==='#'+url)render()
 else location.hash=url
}
function render(){
 clearInterval(ticker);stopWorker();modal.close()
 ;[route,...params]=(location.hash.slice(1)||'home').split('/')
 if((['course','review','lesson','exam'].includes(route))&&(!/^\d+$/.test(params[0])||Number(params[0])>=(route==='exam'?2:route==='lesson'?lessons.length:3)))route='home'
 let n=Number(params[0])
 header()
 const pages={home,courses:library,course:library,saved:library,progress,lesson:()=>lessonStart(n),lab,practice,quiz:quizView,cards,review:()=>sheets(n),exams,exam:()=>examPage(n)}
 if(Object.hasOwn(pages,route))pages[route]();else home()
 document.title='Orbit · '+(main.querySelector('h1,h2')?.textContent||'Maths & Python')
 window.scrollTo(0,0)
}
function exportProgress(){
 const a=document.createElement('a'),u=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}))
 a.href=u;a.download='orbit-'+day()+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),3000)
}
function validate(obj){
 const plain=x=>x&&typeof x==='object'&&Object.getPrototypeOf(x)===Object.prototype
 const id=n=>Number.isInteger(n)&&!!lessons[n]
 const check=ok=>{if(!ok)throw Error('Invalid progress file')}
 check(plain(obj)&&obj.version===1&&id(obj.recent)&&[30,60,90].includes(obj.goal)&&typeof obj.hinglish==='boolean')
 for(let k of ['saved','done','stars','mistakes','earned']){
 check(Array.isArray(obj[k])&&obj[k].every(x=>k==='stars'?Number.isInteger(x)&&!!challenges[x]:k==='mistakes'||k==='earned'?typeof x==='string'&&Object.hasOwn(questions,x):id(x)))
 }
 for(let k of ['days','notes','inputs','drafts','steps','exams','seen'])check(plain(obj[k]))
 for(let k of ['notes','inputs','drafts'])check(Object.values(obj[k]).every(v=>typeof v==='string'))
 for(let k of ['days','seen'])check(Object.values(obj[k]).every(n=>Number.isSafeInteger(n)&&n>=0))
 check(Object.values(obj.steps).every(n=>[0,1,2,3].includes(n)))
 check(Number.isSafeInteger(obj.hits)&&Number.isSafeInteger(obj.answers)&&Array.isArray(obj.records)&&obj.records.every(plain))
 for(let [c,e] of Object.entries(obj.exams)){
 check(['0','1'].includes(c)&&plain(e)&&Array.isArray(e.items)&&e.items.length===12&&e.items.every(it=>plain(it)&&Object.hasOwn(questions,it.key)&&Array.isArray(it.opts)&&it.opts.every(t=>questions[it.key].choices.includes(t))))
 check(Number.isFinite(e.end)&&Number.isInteger(e.index)&&e.index>=0&&e.index<24&&plain(e.answers)&&Object.values(e.answers).every(x=>typeof x==='string')&&Array.isArray(e.paper)&&plain(e.marks)&&Object.values(e.marks).every(n=>Number.isInteger(n)&&n>=0&&n<=7))
 }
 return Object.fromEntries(Object.keys(initial()).map(k=>[k,obj[k]??initial()[k]]))
}
let importing
$('#backup').onchange=async e=>{
 let file=e.target.files[0];e.target.value='';if(!file)return
 try{if(file.size>6e6)throw Error()
 importing=validate(JSON.parse(await file.text()))
 openDialog('Import progress?',`<div class="stack"><p>This backup contains ${importing.done.length} completed lessons. It will replace the current progress, code and notes in this browser.</p>${btn('confirmImport','Replace progress','upload','primary')}${btn('close','Cancel')}</div>`)
 }catch{openDialog('Cannot read backup','<p>Choose a JSON backup exported from Orbit.</p>')}
}
document.addEventListener('click',async e=>{
 const el=e.target.closest('[data-do]')
 if(!el||el.disabled)return
 const [a,arg,arg2]=el.dataset.do.split(':'),n=Number(arg),u=lessonState,c=+params[0],ex=S.exams[c]
 if(modal.open&&!['language','goal','export','import'].includes(a))modal.close()
 switch(a){
 case 'close':break
 case 'top':window.scrollTo(0,0);break
 case 'go':go(arg);break
 case 'shuffle':{
 let pool=lessons.filter(l=>l.id!==S.recent&&!completed(l))
 let options=pool.length?pool:lessons.filter(l=>l.id!==S.recent)
 let another=options.filter(l=>l.c!==lessons[S.recent].c)
 S.recent=random(another.length?another:options).id;save();home();break}
 case 'profile':profile();break
 case 'goal':S.goal=n;save();if(route==='progress')progress();profile();break
 case 'language':S.hinglish=!!n;save();if(route==='lesson')lesson();if(route==='cards')cards();if(route==='lab')lab();profile();break
 case 'export':exportProgress();break
 case 'import':$('#backup').click();break
 case 'confirmImport':if(importing){S=importing;save();importing=null;quiz=null;flash=null;go('home')}break
 case 'search':searchDialog();break
 case 'note':notebook();break
 case 'saveLesson':{let yes=toggle(S.saved,u.id);el.classList.toggle('lime',yes);el.title=el.ariaLabel=yes?'Remove bookmark':'Save lesson';toast(yes?'Saved to your lessons':'Bookmark removed');break}
 case 'step':{
 stopWorker()
 if(n===1&&u.step===3)finishLesson()
 else{u.step=Math.max(0,u.step+n);u.choice=null;u.options=null;S.steps[u.id]=u.step;save();lesson()}
 window.scrollTo(0,0);break}
 case 'answer':{if(u.choice!==null)break
 const q=lessons[u.id].qs[u.step-2];u.choice=u.options[n];remember(q,q.a===u.choice);lesson();showFeedback();break}
 case 'retry':u.choice=null;u.options=null;lesson();window.scrollTo(0,0);break
 case 'choose':pickMode(arg,arg2===undefined?-1:+arg2);break
 case 'begin':if(arg==='quiz')startQuiz(+arg2);else startFlash(+arg2);break
 case 'mistakes':startQuiz(-1,true);break
 case 'quizPick':{
 if(quiz.picked!==null)break
 const q=quiz.qs[quiz.index];quiz.picked=quiz.options[n]
 const ok=quiz.picked===q.a
 if(ok){quiz.right++;if(!S.earned.includes(q.key)){S.earned.push(q.key);quiz.points+=5;earn(5)}else earn(0)}else quiz.wrong.push(q)
 remember(q,ok,true);quizView();showFeedback();break}
 case 'quizNext':quiz.index++;quiz.picked=null;quiz.options=null;quizView();window.scrollTo(0,0);break
 case 'flip':flash.flip=!flash.flip;cards();break
 case 'rate':{let l=flash.pile.shift();if(n){flash.known++;earn(0)}else flash.pile.push(l);flash.flip=false;cards();break}
 case 'type':writeKey(['    ',':','(',')','[',']','=','"','_'][n]);break
 case 'run':runPython();break
 case 'copy':try{await navigator.clipboard.writeText($('#code').value);toast('Code copied')}catch{$('#code').select();toast('Select Copy to copy your code.')}break
 case 'resetCode':if($('#code').value===activeLab.base)toast('Already using starter code');else openDialog('Restore starter code?','<div class="stack"><p>This will replace the current editor contents.</p>'+btn('confirmReset','Restore','rotate-ccw','primary')+btn('close','Keep my code')+'</div>');break
 case 'confirmReset':stopWorker();$('#code').value=activeLab.base;$('#code').oninput();$('#output').textContent='Run your code to see the result.';if($('#tests'))$('#tests').hidden=true;break
 case 'examOpen':examOpen(n);break
 case 'examNew':examOpen(n,true);break
 case 'examStart':newExam(n);break
 case 'examPick':ex.answers[examIndex]=ex.items[examIndex].opts[n];save();examPage(c);break
 case 'examJump':ex.index=n;save();examPage(c);window.scrollTo(0,0);break
 case 'examClear':delete ex.answers[examIndex];ex.paper=ex.paper.filter(i=>i!==examIndex);save();examPage(c);break
 case 'paper':toggle(ex.paper,examIndex);examPage(c);break
 case 'confirmSubmit':openDialog('Submit your paper?',`<div class="stack"><p>Selected answers will be locked. Skipped questions receive zero marks.</p>${secs.map(s=>'<div class="row"><b>Section '+s[0]+'</b><span>'+sectionDone(ex,s)+' / '+s[3]+' answered</span></div>').join('')}${btn('submit','Submit paper','check','primary')}${btn('close','Keep working')}</div>`);break
 case 'submit':submit(c);break
 }
})
function showFeedback(){let f=$('.feedback');if(f&&f.getBoundingClientRect().bottom>innerHeight-105)f.scrollIntoView({block:'center'})}
document.addEventListener('click',e=>{let a=e.target.closest('a');if(a&&a.hash&&a.hash===location.hash&&modal.open)modal.close()})
window.addEventListener('hashchange',render)
window.addEventListener('pageshow',e=>{if(e.persisted&&route==='exam')render()})
render()
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('./sw.js').catch(()=>{})

