const $=id=>document.getElementById(id);
const KEY='toldot-stew';
const read=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}};
let state=read(KEY)||{},user=null,cloud=null,stones=[],stopStones=null;
const key=()=>user?KEY+'-'+user.uid:KEY;
const save=()=>{let ok=true;try{localStorage.setItem(key(),JSON.stringify(state))}catch(e){ok=false}
 share();
 if(user)cloud.saveNotebook(user.uid,state).catch(()=>{$('who').textContent='Could not sync. Saved on this device.'});return ok};
const button=(label,fn)=>{const b=document.createElement('button');b.textContent=label;b.onclick=fn;return b};
const press=(box,label)=>[...box.children].forEach(c=>c.setAttribute('aria-pressed',c.textContent===label));
function choose(box,labels,onPick){labels.forEach(l=>{const b=button(l,()=>{press(box,l);onPick(l)});b.setAttribute('aria-pressed',false);box.append(b)})}


const words=[['נָזִיד','nazid','stew'],['אָדֹם','adom','red'],['עָיֵף','ayef','exhausted'],['בְּכֹרָה','bekhorah','birthright'],['לֶחֶם','lechem','bread'],['עֲדָשִׁים','adashim','lentils']];
let picked=null;
const done=(b,on)=>{b.classList.toggle('done',on);b.disabled=on;b.setAttribute('aria-pressed',false)};
const matched=()=>new Set(state.wordsDone?words.map(w=>w[2]):state.matched||[]);
words.forEach(w=>{const b=button('',()=>{picked={w,b};[...$('words').children].forEach(c=>c.setAttribute('aria-pressed',c===b))});
 const he=document.createElement('span');he.className='he';he.lang='he';he.dir='rtl';he.textContent=w[0];b.dataset.m=w[2];b.append(he,' '+w[1]);$('words').append(b)});
['lentils','birthright','stew','bread','red','exhausted'].forEach(m=>{const b=button(m,()=>{
 if(!picked){$('wordMsg').textContent='Tap a Hebrew word first.';return}
 if(picked.w[2]===m){done(picked.b,true);done(b,true);const got=matched().add(m);state.matched=[...got];
  if(got.size===words.length)state.wordsDone=true;save();unlock();
  $('wordMsg').textContent=state.wordsDone?'You found all six!':'Yes: '+picked.w[1]+' means '+m+'.';picked=null}
 else $('wordMsg').textContent='Not that one. Try again.'});b.dataset.m=m;$('meanings').append(b)});

const views={
 Jacob:'You are cooking. Your brother asks for food, and you ask for his birthright. Why now?',
 Esau:'You come in from the field, exhausted. "I am going to die, so what use is a birthright?" Do you mean it?',
 Parent:'You hear about the trade afterward. Would you let it stand? What would you say to each child?',
 Narrator:'The story ends: "Esau despised the birthright." Does that settle the question for you?'};
let seen=new Set();
function unlock(){
 $('s2').classList.toggle('locked',!state.wordsDone);
 const all=state.wordsDone&&seen.size===Object.keys(views).length;
 $('hatstep').classList.toggle('locked',!all);
 const tried=taskReady('stew')||state.stone!==undefined||!!state.note;
 $('s3').classList.toggle('locked',!(all&&tried));$('s4').classList.toggle('locked',!(all&&tried));
 $('seenMsg').textContent=seen.size+' of 4 visited.'}
choose($('views'),Object.keys(views),v=>{$('viewText').textContent=views[v];seen.add(v);[...$('views').children].forEach(c=>c.classList.toggle('done',seen.has(c.textContent)));state.seen=[...seen];save();unlock()});

$('stone').oninput=e=>{state.stone=+e.target.value};
$('editNote').onclick=()=>{$('note').disabled=false;$('note').value=state.note.text;done($('seal'),false);$('seal').textContent='Seal it';$('editNote').hidden=true;$('note').focus()};
$('stone').onchange=e=>{const v=+e.target.value;if(state.kept!==undefined&&state.kept!==v)remember('stone',state.kept);state.stone=state.kept=v;save();showReview('stew')};
$('seal').onclick=()=>{const text=$('note').value.trim();if(!text)return;if(state.note&&state.note.text!==text)remember('note',state.note.text+' ('+state.note.date+')');
 state.note={text,date:new Date().toLocaleDateString()};complete('stew');
 if(save()){$('note').value='';showSeal();showPath();showReview('stew')}else $('noteMsg').textContent='This browser could not save it.'};

