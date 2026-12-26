// Counterly Pro: browser-side application logic.
const KEY = "counterly-pro-v1";
const starter = [
 {id:"reading",name:"Books read",category:"Learning",count:4,goal:12},
 {id:"workouts",name:"Workout sessions",category:"Health",count:8,goal:10},
 {id:"ideas",name:"Ideas collected",category:"Work",count:21,goal:20},
 {id:"habits",name:"New habits",category:"Personal",count:2,goal:5}
];
let counters = load();
let editingId = null;

function load() {
 try { const data = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(data) ? data : starter; }
 catch { return starter; }
}
function save() { localStorage.setItem(KEY, JSON.stringify(counters)); }
function button(label, cls, action) {
 const el = document.createElement("button"); el.type = "button"; el.textContent = label; el.className = cls; el.addEventListener("click", action); return el;
}
function update() {
 document.querySelector("#total-counters").textContent = counters.length;
 document.querySelector("#combined-count").textContent = counters.reduce((sum,c) => sum + c.count, 0);
 document.querySelector("#completed-goals").textContent = counters.filter(c => c.goal > 0 && c.count >= c.goal).length;
 const query = document.querySelector("#search").value.trim().toLowerCase();
 const category = document.querySelector("#category-filter").value;
 const shown = counters.filter(c => c.name.toLowerCase().includes(query) && (category === "all" || c.category === category));
 document.querySelector("#result-count").textContent = `${shown.length} items`;
 const grid = document.querySelector("#counter-grid"); grid.replaceChildren();
 if (!shown.length) { const empty=document.createElement("div"); empty.className="empty"; empty.textContent="No matching counters. Try another search or create a counter."; grid.append(empty); return; }
 shown.forEach(c => grid.append(makeCard(c)));
}
function makeCard(c) {
 const card=document.createElement("article"); card.className="card";
 const top=document.createElement("div"); top.className="cardtop";
 const name=document.createElement("strong"); name.className="cardname"; name.textContent=c.name;
 const pill=document.createElement("span"); pill.className="pill"; pill.textContent=c.category;
 const actions=document.createElement("div"); actions.className="actions";
 actions.append(button("Edit","mini",()=>editCounter(c.id)),button("Delete","mini danger",()=>deleteCounter(c.id)));
 top.append(name,pill,actions);
 const count=document.createElement("div"); count.className="count"; count.textContent=c.count;
 const label=document.createElement("div"); label.className="progress-label";
 const pct=c.goal>0?Math.min(100,Math.round(c.count/c.goal*100)):0;
 const left=document.createElement("span"); left.textContent=c.goal>0?`${pct}% of goal`:"No goal set";
 const right=document.createElement("span"); right.textContent=c.goal>0?`${c.count} / ${c.goal}`:"—"; label.append(left,right);
 const track=document.createElement("div"); track.className="track";
 const fill=document.createElement("div"); fill.className="fill"; fill.style.width=pct+"%"; track.append(fill);
 const bottom=document.createElement("div"); bottom.className="cardbottom";
 bottom.append(button("− 1","mini",()=>change(c.id,-1)),button("Reset","mini",()=>resetCounter(c.id)),button("+ 1 Add","",()=>change(c.id,1)));
 card.append(top,count,label,track,bottom); return card;
}
function change(id,amount) { const c=counters.find(x=>x.id===id); if(!c)return; c.count=Math.max(0,c.count+amount); save(); update(); }
function resetCounter(id) { const c=counters.find(x=>x.id===id); if(c&&confirm(`Reset "${c.name}" to zero?`)){c.count=0;save();update();} }
function deleteCounter(id) { const c=counters.find(x=>x.id===id); if(c&&confirm(`Delete "${c.name}"?`)){counters=counters.filter(x=>x.id!==id);save();update();} }

const dialog=document.querySelector("#counter-dialog"), form=document.querySelector("#counter-form");
function editCounter(id) {
 const c=counters.find(x=>x.id===id); if(!c)return; editingId=id;
 document.querySelector("#dialog-title").textContent="Edit counter";
 document.querySelector("#counter-name").value=c.name;
 document.querySelector("#counter-category").value=c.category;
 document.querySelector("#counter-goal").value=c.goal||"";
 dialog.showModal();
}
document.querySelector("#add-counter").addEventListener("click",()=>{
 editingId=null;form.reset();document.querySelector("#dialog-title").textContent="New counter";dialog.showModal();
});
form.addEventListener("submit",e=>{
 e.preventDefault();
 const name=document.querySelector("#counter-name").value.trim();
 const category=document.querySelector("#counter-category").value;
 const raw=document.querySelector("#counter-goal").value;
 const goal=raw===""?0:Number(raw);
 if(!name||!Number.isSafeInteger(goal)||goal<0)return;
 if(editingId){const c=counters.find(x=>x.id===editingId);if(c)Object.assign(c,{name,category,goal});}
 else counters.push({id:crypto.randomUUID(),name,category,count:0,goal});
 save();update();dialog.close();
});
document.querySelector("#close-dialog").addEventListener("click",()=>dialog.close());
document.querySelector("#cancel-dialog").addEventListener("click",()=>dialog.close());
document.querySelector("#search").addEventListener("input",update);
document.querySelector("#category-filter").addEventListener("change",update);
document.querySelector("#all-counters").addEventListener("click",()=>{document.querySelector("#search").value="";document.querySelector("#category-filter").value="all";update();});
document.querySelector("#export-csv").addEventListener("click",()=>{
 const rows=[["Name","Category","Count","Goal"],...counters.map(c=>[c.name,c.category,c.count,c.goal])];
 const csv=rows.map(row=>row.map(v=>`"${String(v).replaceAll('"','""')}"`).join(",")).join("\r\n");
 const url=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"}));
 const a=document.createElement("a");a.href=url;a.download="counterly-counters.csv";a.click();URL.revokeObjectURL(url);
});
save();update();