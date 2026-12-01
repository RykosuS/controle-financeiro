const $=s=>document.querySelector(s);
const KEY='cf_lancamentos';
let L=[];
try{L=JSON.parse(localStorage.getItem(KEY)||'[]')}catch(e){}
const save=()=>localStorage.setItem(KEY,JSON.stringify(L));
const brl=v=>v.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const fmtD=d=>d.split('-').reverse().join('/');
const pd=s=>{const[a,b,c]=s.split('-').map(Number);return new Date(a,b-1,c)};
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const TIPOS={entrada:'Entrada',saida:'Saída',investimento:'Investimento'};
const COR={entrada:'#16a34a',saida:'#dc2626',investimento:'#2563eb'};
const MES=['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'];

const sum=(a,t)=>a.filter(x=>x.tipo===t).reduce((s,x)=>s+x.valor,0);
// Resultado (lucro/déficit) = entradas − saídas | Caixa = entradas − saídas − investimentos
const tot=a=>{const e=sum(a,'entrada'),s=sum(a,'saida'),i=sum(a,'investimento');return{e,s,i,res:e-s,caixa:e-s-i}};

const cards=(el,t)=>{el.innerHTML=
`<div class=c><span>Entradas</span><b class=pos>${brl(t.e)}</b></div>
<div class=c><span>Saídas</span><b class=neg>${brl(t.s)}</b></div>
<div class=c><span>Investimentos</span><b class=inv>${brl(t.i)}</b></div>
<div class=c><span>${t.res>=0?'Lucro':'Déficit'}</span><b class="${t.res>=0?'pos':'neg'}">${brl(Math.abs(t.res))}</b></div>
<div class=c><span>Saldo em caixa</span><b class="${t.caixa>=0?'':'neg'}">${brl(t.caixa)}</b></div>`};

const comSaldo=()=>{let s=0;return[...L].sort((a,b)=>a.data.localeCompare(b.data)||a.id-b.id).map(x=>({...x,saldo:s+=(x.tipo==='entrada'?x.valor:-x.valor)}))};

const tbl=r=>r.length?'<table><tr><th>Data<th>Descrição<th>Categoria<th>Tipo<th>Valor<th>Saldo<th></tr>'+r.map(x=>
`<tr><td>${fmtD(x.data)}<td>${esc(x.desc)}<td>${esc(x.cat)}<td><span class="tag ${x.tipo}">${TIPOS[x.tipo]}</span><td class="${x.tipo==='entrada'?'pos':x.tipo==='saida'?'neg':'inv'}">${x.tipo==='entrada'?'+':'−'}${brl(x.valor)}<td>${brl(x.saldo)}<td><button class="x" data-id="${x.id}" title="Excluir" aria-label="Excluir">✕</button></tr>`).join('')+'</table>'
:'<p class="vazio">Nenhum lançamento ainda. Adicione o primeiro no Painel.</p>';

function periodo(t,ref){
  const d=pd(ref),y=d.getFullYear(),m=d.getMonth();let a,b;
  if(t==='dia')a=b=d;
  else if(t==='semana'){const w=(d.getDay()+6)%7;a=new Date(y,m,d.getDate()-w);b=new Date(y,m,d.getDate()-w+6)}
  else if(t==='mes'){a=new Date(y,m,1);b=new Date(y,m+1,0)}
  else if(t==='bimestre'){const s=Math.floor(m/2)*2;a=new Date(y,s,1);b=new Date(y,s+2,0)}
  else{a=new Date(y,0,1);b=new Date(y,11,31)}
  return[iso(a),iso(b)];
}

let G1,G2;
function relatorio(){
  const t=$('#rp').value,[a,b]=periodo(t,$('#rd').value||iso(new Date()));
  const arr=L.filter(x=>x.data>=a&&x.data<=b);
  $('#rt').textContent=`${$('#rp').selectedOptions[0].text}: ${fmtD(a)} a ${fmtD(b)}`;
  cards($('#cardsRel'),tot(arr));
  const mensal=t==='bimestre'||t==='ano',keys=[];
  if(mensal)for(let d=pd(a);d<=pd(b);d=new Date(d.getFullYear(),d.getMonth()+1,1))keys.push(iso(d).slice(0,7));
  else for(let d=pd(a);d<=pd(b);d=new Date(d.getFullYear(),d.getMonth(),d.getDate()+1))keys.push(iso(d));
  const kf=x=>mensal?x.data.slice(0,7):x.data;
  const lab=k=>mensal?MES[+k.slice(5)-1]+'/'+k.slice(2,4):fmtD(k).slice(0,5);
  const rows=keys.map(k=>({k,...tot(arr.filter(x=>kf(x)===k))}));
  $('#rtab').innerHTML='<table><tr><th>Período<th>Entradas<th>Saídas<th>Investimentos<th>Resultado</tr>'+rows.map(r=>
    `<tr><td>${lab(r.k)}<td>${brl(r.e)}<td>${brl(r.s)}<td>${brl(r.i)}<td class="${r.res>=0?'pos':'neg'}">${brl(r.res)}`).join('')+'</table>';
  if(!window.Chart)return;
  G1&&G1.destroy();G2&&G2.destroy();
  G1=new Chart($('#g1'),{type:'bar',data:{labels:rows.map(r=>lab(r.k)),datasets:[['Entradas','e','entrada'],['Saídas','s','saida'],['Investimentos','i','investimento']].map(([n,p,c])=>({label:n,data:rows.map(r=>r[p]),backgroundColor:COR[c]}))},options:{maintainAspectRatio:false,plugins:{title:{display:true,text:'Fluxo por período'}}}});
  const cats={};arr.filter(x=>x.tipo==='saida').forEach(x=>cats[x.cat]=(cats[x.cat]||0)+x.valor);
  G2=new Chart($('#g2'),{type:'doughnut',data:{labels:Object.keys(cats),datasets:[{data:Object.values(cats),backgroundColor:['#dc2626','#f59e0b','#0f766e','#7c3aed','#db2777','#0891b2','#65a30d','#ea580c','#475569']}]},options:{maintainAspectRatio:false,plugins:{title:{display:true,text:'Saídas por categoria'}}}});
}

