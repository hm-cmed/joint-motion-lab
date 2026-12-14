'use strict';
const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s));
let value=0,frame=null,start=0,mode='practice';
function draw(n){
 value=n;const a=Math.PI*n/100,x=165+59*Math.cos(a),y=264;
 $('#radius').setAttribute('d','M224 54 Q '+(224+11*Math.sin(a))+' 123 '+((224+x)/2+4*Math.sin(a))+' 162 T '+x+' '+y);
 $('#end').setAttribute('cx',x);
 $('#teres').setAttribute('d','M155 82 L'+((224+x)/2)+' 144');
 $('#quad').setAttribute('d','M165 233 L'+(x+(224-x)*0.13)+' 233');
 $('#slider').value=Math.round(n);
 const pose=n<1?'回外位':n>99?'回内位':n<49?'回外側':n>51?'回内側':'中間位';
 if($('#pose').textContent!==pose)$('#pose').textContent=pose;
 all('[data-v]').forEach(b=>b.setAttribute('aria-pressed',String(Math.abs(n-Number(b.dataset.v))<1)));
}
function stop(){if(frame!==null)cancelAnimationFrame(frame);frame=null;$('#play').textContent='連続再生';$('#play').setAttribute('aria-pressed','false');}
function tick(t){if(!start)start=t;draw(50-50*Math.cos((t-start)/510+Math.acos(1-2*tick.initial/100)));frame=requestAnimationFrame(tick);}
$('#play').onclick=()=>{if(frame!==null)return stop();start=0;tick.initial=value;$('#play').textContent='一時停止';$('#play').setAttribute('aria-pressed','true');frame=requestAnimationFrame(tick);};
all('[data-v]').forEach(b=>b.onclick=()=>{stop();draw(+b.dataset.v);});
$('#slider').oninput=e=>{stop();draw(+e.target.value);};
function toggle(button,layer,name,extra){$(button).onclick=()=>{const on=$(button).getAttribute('aria-pressed')==='false';$(button).setAttribute('aria-pressed',String(on));$(button).textContent=name+(on?'を隠す':'を表示');$(layer).hidden=!on;$(layer).style.display=on?'':'none';if(extra)$(extra).hidden=!on;};}
toggle('#mt','#muscle','回内筋','#ml');toggle('#lt','#ligament','輪状靱帯');
const qs=[
 ['基礎｜回内位で、橈骨と尺骨はどう見えますか？',['平行になる','橈骨が尺骨を横切る','2本が1本につながる'],1,'回内位では橈骨が尺骨に対して交差します。［FA-01 / A］'],
 ['基礎｜前腕の回内に関わる組み合わせは？',['上腕筋と上腕三頭筋','三角筋と上腕筋','円回内筋と方形回内筋'],2,'円回内筋と方形回内筋はどちらも回内に関わります。［FA-03 / B］'],
 ['応用｜肘の曲げ角度を変えずに手のひらを返すとき、関わるのは？',['近位と遠位の橈尺関節','腕尺関節だけ','手関節だけ'],0,'近位で橈骨頭が回転し、遠位でも橈骨が尺骨に対して移動します。［FA-02 / A・C］'],
 ['応用｜近位で橈骨頭を取り囲むのは？',['方形回内筋','輪状靱帯','上腕三頭筋腱'],1,'輪状靱帯が橈骨頭を取り囲んで支えます。［FA-04 / C］']
];
function picked(i){return $('input[name="q'+i+'"]:checked');}
function feedback(i){const p=picked(i);$('#f'+i).textContent=p?(+p.value===qs[i][2]?'正解。':'不正解。')+qs[i][3]:'';}
function reset(){const f=$('#quiz');f.replaceChildren();$('#result').textContent='';
 qs.forEach(([title,opts],i)=>{const fs=document.createElement('fieldset'),lg=document.createElement('legend');lg.textContent=(i+1)+'. '+title;fs.append(lg);
 opts.forEach((v,j)=>{const lb=document.createElement('label'),inp=document.createElement('input');lb.className='opt';inp.type='radio';inp.name='q'+i;inp.value=j;inp.onchange=()=>{$('#result').textContent='';if(mode==='practice')feedback(i);else all('.feedback').forEach(x=>x.textContent='');};lb.append(inp,document.createTextNode(v));fs.append(lb);});
 const p=document.createElement('span');p.id='f'+i;p.className='feedback';p.setAttribute('aria-live','polite');fs.append(p);f.append(fs);});
}
all('[data-mode]').forEach(b=>b.onclick=()=>{if(mode===b.dataset.mode)return;mode=b.dataset.mode;all('[data-mode]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));reset();});
$('#reset').onclick=reset;
$('#score').onclick=()=>{const n=qs.filter((q,i)=>picked(i)).length;if(n<qs.length){$('#result').textContent='未回答が '+(qs.length-n)+' 問あります。';return;}
 const score=qs.filter((q,i)=>+picked(i).value===q[2]).length;$('#result').textContent=score+' / '+qs.length+' 問正解';qs.forEach((q,i)=>feedback(i));};
draw(0);reset();