// The spine: one path through the parsha. An episode opens when the one before it is done.
// Simple line icons for the stops (24x24).
const icons={
 opening:'<path d="M8 3l1.4 3.6L13 8 9.4 9.4 8 13 6.6 9.4 3 8l3.6-1.4zM16 11l1.4 3.6L21 16l-3.6 1.4L16 21l-1.4-3.6L11 16l3.6-1.4z"/>',
 stew:'<path d="M3 11h18c0 5-4 9-9 9s-9-4-9-9zM9 3c-2 2 2 3 0 5M14 3c-2 2 2 3 0 5"/>',
 wells:'<path d="M5 12v8h14v-8M4 12h16M7 12V5M17 12V5M4 6l8-3 8 3M12 6v5M10 11h4v3h-4zM5 16h14"/>',
 disguise:'<path d="M3 7c6-2 12-2 18 0 0 7-4 11-9 11S3 14 3 7zM6.500 10.500q2-1.500 4 0M13.500 10.500q2-1.500 4 0M10 15q2 1 4 0"/>',
 blessing:'<path d="M3 13c1 5 4 8 9 8s8-3 9-8c-3 0-6 2-9 5-3-3-6-5-9-5zM12 3v5M6 6l2.500 4M18 6l-2.500 4"/>',
 ours:'<path d="M12 20S4 15 4 9a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 6-8 11-8 11z"/>'};
const stops=[
 {id:'opening',title:'The Prophecy and the Birth',ref:'25:19–28',done:()=>!!(state.completed?.opening||state.openDone)},
 {id:'stew',title:'The Stew',ref:'25:29–34',done:()=>!!(state.completed?.stew||state.note)},
 {id:'wells',title:'The Wells',ref:'26:1–33'},
 {id:'disguise',title:'The Disguise',ref:'27'},
 {id:'blessing',title:'The Knowing Blessing',ref:'28:1–9'},
 {id:'ours',title:'Our Blessings',ref:'Your family writes these'}];
const doneIds=()=>stops.filter(s=>s.done?.()).map(s=>s.id);
const isOpen=i=>!!stops[i].done&&(i===0||stops[i-1].done()||(stops[i].id==='stew'&&(!!state.matched||!!state.wordsDone)));
// Where someone is: the first episode they have not finished.
const at=done=>(stops.find(s=>!done.includes(s.id))||stops.at(-1)).id;
function showPath(){
 $('path').replaceChildren(...stops.map((s,i)=>{
  const li=document.createElement('li'),done=!!s.done?.();li.className=done?'done':isOpen(i)?'now':'';
  const worn=state.worn?.[s.id]||[];if(worn.includes('Dweller'))li.classList.add('d');if(worn.includes('Hunter'))li.classList.add('h');
  const b=document.createElement('button');b.onclick=()=>{location.hash=s.id};b.disabled=!isOpen(i);
  const dot=el('span','','dot');dot.innerHTML='<svg viewBox="0 0 24 24">'+icons[s.id]+'</svg>';dot.setAttribute('aria-hidden','true');
  const note=el('small',s.ref+(!s.done?' · coming soon':isOpen(i)?'':' · locked'));
  b.append(dot,el('span',s.title,'name'),note);if(done)b.setAttribute('aria-label',s.title+', done'+(worn.length?' as '+worn.join(' and '):''));li.append(b);
  const here=stones.filter(p=>user&&p.uid!==user.uid&&at(p.done||[])===s.id).map(p=>p.name);
  if(user&&at(doneIds())===s.id)here.unshift('You');
  here.forEach(n=>{const c=document.createElement('span');c.className='who';c.textContent=n+' · here';li.append(c)});
  return li}))}
function share(){if(!user)return;const d={name:(user.displayName||'Player').split(' ')[0],done:doneIds()};
 if(state.role)d.role=state.role;
 d.answers={};Object.values(questions).flat().forEach(q=>{const v=q.get();if(q.share&&v!==undefined)d.answers[q.k]=v});
 cloud.saveStone(user.uid,d).catch(()=>{$('who').textContent='Could not share your progress.'})}
