(function(){
var d=document,R=d.documentElement,ROOT=R.dataset.root||'';
var $=function(s,c){return (c||d).querySelector(s)},$$=function(s,c){return [].slice.call((c||d).querySelectorAll(s))};
function get(k,v){try{var x=localStorage.getItem(k);return x===null?v:x}catch(e){return v}}
function set(k,v){try{localStorage.setItem(k,v)}catch(e){}}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function norm(s){return String(s).toLowerCase().replace(/ø/g,'o').replace(/ı/g,'i').replace(/đ/g,'d').replace(/ß/g,'ss').normalize('NFD').replace(/[\u0300-\u036f]/g,'').normalize('NFC').replace(/[\s\-·.']/g,'')}
/* 밝은 모드 */
var tb=$('#theme');function th(){var l=R.dataset.theme==='light';tb.setAttribute('aria-label',l?'어두운 화면으로 바꾸기':'밝은 화면으로 바꾸기');tb.innerHTML=l?'<svg viewBox="0 0 24 24"><path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/></svg>':'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6 19 19M19 5l-1.4 1.4M6.4 17.6 5 19"/></svg>'}
if(tb){th();tb.onclick=function(){R.dataset.theme=R.dataset.theme==='light'?'dark':'light';set('theme',R.dataset.theme);th()}}
/* 쿠키 안내 */
var ck=$('#ck');if(ck){if(!get('cookieConsent'))ck.classList.add('on');$('button',ck).onclick=function(){set('cookieConsent','true');ck.classList.remove('on')}}
/* 환율 */
var RATE={'€':1429.68,'£':1708.70,'₩':1};
function eok(w){var e=Math.round(w/1e8);if(e<1)return '1억 원 미만';if(e>=10000){var j=Math.floor(e/10000),r=e%10000;return j+'조'+(r?' '+r.toLocaleString('ko-KR')+'억':'')+' 원'}return e.toLocaleString('ko-KR')+'억 원'}
function m(v){v=Math.round(v*10)/10;return v.toLocaleString('en-US',{maximumFractionDigits:v>=100?0:1})}
function feeAll(c){var mode=get('cur','o').replace('$','₩');$$('[data-a]',c).forEach(function(e){var a=+e.dataset.a,u=e.dataset.u,w=a*1e6*RATE[u],b=$('b',e),s=$('small',e);
 if(mode==='o'){b.textContent=u+a+'M';if(s)s.textContent='약 '+eok(w)}
 else if(mode==='₩'){b.textContent='약 '+eok(w);if(s)s.textContent=u+a+'M'}
 else{b.textContent=(mode===u?'':'약 ')+mode+m(w/1e6/RATE[mode])+'M';if(s)s.textContent='약 '+eok(w)}});
 $$('[data-cur]').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.cur===mode)})}
d.addEventListener('click',function(e){var b=e.target.closest('[data-cur]');if(b){set('cur',b.dataset.cur);feeAll()}});feeAll();
/* D-day (한국 날짜) */
$$('[data-dd]').forEach(function(e){var n=new Date(Date.now()+324e5),t=Date.UTC(n.getUTCFullYear(),n.getUTCMonth(),n.getUTCDate()),o=Date.parse(e.dataset.open),c=Date.parse(e.dataset.dd),x;
 if(t<o)x='개장 D-'+(o-t)/864e5;else if(t<c)x='마감 D-'+(c-t)/864e5;else if(t===c)x='오늘 마감';else x='마감됨';e.textContent=x});
/* 자료 불러오기 */
var q=[],st=0;function db(f){if(window.DB)return f(window.DB);q.push(f);if(st)return;st=1;var s=d.createElement('script');s.src=ROOT+'assets/data.js';s.onload=function(){q.forEach(function(g){g(window.DB)});q=[]};d.head.appendChild(s)}
/* 검색 */
var dl=$('#sd');
function search(v){var out=$('#sr'),k=norm(v);if(k.length<1){out.innerHTML='';return}
 db(function(D){var r=[];
  Object.keys(D.c).forEach(function(s){var c=D.c[s];if(norm(c.k+c.e).indexOf(k)>=0)r.push([0,c.k,c.e+' · 구단 명단과 이적',ROOT+'rosters/clubs/'+s+'.html'])});
  D.p.forEach(function(p){if(norm(p[0]).indexOf(k)>=0||norm(p[1]).indexOf(k)>=0){var c=D.c[p[2]];r.push([1,p[0],p[1]+' · '+c.k+(p[3]?' '+p[3]+'번':''),ROOT+'rosters/clubs/'+p[2]+'.html#p'+(p[3]||'')])}});
  D.g.forEach(function(g){if(norm(g[0]).indexOf(k)>=0)r.push([2,g[0],g[2],ROOT+g[1]])});
  out.innerHTML=r.length?r.slice(0,30).map(function(x){return '<li><a href="'+x[3]+'"><b>'+esc(x[1])+'</b><small>'+esc(x[2])+'</small></a></li>'}).join('')+(r.length>30?'<li class="count">결과가 '+r.length+'개예요. 더 자세히 적어 보세요.</li>':''):'<li class="count">찾는 결과가 없어요. 영문 이름이나 이름 일부로 다시 검색해 보세요.</li>'})}
$$('[data-search]').forEach(function(b){b.onclick=function(){dl.showModal();$('input',dl).focus()}});
if(dl){$('input',dl).oninput=function(){search(this.value)};$('#sx').onclick=function(){dl.close()};dl.onclick=function(e){if(e.target===dl)dl.close()}}
var fi=$('#finder');if(fi)fi.onsubmit=function(e){e.preventDefault();var v=$('input',fi).value;dl.showModal();$('input',dl).value=v;search(v)};
/* 이적 표 */
var T=$('#transfer-table');if(T){var rows=$$('tbody tr',T),lim=30,F={league:'전체'},P=new URLSearchParams(location.search);
 rows.forEach(function(r){r._k=norm(r.dataset.k)});
 function ap(){var k=norm($('#fq').value),mo=$('#fm').value,ty=$('#ft').value,po=$('#fp').value,so=$('#fs').value,L=F.league;
  var v=rows.filter(function(r){var x=r.dataset;return (L==='전체'||x.tl===L||x.fl===L)&&(!mo||x.m===mo)&&(!ty||x.t===ty)&&(!po||x.p===po)&&(!k||r._k.indexOf(k)>=0)});
  v.sort(so==='fee'?function(a,b){return b.dataset.w-a.dataset.w}:so==='old'?function(a,b){return (a.dataset.d||'9').localeCompare(b.dataset.d||'9')}:so==='name'?function(a,b){return a.dataset.n.localeCompare(b.dataset.n,'ko')}:function(a,b){return b.dataset.d.localeCompare(a.dataset.d)||b.dataset.w-a.dataset.w});
  rows.forEach(function(r){r.hidden=true});var tb=$('tbody',T);v.forEach(function(r,i){tb.appendChild(r);r.hidden=i>=lim});
  $('#cnt').textContent=v.length?v.length+'건'+(v.length>lim?' 가운데 '+lim+'건을 보여 드려요':''):'조건에 맞는 이적이 없어요. 필터를 하나씩 풀어 보세요.';$('#more').hidden=v.length<=lim}
 $$('#league-tabs button').forEach(function(b){b.onclick=function(){F.league=b.dataset.filter;lim=30;$$('#league-tabs button').forEach(function(x){x.classList.toggle('on',x===b);x.setAttribute('aria-pressed',x===b)});ap()}});
 ['#fq','#fm','#ft','#fp','#fs'].forEach(function(s){$(s).addEventListener('input',function(){lim=30;ap()})});
 $('#more').onclick=function(){lim+=50;ap()};
 if(P.get('type'))$('#ft').value=P.get('type');if(P.get('q'))$('#fq').value=P.get('q');ap()}
/* 탭으로 구역 바꾸기 */
$$('[data-tabs]').forEach(function(t){var bs=$$('button',t);function go(b){bs.forEach(function(x){var on=x===b;x.classList.toggle('on',on);x.setAttribute('aria-selected',on);var p=d.getElementById(x.dataset.t);if(p)p.hidden=!on})}bs.forEach(function(b){b.onclick=function(){go(b)}});var h=location.hash.slice(1),i=bs.filter(function(b){return b.dataset.t===h})[0];go(i||bs[0])});
/* 관심 구단 */
function favs(){try{return JSON.parse(get('favs','[]'))}catch(e){return []}}
function fb(){$$('[data-fav]').forEach(function(b){var on=favs().indexOf(b.dataset.fav)>=0;b.setAttribute('aria-pressed',on);b.textContent=on?'관심 구단에 저장됨':'관심 구단으로 저장'})}
$$('[data-fav]').forEach(function(b){b.onclick=function(){var f=favs(),i=f.indexOf(b.dataset.fav);i<0?f.push(b.dataset.fav):f.splice(i,1);set('favs',JSON.stringify(f));fb();my()}});fb();
function shirt(c,n){return '<svg class="sh" viewBox="0 0 40 40" aria-hidden="true"><path d="M13 4 4 9l3 9 4-1v19h18V17l4 1 3-9-9-5c-1 3-3 4-7 4s-6-1-7-4z" fill="#'+c.h+'" stroke="rgba(128,128,128,.6)"/><text x="20" y="27" text-anchor="middle" font-size="14" fill="'+c.i+'">'+(n||'')+'</text></svg>'}
function card(D,s){var c=D.c[s];return '<a class="cc" href="'+ROOT+'rosters/clubs/'+s+'.html">'+shirt(c)+'<span><b>'+esc(c.k)+'</b><small>'+c.l+' · 영입 '+c.in+'건</small></span></a>'}
function my(){var e=$('#my');if(!e)return;var f=favs();if(!f.length){e.innerHTML=e.dataset.home?'':'<div class="box"><p>아직 저장한 구단이 없어요. 구단 페이지에서 ‘관심 구단으로 저장’을 누르면 여기에 모입니다.</p><p style="margin-top:14px"><a class="btn p" href="'+ROOT+'rosters/index.html">구단 둘러보기</a> <a class="btn" href="'+ROOT+'find-club.html">내 팀 찾기</a></p></div>';return}
 db(function(D){f=f.filter(function(s){return D.c[s]});var h='<div class="clubs">'+f.map(function(s){return card(D,s)}).join('')+'</div>';
  if(e.dataset.home)h='<div class="sec-h"><h2>내 관심 구단</h2><a href="'+ROOT+'my.html">모아 보기</a></div>'+h;
  else{h+=f.map(function(s){var c=D.c[s];return '<h2>'+esc(c.k)+' 이적</h2><div class="tw"><table><tbody>'+D.t.filter(function(t){return t[2]===c.k||t[3]===c.k}).map(function(t){return '<tr><td><b>'+esc(t[0])+'</b><span class="sub">'+esc(t[2])+' → '+esc(t[3])+'</span></td><td>'+(t[3]===c.k?'영입':'방출')+'</td><td>'+(t[5]?'<span class="fee" data-a="'+t[5]+'" data-u="'+t[6]+'"><b></b><small></small></span>':esc(t[7]))+'</td></tr>'}).join('')+'</tbody></table></div>'}).join('')}
  e.innerHTML=h;feeAll(e)})}
my();
/* 구단 비교 */
var ca=$('#ca');if(ca)db(function(D){var cb=$('#cb'),P=new URLSearchParams(location.search),o='';Object.keys(D.L).forEach(function(l){o+='<optgroup label="'+l+'">'+Object.keys(D.c).filter(function(s){return D.c[s].l===l}).map(function(s){return '<option value="'+s+'">'+D.c[s].k+'</option>'}).join('')+'</optgroup>'});ca.innerHTML=cb.innerHTML=o;ca.value=P.get('a')||'arsenal';cb.value=P.get('b')||(ca.value==='chelsea'?'arsenal':'chelsea');
 function go(){var a=D.c[ca.value],b=D.c[cb.value];function r(n,f){return '<tr><th scope="row">'+n+'</th><td>'+f(a)+'</td><td>'+f(b)+'</td></tr>'}
  function w(v){return (v<0?'−':'')+(v?eok(Math.abs(v)*1e8):'0원')}
  $('#co').innerHTML='<div class="tw"><table class="cmp"><thead><tr><th scope="col">항목</th><th scope="col"><a class="lk" href="rosters/clubs/'+ca.value+'.html">'+a.k+'</a></th><th scope="col"><a class="lk" href="rosters/clubs/'+cb.value+'.html">'+b.k+'</a></th></tr></thead><tbody>'+
  r('리그',function(c){return c.l})+r('감독',function(c){return c.m})+r('지난 시즌',function(c){return isNaN(+c.r)?c.r:c.r+'위'})+r('명단',function(c){return c.n+'명'})+r('수비수·미드필더·공격수',function(c){return c.q.slice(1).join('·')+'명'})+r('여름 영입',function(c){return c.in+'건'})+r('여름 방출',function(c){return c.out+'건'})+r('영입 지출',function(c){return w(c.s)})+r('방출 수입',function(c){return w(c.b)})+r('순지출',function(c){return w(c.s-c.b)})+r('가장 비싼 영입',function(c){return c.top||'기록된 금액 없음'})+'</tbody></table></div>';
  history.replaceState(null,'','?a='+ca.value+'&b='+cb.value)}ca.onchange=cb.onchange=go;go()});
/* 내 팀 찾기 */
var qz=$('#quiz');if(qz){var A={};$$('fieldset',qz).forEach(function(f,i){$$('button',f).forEach(function(b){b.type='button';b.onclick=function(){A[i]=b.dataset.v;$$('button',f).forEach(function(x){x.setAttribute('aria-pressed',x===b)});$('#qn').textContent=Object.keys(A).length+' / 5 답했어요'}})});
 $('#qg').onclick=function(){if(Object.keys(A).length<5){$('#qn').textContent='아직 '+(5-Object.keys(A).length)+'개 질문이 남았어요';return}
  db(function(D){var s=Object.keys(D.c).map(function(k){var c=D.c[k],p=0,why=[];
   if(A[0]==='any'||c.l===A[0]){p+=A[0]==='any'?0:4;if(A[0]!=='any')why.push(c.l+' 소속')}
   var r=+c.r,t=isNaN(r)?'new':r<=4?'top':r<=10?'mid':'low';if(t===A[1]){p+=3;why.push({top:'지난 시즌 '+r+'위의 강팀',mid:'지난 시즌 '+r+'위로 위를 노리는 팀',low:'지난 시즌 '+r+'위에서 다시 일어서는 팀','new':'이번 시즌 승격팀'}[t])}
   if((A[2]==='buy'&&c.s>1500)||(A[2]==='save'&&c.s<400)||(A[2]==='sell'&&c.b>c.s+300)){p+=2;why.push({buy:'이적시장에 과감하게 투자',save:'지출을 아끼는 운영',sell:'선수를 키워 파는 운영'}[A[2]])}
   if(A[3]==='kr'&&c.kr){p+=5;why.push('한국 선수 '+c.kr+' 소속')}else if(A[3]==='jp'&&c.jp){p+=4;why.push('일본 선수 '+c.jp+' 소속')}
   if((A[4]==='many'&&c.in>=9)||(A[4]==='few'&&c.in<=4)){p+=1;why.push(A[4]==='many'?'새 얼굴이 많은 팀':'익숙한 얼굴이 많은 팀')}
   return [p+Math.random()*.4,k,why]}).sort(function(a,b){return b[0]-a[0]}).slice(0,3);
   $('#qr').innerHTML='<h2>이런 팀은 어떠세요?</h2>'+s.map(function(x){return '<div style="margin-bottom:12px">'+card(D,x[1])+'<p class="count">'+x[2].join(', ')+'</p></div>'}).join('');$('#qr').scrollIntoView({behavior:'smooth',block:'start'})})}}
/* 용어 풀이 */
var pop;d.addEventListener('click',function(e){var g=e.target.closest('.gl');if(pop){pop.remove();pop=null}if(!g||g._o){if(g)g._o=0;return}$$('.gl').forEach(function(x){x._o=0});g._o=1;pop=d.createElement('div');pop.className='pop';pop.setAttribute('role','status');pop.innerHTML='<b>'+esc(g.dataset.w)+'</b><br>'+esc(g.dataset.d);d.body.appendChild(pop);var r=g.getBoundingClientRect();pop.style.top=(r.bottom+scrollY+8)+'px';pop.style.left=Math.max(12,Math.min(r.left+scrollX,innerWidth-pop.offsetWidth-12))+'px'});
})();