function calc(){
  const P=+$('#c1').value||0,A=+$('#c2').value||0,i=(+$('#c3').value||0)/100,n=+$('#c4').value||0;
  const f=Math.pow(1+i,n),V=P*f+(i?A*(f-1)/i:A*n),inv=P+A*n;
  $('#cres').innerHTML=`<div class=c><span>Total investido</span><b>${brl(inv)}</b></div><div class=c><span>Rendimento</span><b class=pos>${brl(V-inv)}</b></div><div class=c><span>Montante final</span><b>${brl(V)}</b></div>`;
}

function render(){
  const all=comSaldo();
  cards($('#cardsTotal'),tot(L));
  $('#ultimos').innerHTML=tbl(all.slice(-5).reverse());
  const q=$('#fq').value.toLowerCase(),ft=$('#ft').value,fm=$('#fm').value;
  $('#ext').innerHTML=tbl(all.filter(x=>(!ft||x.tipo===ft)&&(!fm||x.data.startsWith(fm))&&(!q||(x.desc+' '+x.cat).toLowerCase().includes(q))).reverse());
  relatorio();calc();
}

const dl=(n,txt,m)=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type:m}));a.download=n;a.click()};

$('#f').onsubmit=e=>{
  e.preventDefault();
  L.push({id:Date.now(),tipo:$('#tipo').value,desc:$('#desc').value.trim(),cat:$('#cat').value.trim(),valor:+$('#valor').value,data:$('#data').value});
  save();e.target.reset();$('#data').value=iso(new Date());render();
};
document.addEventListener('click',e=>{
  const id=e.target.dataset&&e.target.dataset.id;
  if(id&&confirm('Excluir este lançamento?')){L=L.filter(x=>String(x.id)!==id);save();render()}
});
$('#csv').onclick=()=>dl('extrato.csv','\ufeffData;Descrição;Categoria;Tipo;Valor;Saldo\n'+comSaldo().map(x=>[fmtD(x.data),`"${x.desc.replace(/"/g,'""')}"`,`"${x.cat.replace(/"/g,'""')}"`,TIPOS[x.tipo],String(x.valor).replace('.',','),String(x.saldo.toFixed(2)).replace('.',',')].join(';')).join('\n'),'text/csv');
$('#bkp').onclick=()=>dl('backup-financas.json',JSON.stringify(L,null,1),'application/json');
$('#imp').onchange=e=>{
  const f=e.target.files[0];if(!f)return;
  const r=new FileReader();
  r.onload=()=>{try{
    const d=JSON.parse(r.result);if(!Array.isArray(d))throw 0;
    L=d.filter(x=>x&&TIPOS[x.tipo]&&x.valor>0&&/^\d{4}-\d{2}-\d{2}$/.test(x.data)).map((x,i)=>({id:x.id||Date.now()+i,tipo:x.tipo,desc:String(x.desc||''),cat:String(x.cat||''),valor:+x.valor,data:x.data}));
    save();render();alert('Backup restaurado.');
  }catch(_){alert('Arquivo inválido. Use um backup gerado por este site.')}};
  r.readAsText(f);e.target.value='';
};
$('#clr').onclick=()=>{if(confirm('Apagar TODOS os lançamentos? Não dá para desfazer.')){L=[];save();render()}};

document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{
  document.querySelectorAll('nav button,.tab').forEach(x=>x.classList.remove('on'));
  b.classList.add('on');$('#'+b.dataset.tab).classList.add('on');
  if(b.dataset.tab==='relatorios')relatorio();
});
['#ft','#fm','#fq','#rp','#rd'].forEach(s=>$(s).oninput=render);
$('#calc').oninput=calc;
$('#data').value=$('#rd').value=iso(new Date());
render();