function route(){
 const id=location.hash.slice(1),i=stops.findIndex(s=>s.id===id);
 const stop=(id==='opening'||id==='stew')&&isOpen(i)?id:'';
 const view=!stop?'map':state.hats?.[stop]?stop:'pick';
 ['map','pick','opening','stew'].forEach(v=>$(v).hidden=v!==view);
 if(view==='pick')$('pickTitle').textContent=stops[i].title;
 if(view==='opening'){scene=0;showScene();showReview('opening')}
 if(view==='stew'){showTask();showReview('stew')}
 if(view==='map')showPath();
 scrollTo(0,0)}
function wear(hat){const id=location.hash.slice(1);state.hats={...state.hats,[id]:hat};save();route()}
$('wearDweller').onclick=()=>wear('Dweller');$('wearHunter').onclick=()=>wear('Hunter');
addEventListener('hashchange',route);
document.querySelectorAll('.back').forEach(b=>b.onclick=()=>{location.hash=''});

// Review, change and compare. Old answers are kept; notes are never shared.
const remember=(k,v)=>{state.history=[...(state.history||[]),{k,v,t:new Date().toLocaleDateString()}].slice(-200)};
const complete=id=>{state.completed={...state.completed,[id]:true}};
function taskReady(id){const hat=state.hats?.[id];if(!hat)return false;const got=state.task?.[id]?.[hat]||{};
 return tasks[id][hat].qs.every((q,i)=>{const c=[].concat(got[i]??[]);return q.all?q.options.every(o=>c.includes(o)):q.answer?c.includes(q.answer):c.length>0})}
const answer=(k,label,get,share=true)=>({k,label,get,share});
const step=(id,hat,i,label)=>answer(id+'.'+hat+'.'+i,label,()=>state.task?.[id]?.[hat]?.[i]);
const questions={
 opening:[answer('struggle','What do you think Rebecca is asking?',()=>state.open?.struggle)],
 stew:[answer('stone','Was the trade fair? (0 = Jacob took advantage, 100 = Esau chose freely)',()=>state.stone),
  step('stew','Hunter',0,'Hunter: what do you do?'),step('stew','Hunter',1,'Hunter: after eating and resting?'),
  step('stew','Dweller',2,'Dweller: does the mourner’s meal change the scene?'),
  answer('note','Your sealed note (only you)',()=>state.note?.text,false)]};
const groups=[['twin','B’nei mitzvah'],['parent','Parents'],['guest','Mishpacha and Haverim'],[undefined,'Others']];
let armed='';
function showReview(id){
 const box=$('review-'+id),started=questions[id].some(q=>q.get()!==undefined||(state.history||[]).some(x=>x.k===q.k))||stops.find(s=>s.id===id).done()||(id==='stew'&&!!state.matched);
 box.hidden=!started;if(!started)return;
 box.replaceChildren(el('h2','Review and compare'),el('p','To change an answer, make a new choice above. Earlier answers are kept.'));
 questions[id].forEach(q=>{
  const mine=q.get(),past=(state.history||[]).filter(x=>x.k===q.k);
  if(mine===undefined&&!past.length)return;
  box.append(el('h3',q.label),el('p','You: '+(mine===undefined?'not answered yet':mine)));
  if(past.length)box.append(el('small','Earlier: '+past.map(x=>x.v+(q.k==='note'?'':' ('+x.t+')')).join('; ')));
  if(!user||!q.share||mine===undefined)return;
  groups.forEach(([role,title])=>{
   const said=stones.filter(p=>p.uid!==user.uid&&p.role===role).map(p=>[p.name,p.answers?.[q.k]??(q.k==='stone'?p.stone:undefined)]).filter(x=>x[1]!==undefined);
   if(said.length)box.append(el('p',title+': '+said.map(x=>x.join(' – ')).join(', '),'group'))})});
 const again=button(armed===id?'Tap again to start this stop over':'Start over',()=>{
  if(armed!==id){armed=id;showReview(id);return}
  armed='';startOver(id)});
 box.append(el('p'),again)}
