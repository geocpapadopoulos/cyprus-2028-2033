(function(){
"use strict";
var P=window.PROG, M=P.meta, MIN=P.MIN, PIL=P.pillars;
function $(s,r){return (r||document).querySelector(s)}
function $$(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;"}[c]})}
function fmt(n){return String(n).replace(".",",")}
var WHEN={"2028":"w2028","2029-2030":"w2029","2031-2033":"w2031"};
var allAxes=[];PIL.forEach(function(p){p.axes.forEach(function(a){a.p=p;allAxes.push(a)})});
var nAct=0,nK=0,nKv=0;allAxes.forEach(function(a){nAct+=a.actions.length;nK+=a.kpis.length;a.kpis.forEach(function(k){if(k[4])nKv++})});
var ministries={};allAxes.forEach(function(a){a.actions.forEach(function(x){ministries[x[2]]=1})});
var state={pillar:"all",q:"",min:"all",group:"all",when:"all"};

/* header and tabs */
$("#t-title").innerHTML=esc(M.title).replace(/(\d{4}-\d{4})/,'<span style="white-space:nowrap">$1</span>');$("#t-sub").textContent=M.subtitle;$("#t-upd").textContent="Τελευταία ενημέρωση: "+M.updated;$("#banner").textContent=M.banner;
function show(v){$$(".view").forEach(function(x){x.classList.toggle("on",x.id==="v-"+v)});$$(".tab").forEach(function(t){t.classList.toggle("on",t.dataset.v===v)});window.scrollTo(0,0)}
$$(".tab").forEach(function(t){t.addEventListener("click",function(){show(t.dataset.v);history.replaceState(null,"","#"+t.dataset.v)})});

/* home */
function home(){
 var h='<div class="hero"><h2>Προοίμιο</h2>'+M.preamble.map(function(p){return "<p>"+esc(p)+"</p>"}).join("")+"</div>";
 h+='<div class="stats"><div class="stat"><b>'+PIL.length+'</b><span>Πυλώνες</span></div><div class="stat"><b>'+allAxes.length+'</b><span>Άξονες πολιτικών</span></div><div class="stat"><b>'+nAct+'</b><span>Συγκεκριμένες δράσεις με χρονοδιάγραμμα</span></div><div class="stat"><b>'+nK+'</b><span>Μετρήσιμοι δείκτες απόδοσης</span></div><div class="stat"><b>'+nKv+'</b><span>Δείκτες με επαληθευμένη βάση αναφοράς</span></div></div>';
 h+='<div class="panel"><h3>Οριζόντιες αρχές</h3><div class="princ">'+M.principles.map(function(p,i){return '<div class="pr"><h4>'+(i+1)+". "+esc(p[0])+"</h4><p>"+esc(p[1])+"</p></div>"}).join("")+"</div></div>";
 h+='<div class="panel"><h3>Οι επτά πυλώνες</h3><div class="pgrid">'+PIL.map(function(p){return '<button class="pcard" style="--c:'+p.color+'" data-p="'+p.id+'"><div class="num">Πυλώνας '+p.n+'</div><h4>'+esc(p.title)+"</h4><p>"+esc(p.vision)+"</p><ul>"+p.axes.map(function(a){return "<li>"+a.id+" "+esc(a.title)+"</li>"}).join("")+"</ul></button>"}).join("")+"</div></div>";
 $("#v-home").innerHTML=h;
 $$(".pcard").forEach(function(b){b.addEventListener("click",function(){state.pillar=b.dataset.p;renderExplore();show("explore");history.replaceState(null,"","#explore")})});
}

/* explore */
function side(){
 var h='<div class="panel"><div class="lbl" style="margin-top:0">Πυλώνες</div><div class="plist"><button data-p="all" class="'+(state.pillar==="all"?"on":"")+'"><span class="sw" style="background:#b8c2d3"></span><span>Όλοι οι πυλώνες<small>'+allAxes.length+" άξονες</small></span></button>";
 PIL.forEach(function(p){h+='<button data-p="'+p.id+'" class="'+(state.pillar===p.id?"on":"")+'"><span class="sw" style="background:'+p.color+'"></span><span>'+p.n+". "+esc(p.short)+"<small>"+p.axes.length+" άξονες</small></span></button>"});
 h+='</div><div class="lbl">Υπεύθυνος φορέας</div><select id="f-min"><option value="all">Όλα τα Υπουργεία και Υφυπουργεία</option>'+Object.keys(MIN).filter(function(k){return ministries[k]}).sort(function(a,b){return MIN[a].localeCompare(MIN[b],"el")}).map(function(k){return '<option value="'+k+'"'+(state.min===k?" selected":"")+">"+esc(MIN[k])+"</option>"}).join("")+"</select>";
 h+='<div class="lbl">Ομάδα πολιτών</div><div class="chips" id="f-grp"><button class="chip'+(state.group==="all"?" on":"")+'" data-g="all">Όλες</button>'+M.groups.map(function(g){return '<button class="chip'+(state.group===g?" on":"")+'" data-g="'+esc(g)+'">'+esc(g)+"</button>"}).join("")+"</div>";
 h+='<div class="lbl">Ορόσημο δράσεων</div><div class="chips" id="f-when">'+[["all","Όλα"],["2028","2028"],["2029-2030","2029-2030"],["2031-2033","2031-2033"]].map(function(w){return '<button class="chip'+(state.when===w[0]?" on":"")+'" data-w="'+w[0]+'">'+w[1]+"</button>"}).join("")+"</div>";
 h+='<button class="chip noprint" id="f-reset" style="margin-top:14px">Καθαρισμός φίλτρων</button></div>';
 return h;
}
function norm(s){return String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"")}
function match(a){
 if(state.pillar!=="all"&&a.p.id!==state.pillar)return false;
 if(state.group!=="all"&&a.groups.indexOf(state.group)<0)return false;
 if(state.min!=="all"&&!a.actions.some(function(x){return x[2]===state.min}))return false;
 if(state.when!=="all"&&!a.actions.some(function(x){return x[1]===state.when}))return false;
 if(state.q){var hay=norm([a.id,a.title,a.evidence,a.policy,a.impact,a.groups.join(" ")].concat(a.actions.map(function(x){return x[0]+" "+MIN[x[2]]})).concat(a.kpis.map(function(k){return k.join(" ")})).join(" "));if(hay.indexOf(norm(state.q))<0)return false}
 return true;
}
function axisHTML(a,open){
 var c=a.p.color;
 var acts=a.actions.filter(function(x){return (state.when==="all"||x[1]===state.when)&&(state.min==="all"||x[2]===state.min)});
 var h='<article class="axis'+(open?" open":"")+'" id="axis-'+a.id+'" style="--c:'+c+'"><button class="ah" aria-expanded="'+(open?"true":"false")+'"><span class="aid">'+a.id+'</span><span style="flex:1"><h3>'+esc(a.title)+'</h3><span class="tags">'+a.groups.map(function(g){return '<span class="tag">'+esc(g)+"</span>"}).join("")+'</span></span><span class="chev">›</span></button><div class="abody">';
 h+='<div class="sec"><h4>Τι λένε οι πολίτες σήμερα</h4><p class="ev">'+esc(a.evidence)+"</p></div>";
 h+='<div class="sec"><h4>Στόχος και κεντρική πολιτική</h4><p class="pol">'+esc(a.policy)+"</p></div>";
 h+='<div class="sec"><h4>Συγκεκριμένες δράσεις 2028-2033</h4><table class="acts"><thead><tr><th>Δράση</th><th>Ορόσημο</th><th>Υπεύθυνος φορέας</th></tr></thead><tbody>'+acts.map(function(x){return "<tr><td>"+esc(x[0])+'</td><td><span class="when '+WHEN[x[1]]+'">'+x[1]+"</span></td><td>"+esc(MIN[x[2]])+"</td></tr>"}).join("")+"</tbody></table></div>";
 h+='<div class="sec"><h4>Μετρήσιμοι δείκτες απόδοσης</h4><div class="kpis">'+a.kpis.map(function(k){return '<div class="kpi"><div class="kn">'+esc(k[0])+'</div><dl><dt>Βάση αναφοράς</dt><dd>'+esc(k[1])+"</dd><dt>Στόχος 2030</dt><dd><b>"+esc(k[2])+"</b></dd><dt>Στόχος 2033</dt><dd><b>"+esc(k[3])+'</b></dd></dl><span class="badge '+(k[4]?"v":"r")+'">'+(k[4]?"Επαληθευμένη βάση αναφοράς":"Απαιτείται επίσημη τιμή βάσης")+"</span></div>"}).join("")+"</div></div>";
 h+='<div class="sec"><h4>Τι αλλάζει στην καθημερινότητα του πολίτη</h4><p class="imp">'+esc(a.impact)+"</p></div>";
 return h+"</div></article>";
}
function renderExplore(){
 var list=allAxes.filter(match);
 var h='<div class="wrap"><aside class="side">'+side()+'</aside><section><div class="filters"><input id="f-q" type="search" placeholder="Αναζήτηση σε άξονες, δράσεις, δείκτες και τεκμήρια" value="'+esc(state.q)+'"><button class="chip noprint" id="x-open">Ανάπτυξη όλων</button><button class="chip noprint" id="x-close">Σύμπτυξη όλων</button></div>';
 h+='<p class="res">'+list.length+" από "+allAxes.length+" άξονες</p>";
 if(!list.length)h+='<div class="empty">Δεν βρέθηκαν άξονες με τα επιλεγμένα κριτήρια.</div>';
 var byP={};list.forEach(function(a){(byP[a.p.id]=byP[a.p.id]||[]).push(a)});
 PIL.forEach(function(p){if(!byP[p.id])return;
  h+='<div class="phead" style="--c:'+p.color+'"><div class="kicker" style="color:'+p.color+'">Πυλώνας '+p.n+'</div><h2>'+esc(p.title)+"</h2><p><b>Όραμα.</b> "+esc(p.vision)+'</p><p class="why"><b>Γιατί προτεραιότητα.</b> '+esc(p.why)+"</p></div>";
  byP[p.id].forEach(function(a){h+=axisHTML(a,!!state.q||list.length<=4)})});
 $("#v-explore").innerHTML=h+"</section></div>";
 $$(".plist button").forEach(function(b){b.addEventListener("click",function(){state.pillar=b.dataset.p;renderExplore()})});
 $("#f-min").addEventListener("change",function(e){state.min=e.target.value;renderExplore()});
 $$("#f-grp .chip").forEach(function(b){b.addEventListener("click",function(){state.group=b.dataset.g;renderExplore()})});
 $$("#f-when .chip").forEach(function(b){b.addEventListener("click",function(){state.when=b.dataset.w;renderExplore()})});
 $("#f-reset").addEventListener("click",function(){state={pillar:"all",q:"",min:"all",group:"all",when:"all"};renderExplore()});
 var q=$("#f-q");q.addEventListener("input",function(){state.q=q.value;var pos=q.selectionStart;renderExplore();var n=$("#f-q");n.focus();try{n.setSelectionRange(pos,pos)}catch(e){}});
 $("#x-open").addEventListener("click",function(){$$(".axis").forEach(function(x){x.classList.add("open");x.querySelector(".ah").setAttribute("aria-expanded","true")})});
 $("#x-close").addEventListener("click",function(){$$(".axis").forEach(function(x){x.classList.remove("open");x.querySelector(".ah").setAttribute("aria-expanded","false")})});
 $$(".axis .ah").forEach(function(b){b.addEventListener("click",function(){var ax=b.parentNode;ax.classList.toggle("open");b.setAttribute("aria-expanded",ax.classList.contains("open")?"true":"false")})});
}

/* kpis */
var kstate={p:"all",v:"all"};
function renderKpis(){
 var rows=[];allAxes.forEach(function(a){a.kpis.forEach(function(k){rows.push([a,k])})});
 var f=rows.filter(function(r){return (kstate.p==="all"||r[0].p.id===kstate.p)&&(kstate.v==="all"||(kstate.v==="v")===!!r[1][4])});
 var h='<div class="panel"><h3>Πίνακας μετρήσιμων δεικτών απόδοσης</h3><p class="res" style="margin:0">Κάθε δείκτης συνοδεύεται από βάση αναφοράς, προτεινόμενο ενδιάμεσο στόχο για το 2030 και τελικό στόχο για το 2033. Οι στόχοι τελούν υπό αξιολόγηση και κοστολόγηση.</p></div>';
 h+='<div class="filters"><select id="k-p" style="max-width:340px"><option value="all">Όλοι οι πυλώνες</option>'+PIL.map(function(p){return '<option value="'+p.id+'"'+(kstate.p===p.id?" selected":"")+">"+p.n+". "+esc(p.short)+"</option>"}).join("")+'</select><select id="k-v" style="max-width:340px"><option value="all">Όλες οι βάσεις αναφοράς</option><option value="v"'+(kstate.v==="v"?" selected":"")+'>Επαληθευμένη βάση αναφοράς</option><option value="r"'+(kstate.v==="r"?" selected":"")+">Απαιτείται επίσημη τιμή βάσης</option></select></div>";
 h+='<p class="res">'+f.length+" από "+rows.length+' δείκτες</p><div style="overflow-x:auto"><table class="ktable"><thead><tr><th>Άξονας</th><th>Δείκτης</th><th>Βάση αναφοράς</th><th>Στόχος 2030</th><th>Στόχος 2033</th><th>Κατάσταση βάσης</th></tr></thead><tbody>';
 h+=f.map(function(r){var a=r[0],k=r[1];return '<tr><td><a href="#axis-'+a.id+'" data-ax="'+a.id+'" style="color:'+a.p.color+';font-weight:700">'+a.id+"</a></td><td>"+esc(k[0])+"</td><td>"+esc(k[1])+"</td><td><b>"+esc(k[2])+"</b></td><td><b>"+esc(k[3])+'</b></td><td><span class="badge '+(k[4]?"v":"r")+'" style="margin:0">'+(k[4]?"Επαληθευμένη":"Απαιτείται επίσημη τιμή")+"</span></td></tr>"}).join("");
 $("#v-kpis").innerHTML=h+"</tbody></table></div>";
 $("#k-p").addEventListener("change",function(e){kstate.p=e.target.value;renderKpis()});
 $("#k-v").addEventListener("change",function(e){kstate.v=e.target.value;renderKpis()});
 $$("#v-kpis a[data-ax]").forEach(function(l){l.addEventListener("click",function(e){e.preventDefault();goAxis(l.dataset.ax)})});
}
function goAxis(id){state={pillar:"all",q:"",min:"all",group:"all",when:"all"};renderExplore();show("explore");var el=document.getElementById("axis-"+id);if(el){el.classList.add("open");el.scrollIntoView({block:"start"})}}

/* evidence */
function bars(ch){
 var W=360,H=210,pad=34,max=0;ch.data.forEach(function(d){if(d[1]>max)max=d[1]});max=max*1.15;
 var bw=(W-pad*2)/ch.data.length;
 var s='<svg viewBox="0 0 '+W+" "+H+'" role="img" aria-label="'+esc(ch.title)+'">';
 s+='<line x1="'+pad+'" y1="'+(H-30)+'" x2="'+(W-pad)+'" y2="'+(H-30)+'" stroke="#cfd5df"/>';
 ch.data.forEach(function(d,i){var bh=(H-60)*d[1]/max,x=pad+i*bw+bw*0.18,y=H-30-bh,w=bw*0.64,is=d[0]==="2023";
  s+='<rect x="'+x.toFixed(1)+'" y="'+y.toFixed(1)+'" width="'+w.toFixed(1)+'" height="'+bh.toFixed(1)+'" rx="3" fill="'+(is?"#d35400":"#0b2545")+'"/>';
  s+='<text x="'+(x+w/2).toFixed(1)+'" y="'+(y-6).toFixed(1)+'" text-anchor="middle" font-size="12" font-family="Noto Sans" fill="#14213d"'+(is?' font-weight="700"':"")+">"+fmt(d[1])+"</text>";
  s+='<text x="'+(x+w/2).toFixed(1)+'" y="'+(H-12)+'" text-anchor="middle" font-size="12.5" font-family="Noto Sans"'+(is?' class="y23" fill="#d35400" font-weight="700"':' fill="#3d4a63"')+">"+d[0]+"</text>"});
 return s+"</svg>";
}
var TIERS=[["VN","Πολύ αρνητικά","#b3261e"],["N","Αρνητικά","#d0652b"],["MN","Ήπια αρνητικά","#d8a128"],["MP","Ήπια θετικά","#5aa66f"],["VP","Πολύ θετικά","#1d7a46"]];
function renderEvidence(){
 var pr=P.press,h='<div class="hero"><h2>Η φωνή των πολιτών: πώς τα τεκμήρια διαμόρφωσαν το σχέδιο</h2><p>Οι πυλώνες δεν προέκυψαν από έναν κατάλογο υπουργείων, αλλά από όσα απασχολούν σήμερα την κυπριακή κοινωνία. Η ανάλυση συνδυάζει επτά οπτικές, ώστε η συχνότητα ενός θέματος στα μέσα ενημέρωσης να σταθμίζεται με την πραγματική επιβάρυνση των νοικοκυριών.</p></div>';
 // press
 var tot=pr.total,tc=pr.tiers;
 h+='<div class="grid2"><div class="panel"><h3>Ανασκόπηση Τύπου: '+tot+" δημοσιεύματα σε 6 ημέρες</h3>";
 h+='<div class="hbar" style="height:22px">'+TIERS.map(function(t){return '<i title="'+t[1]+'" style="width:'+(100*(tc[t[0]]||0)/tot)+"%;background:"+t[2]+'"></i>'}).join("")+'</div><div class="legend">'+TIERS.map(function(t){return '<span><span class="dot" style="background:'+t[2]+'"></span>'+t[1]+": "+(tc[t[0]]||0)+"</span>"}).join("")+"</div>";
 h+='<p class="res" style="margin-top:12px">Ημέρες: '+pr.perDay.map(function(d){var p=d.date.split("-");return Number(p[2])+"/"+Number(p[1])+" ("+d.n+")"}).join(", ")+"</p></div>";
 // per pillar
 var mx=0;PIL.forEach(function(p){var v=pr.perPillar[p.id];if(v&&v.n>mx)mx=v.n});
 h+='<div class="panel"><h3>Δημοσιεύματα ανά πυλώνα (αρνητικά και θετικά)</h3>'+PIL.map(function(p){var v=pr.perPillar[p.id]||{n:0,neg:0};return '<div class="hrow"><span>'+p.n+". "+esc(p.short)+'</span><span class="hbar"><i style="width:'+(100*v.neg/mx)+'%;background:#d0652b"></i><i style="width:'+(100*(v.n-v.neg)/mx)+'%;background:#5aa66f"></i></span><span>'+v.n+" ("+v.neg+" αρν.)</span></div>"}).join("")+'<div class="legend"><span><span class="dot" style="background:#d0652b"></span>Αρνητικά (κάθε βαθμού)</span><span><span class="dot" style="background:#5aa66f"></span>Θετικά (κάθε βαθμού)</span></div></div></div>';
 // topics table
 var tk=Object.keys(pr.topics).sort(function(a,b){return pr.topics[b].n-pr.topics[a].n});
 var pmap={};PIL.forEach(function(p){pmap[p.id]=p});
 h+='<div class="panel"><h3>Από τα θέματα του Τύπου στους πυλώνες</h3><div style="overflow-x:auto"><table class="ktable"><thead><tr><th>Θέμα</th><th>Δημοσιεύματα</th><th>Αρνητικά</th><th>Θετικά</th><th>Πυλώνας</th></tr></thead><tbody>'+tk.map(function(t){var v=pr.topics[t],p=pmap[v.pillar];return "<tr><td>"+esc(t)+"</td><td>"+v.n+"</td><td>"+v.neg+"</td><td>"+v.pos+'</td><td><span style="color:'+p.color+';font-weight:700">'+p.n+". "+esc(p.short)+"</span></td></tr>"}).join("")+"</tbody></table></div></div>";
 // matrix
 h+='<div class="panel"><h3>Ένταση των τεκμηρίων ανά πυλώνα και οπτική</h3><p class="res">Αξιολόγηση της ομάδας σύνταξης: σκούρο = υψηλή ένταση, μεσαίο = μέτρια, ανοιχτό = χαμηλή.</p><div style="overflow-x:auto"><table class="matrix"><thead><tr><th>Πυλώνας</th>'+M.lenses.map(function(l){return "<th>"+esc(l)+"</th>"}).join("")+"</tr></thead><tbody>"+PIL.map(function(p){return '<tr><td class="pn" style="color:'+p.color+'">'+p.n+". "+esc(p.short)+"</td>"+M.matrix[p.id].map(function(v){return '<td class="lv'+v+'">'+(v===3?"Υψηλή":v===2?"Μέτρια":"Χαμηλή")+"</td>"}).join("")+"</tr>"}).join("")+"</tbody></table></div></div>";
 // findings
 h+='<div class="panel"><h3>Έξι συμπεράσματα που διαμόρφωσαν τις επιλογές</h3>'+M.findings.map(function(f,i){return '<div class="find"><h4>'+(i+1)+". "+esc(f[0])+"</h4><p>"+esc(f[1])+"</p></div>"}).join("")+"</div>";
 // voices
 h+='<div class="panel"><h3>Φωνές από τη δημόσια συζήτηση</h3><div class="grid3">'+M.voices.map(function(v){return '<div class="find" style="border-left-color:var(--navy)"><p class="quote">'+esc(v[0])+'</p><div class="qsrc">'+esc(v[1])+"</div></div>"}).join("")+'</div><p class="res" style="margin:8px 0 0">Τα σχόλια προέρχονται από δημόσιες αναρτήσεις, αποδίδονται ανώνυμα και δεν αποτελούν δημοσκόπηση.</p></div>';
 // charts
 h+='<div class="panel"><h3>Η αφετηρία: πού βρίσκεται η Κύπρος πριν από το 2028</h3><div class="grid3">'+M.charts.map(function(c){return '<div class="chart"><h4 style="margin:0 0 6px;font-size:14px">'+esc(c.title)+"</h4>"+bars(c)+'<div class="cap">Πηγή: '+esc(c.src)+"</div></div>"}).join("")+'</div><p class="cap" style="font-size:13px">'+esc(M.chartNote)+"</p></div>";
 $("#v-evidence").innerHTML=h;
}
function renderDelivery(){
 var h='<div class="hero"><h2>Εφαρμογή και δημόσια λογοδοσία</h2><p>Ένα πρόγραμμα κρίνεται στην υλοποίησή του. Γι\u0027 αυτό το σχέδιο προβλέπει από την πρώτη ημέρα μηχανισμό παρακολούθησης που ο πολίτης μπορεί να ελέγξει.</p></div>';
 h+='<div class="panel"><h3>Τρεις φάσεις υλοποίησης</h3><div class="tl">'+M.phases.map(function(p){var n=0;allAxes.forEach(function(a){a.actions.forEach(function(x){if(x[1]===p[0])n++})});return '<div class="ph"><b>'+p[0]+"</b><h4>"+esc(p[1])+"</h4><p>"+esc(p[2])+'</p><p style="margin-top:8px"><span class="when '+WHEN[p[0]]+'">'+n+" δράσεις</span></p></div>"}).join("")+"</div></div>";
 h+='<div class="panel"><h3>Μηχανισμός λογοδοσίας</h3><div class="gov">'+M.governance.map(function(g){return '<div class="gv"><h4>'+esc(g[0])+"</h4><p>"+esc(g[1])+"</p></div>"}).join("")+"</div></div>";
 var cnt={};allAxes.forEach(function(a){a.actions.forEach(function(x){cnt[x[2]]=(cnt[x[2]]||0)+1})});
 var ks=Object.keys(cnt).sort(function(a,b){return cnt[b]-cnt[a]}),mx=cnt[ks[0]];
 h+='<div class="panel"><h3>Δράσεις ανά υπεύθυνο φορέα</h3>'+ks.map(function(k){return '<div class="hrow" style="grid-template-columns:minmax(160px,340px) 1fr 40px"><span>'+esc(MIN[k])+'</span><span class="hbar"><i style="width:'+(100*cnt[k]/mx)+'%;background:var(--navy)"></i></span><span>'+cnt[k]+"</span></div>"}).join("")+"</div>";
 h+='<div class="panel"><h3>Δημοσιονομικό πλαίσιο</h3>'+M.fiscal.map(function(p){return "<p>"+esc(p)+"</p>"}).join("")+"</div>";
 $("#v-delivery").innerHTML=h;
}
function renderMethod(){
 var h='<div class="panel"><h3>Μεθοδολογία</h3>'+M.method.map(function(m){return '<div class="find" style="border-left-color:var(--navy)"><h4>'+esc(m[0])+"</h4><p>"+esc(m[1])+"</p></div>"}).join("")+"</div>";
 h+=Object.keys(M.sources).map(function(k){return '<div class="panel"><h3>'+esc(k)+'</h3><ul class="src">'+M.sources[k].map(function(s){return "<li>"+esc(s)+"</li>"}).join("")+"</ul></div>"}).join("");
 $("#v-method").innerHTML=h;
}
home();renderExplore();renderKpis();renderEvidence();renderDelivery();renderMethod();
$("#b-print").addEventListener("click",function(){$$(".axis").forEach(function(x){x.classList.add("open")});window.print()});
function route(){var hsh=decodeURIComponent(location.hash.replace("#",""));
if(hsh.indexOf("axis-")===0)goAxis(hsh.slice(5));else if(["home","explore","kpis","evidence","delivery","method"].indexOf(hsh)>=0)show(hsh);else show("home")}
window.addEventListener("hashchange",route);route();
})();