const showReviews=()=>Object.keys(questions).forEach(showReview);
function startOver(id){
 if(stops.find(s=>s.id===id).done())complete(id);
 questions[id].forEach(q=>{const v=q.get();if(v!==undefined)remember(q.k,q.k==='note'?v+' ('+state.note.date+')':v)});
 if(id==='opening'){delete state.open;delete state.openDone}
 else ['matched','wordsDone','seen','stone','kept','note'].forEach(k=>delete state[k]);
 if(state.task)delete state.task[id];
 if(state.hats)delete state.hats[id];
 save();render()}
function showRole(){$('role').hidden=!user;press($('roles'),{twin:'B’nei mitzvah',parent:'Parent'}[state.role])}
choose($('roles'),['B’nei mitzvah','Parent'],l=>{state.role=l==='Parent'?'parent':'twin';save();showReviews()});

// The hat step: the one part of a stop that differs for Dweller and Hunter.
const tasks={
 opening:{
  Dweller:{title:'Dweller: look closely',he:'וְרַב יַעֲבֹד צָעִיר',
   intro:'Three words end the prophecy: ve-rav ya’avod tsa’ir. Hebrew often marks who receives an action with a small word, et. It is missing here.',
   qs:[{q:'Read it both ways. Tap each.',options:['The older will serve the younger','The older, the younger will serve'],all:true}]},
  Hunter:{title:'Hunter: make the call',intro:'You are tracking the twins. Who does each clue point to?',
   qs:[{q:'Covered all over, like a hairy cloak',options:['Esau','Yaakov'],answer:'Esau'},
    {q:'Holding on from behind',options:['Esau','Yaakov'],answer:'Yaakov'},
    {q:'At home among the tents',options:['Esau','Yaakov'],answer:'Yaakov'}]}},
 stew:{
  Dweller:{title:'Dweller: look closely',he:'הָאָדֹם הָאָדֹם',
   intro:'Esau asks for ha’adom ha’adom, "that red, red stuff." The verse says this is why he was called Edom (25:30).',
   qs:[{q:'How many times does he say "red"?',options:['1','2','3'],answer:'2'},
    {q:'Where has red appeared before?',options:['At Isaac’s wedding','At Esau’s birth','In Rebecca’s question'],answer:'At Esau’s birth'},
    {q:'A midrash that Rashi cites says Jacob was cooking lentils as a mourner’s meal, because Abraham had died that day. Does that change the scene for you?',options:['Yes','A little','No']}]},
  Hunter:{title:'Hunter: make the call',intro:'You are back from the field, worn out. The pot smells good, and your brother wants your birthright first.',
   qs:[{q:'What do you do? There is no right answer.',options:['Trade now','Haggle','Cook my own']},
    {q:'Later you have eaten and rested. Would you choose the same?',options:['Same choice','I would change it']}]}}};
const other=hat=>hat==='Dweller'?'Hunter':'Dweller';
function renderTask(box,id,onChange){
 const hat=state.hats?.[id];if(!hat)return false;
 const t=tasks[id][hat],got=state.task?.[id]?.[hat]||{};
 const chosen=i=>[].concat(got[i]??[]);
 const answered=(q,i)=>q.all?q.options.every(o=>chosen(i).includes(o)):q.answer?chosen(i).includes(q.answer):chosen(i).length>0;
 const ready=t.qs.every(answered);
 box.replaceChildren(el('h2',t.title));
 if(t.he){const p=el('p',t.he,'he');p.lang='he';p.dir='rtl';box.append(p)}
 box.append(el('p',t.intro));
 t.qs.forEach((q,i)=>{
  const row=el('div'),msg=el('p');msg.setAttribute('role','status');
  q.options.forEach(o=>{const b=button(o,()=>{
    if(q.answer&&answered(q,i))return;
    if(q.answer&&o!==q.answer){msg.textContent='Not that one. Look again.';return}
    if(!q.answer&&!q.all&&got[i]!==undefined&&got[i]!==o)remember(id+'.'+hat+'.'+i,got[i]);
    got[i]=q.all?[...new Set([...chosen(i),o])]:o;
    state.task={...state.task,[id]:{...state.task?.[id],[hat]:got}};
    if(t.qs.every(answered)){const worn=new Set(state.worn?.[id]||[]);worn.add(hat);state.worn={...state.worn,[id]:[...worn]}}
    save();renderTask(box,id,onChange);onChange();showReview(id)});
   const on=chosen(i).includes(o);b.classList.toggle('done',on&&(!q.answer||o===q.answer));b.setAttribute('aria-pressed',on&&!q.answer);row.append(b)});
  box.append(el('p',q.q),row,msg)});
 if(ready){box.append(el('p','Now tell the others what you found, before anyone places a stone.'));
  if(!state.worn?.[id]?.includes(other(hat)))box.append(button('Try the '+other(hat)+' hat too',()=>{state.hats={...state.hats,[id]:other(hat)};save();renderTask(box,id,onChange);onChange()}))}
 return ready}
const showTask=()=>renderTask($('task'),'stew',()=>{unlock();showPath()});

// The opening: six short scenes.
let scene=0;
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e};
const scenes=[
 {title:'The long wait',icon:'⏳',key:'wait',
  text:['Isaac is forty when he marries Rebecca. They have no children. Isaac pleads with God for her, and she conceives. He is sixty when the twins are born.'],
  ask:'How many years is it from the wedding to the birth?',options:['5','10','20'],answer:'20',yes:'Yes, twenty years.',no:'Look again at the two ages.'},
 {title:'The struggle',icon:'🌀',key:'struggle',
  text:['The children struggle inside her. Rebecca says, "If so, why am I like this?" and goes to seek God.'],
  ask:'What do you think she is asking? These are our ideas, and none is the right one.',options:['Why is this so hard?','Is this what I prayed for?','What will these children become?']},
 {title:'The prophecy',icon:'📜',key:'prophecy',he:'וְרַב יַעֲבֹד צָעִיר',
  text:['She is told: two nations are in your womb. Then come three Hebrew words, ve-rav ya’avod tsa’ir. Who serves whom? Keep the question in mind.'],
  },
 {title:'The birth',icon:'👣',key:'birth',
  text:['The first comes out red, like a hairy cloak. They name him Esau. His brother follows, his hand holding Esau’s heel (akev). They name him Yaakov, Jacob.'],
  ask:'Whose name plays on the word for heel?',options:['Esau','Yaakov'],answer:'Yaakov',yes:'Yes: akev, Yaakov.',no:'Listen to the sounds: akev…'},
 {title:'Two paths',icon:'⛺',key:'path',
  text:['The boys grow up. Esau becomes a skilled hunter, a man of the field. Jacob is a quiet (tam) man who stays in tents. Isaac loves Esau. Rebecca loves Jacob.'],
  },
 {task:true}];
function showScene(){
 const c=scenes[scene],box=$('scene'),picks=state.open||{};
 $('step').textContent=(scene+1)+' of '+scenes.length+' · '+state.hats?.opening+' hat';
 const nav=el('p'),next=button(scene===scenes.length-1?'Set out':'Next',()=>{
  if(scene<scenes.length-1){scene++;showScene();scrollTo(0,0)}else{state.openDone=true;complete('opening');save();location.hash=''}});
 const back=()=>{if(scene)nav.append(button('Back',()=>{scene--;showScene()}));nav.append(next)};
 if(c.task){const part=el('div');box.replaceChildren(part,nav);
  const check=()=>{next.disabled=!taskReady('opening');$('step').textContent=scenes.length+' of '+scenes.length+' · '+state.hats.opening+' hat'};
  renderTask(part,'opening',check);check();back();return}
 box.replaceChildren(el('p',c.icon,'icon'),el('h2',c.title));
 if(c.he){const h=el('p',c.he,'he');h.lang='he';h.dir='rtl';box.append(h)}
 c.text.forEach(t=>box.append(el('p',t)));if(c.ask)box.append(el('p',c.ask));
 const row=el('div'),msg=el('p');msg.setAttribute('role','status');
 const chosen=()=>[].concat(picks[c.key]||[]);
 const ready=()=>!c.options?true:c.all?c.options.every(o=>chosen().includes(o)):c.answer?chosen().includes(c.answer):chosen().length>0;
 const paint=()=>{[...row.children].forEach(b=>{const on=chosen().includes(b.textContent);b.classList.toggle('done',on&&(!c.answer||b.textContent===c.answer));b.setAttribute('aria-pressed',on&&!c.answer)});next.disabled=!ready()};
 (c.options||[]).forEach(o=>row.append(button(o,()=>{
  if(c.answer&&ready())return;
  if(c.answer&&o!==c.answer){msg.textContent=c.no;return}
  if(!c.answer&&!c.all&&picks[c.key]!==undefined&&picks[c.key]!==o)remember(c.key,picks[c.key]);
  picks[c.key]=c.all?[...new Set([...chosen(),o])]:o;state.open=picks;
  save();msg.textContent=c.answer?c.yes:'';paint();showReview('opening')})));
 back();
 const link=el('a','Read it on Sefaria');link.href='https://www.sefaria.org/Genesis.25.19-28';link.target='_blank';link.rel='noopener';
 box.append(row,msg,nav,link);paint()}

function showSeal(){const n=state.note;$('editNote').hidden=!n;$('seal').textContent=n?'Sealed':'Seal it';done($('seal'),!!n);$('note').disabled=!!n;
 $('noteMsg').textContent=n?'Sealed on '+n.date+'.':''}

function render(){
 picked=null;const got=matched();
 document.querySelectorAll('#words button,#meanings button').forEach(b=>done(b,got.has(b.dataset.m)));
 $('wordMsg').textContent=state.wordsDone?'You found all six!':'';
 press($('views'),null);$('viewText').textContent='';
 if(state.stone!==undefined)state.kept=state.stone;
 seen=new Set(state.seen||[]);$('stone').value=state.stone??50;
 $('note').value='';showSeal();
 [...$('views').children].forEach(c=>c.classList.toggle('done',seen.has(c.textContent)));
 unlock();showPath();showRole();showReviews();if(location.hash)route()}
render();route();

// Sign-in and sync. If Firebase can't load, the game still works on this device.
try{
 const v='https://www.gstatic.com/firebasejs/13.5.1/';
 const [A,B,F]=await Promise.all(['app','auth','firestore'].map(n=>import(v+'firebase-'+n+'.js')));
 const app=A.initializeApp({apiKey:'AIzaSyCOa-ZIzYHkuJBey5y6PtVgW8s8l-9_rDc',authDomain:'toldot-family.firebaseapp.com',projectId:'toldot-family',appId:'1:136277762904:web:27116fdcb50da85a95fb2d'});
 const auth=B.getAuth(app),db=F.getFirestore(app);
 cloud={saveNotebook:(uid,s)=>F.setDoc(F.doc(db,'notebooks',uid),JSON.parse(JSON.stringify(s))),
  saveStone:(uid,d)=>F.setDoc(F.doc(db,'shared',uid),d)};
 $('signin').onclick=()=>B.signInWithPopup(auth,new B.GoogleAuthProvider()).catch(e=>{$('who').textContent='Sign-in did not finish ('+e.code+').'});
 $('signout').onclick=()=>B.signOut(auth);
 let blocked='';
 B.onAuthStateChanged(auth,async u=>{
  stopStones?.();stopStones=null;stones=[];user=null;
  $('signin').hidden=!!u;$('signout').hidden=!u;
  if(!u){state=read(KEY)||{};$('who').textContent=blocked||'Playing on this device only.';blocked='';render();return}
  $('who').textContent='Loading…';
  try{
   const snap=await F.getDoc(F.doc(db,'notebooks',u.uid));
   if(auth.currentUser?.uid!==u.uid)return;
   const local=read(KEY+'-'+u.uid),guest=read(KEY);
   user=u;state=snap.exists()?snap.data():local||guest||{};
   if(!snap.exists()){save();try{localStorage.removeItem(KEY)}catch(e){}}
   $('who').textContent='Signed in as '+(u.displayName||u.email)+'.';
   share();render();
   stopStones=F.onSnapshot(F.collection(db,'shared'),q=>{stones=q.docs.map(d=>({uid:d.id,...d.data()}));showPath();showReviews()});
  }catch(e){
   blocked=e.code==='permission-denied'?'That Google account is not on the family list.':'Could not reach the family database. Try again.';
   B.signOut(auth)}
 });
 $('signin').hidden=!!auth.currentUser;
}catch(e){$('who').textContent='Sign-in is unavailable right now. Playing on this device only.'}
