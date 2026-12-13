'use strict';
const $ = id=>document.getElementById(id), angle=$('angle'), play=$('play'), card=$('model'), quiz=$('quiz');
let degrees=0, frame=0, origin=null, phase=0;
function draw(value){degrees=Math.round(Math.min(35,Math.max(-35,value)));angle.value=degrees;
 const text=degrees?(degrees>0?'右回旋 ':'左回旋 ')+Math.abs(degrees)+'°':'正面 0°';
 $('out').value=text; angle.setAttribute('aria-valuetext',text); $('ribcage').setAttribute('transform','rotate('+degrees+' 200 174)');}
function stop(){cancelAnimationFrame(frame);frame=0;origin=null;play.textContent='連続再生';play.setAttribute('aria-pressed','false');}
function tick(ms){if(origin===null)origin=ms;draw(35*Math.sin(phase+(ms-origin)*Math.PI/3000));frame=requestAnimationFrame(tick);}
play.addEventListener('click',()=>{if(frame){stop();return;} phase=Math.asin(degrees/35);play.textContent='一時停止';play.setAttribute('aria-pressed','true');frame=requestAnimationFrame(tick);});
angle.addEventListener('input',()=>{const n=Number(angle.value);stop();draw(n);});
for(const button of document.querySelectorAll('[data-deg]'))button.addEventListener('click',()=>{stop();draw(Number(button.dataset.deg));});
$('muscles').addEventListener('change', e=>{$('musclePanel').hidden=!e.target.checked;});
draw(0);
const bank={
 basic:[
 ['胸郭の前方を示す矢印が、骨盤を動かさずに本人の右を向きました。この動きは？',['体幹の左回旋','体幹の右回旋','体幹の右側屈'],1,'胸郭の向きが骨盤に対して本人の右へ変わったので、右回旋です。','TR-01'],
 ['この模式図を上から見ると、胸郭はどの軸のまわりを回りますか？',['身体の上下方向の軸','身体の左右方向の軸','身体の前後方向の軸'],0,'軸回旋では、胸郭の向きが上下方向の軸のまわりで変わります。','TR-01'],
 ['実際の体幹では、ひねりはどこで生じますか？',['骨盤の形が変わって生じる','1か所の椎間関節だけで全角度を担う','複数の椎間の動きが積み重なる'],2,'模型は一軸ですが、実際の体幹全体のひねりには複数の椎間運動が寄与します。','TR-02']
 ],
 apply:[
 ['胸郭の向きを変える回旋に関わる筋の組み合わせは？',['外腹斜筋と内腹斜筋','大腿直筋と外側広筋','上腕二頭筋と上腕筋'],0,'外腹斜筋と内腹斜筋はどちらも体幹回旋に関わります。図は層の違いを示し、左右の活動量は示しません。','TR-03'],
 ['胸郭と骨盤が、外から見て両方とも同じ向き・同じ角度だけ右へ回りました。両者の向きの差は？',['右への差が増える','左への差が増える','向きの差は変わらない'],2,'同じ方向に同じ角度を足しても差は変わりません。模型では骨盤が固定される条件に限っています。','TR-01・モデルの範囲'],
 ['胸郭が骨盤に対して30°回ったとき、この模式図だけでは何が分かりませんか？',['胸郭が骨盤より右向きか左向きか','どの椎間が何度動いたか','骨盤を固定した設定かどうか'],1,'表示角度は胸郭と骨盤の向きの差です。椎間ごとの配分はモデル化していません。','TR-02']
 ]};
const node=(tag,content)=>{const e=document.createElement(tag);if(content)e.textContent=content;return e;};
function button(title,fn){const el=node('button',title);el.type='button';el.addEventListener('click',fn);return el;}
let s=null;
function model(on){card.hidden=!on;if(!on)stop();}
function stateControls(disabled){for(const id of ['level','practice','exam'])$(id).disabled=disabled;}
function start(mode){s={mode,qs:bank[$('level').value],at:0,answers:[]};stateControls(true);model(mode==='practice');view();}
function reset(){s=null;model(true);stateControls(false);quiz.replaceChildren();$('practice').focus();}
function heading(t){const h=node('h3',t);h.tabIndex=-1;quiz.append(h);h.focus();}
function view(){let run=s;let [q,options,key,why,ref]=run.qs[run.at];quiz.replaceChildren();
 const practice=run.mode==='practice';heading((practice?'練習':'確認テスト')+' '+(run.at+1)+' / '+run.qs.length);
 const form=node('form'), prompt=node('h4',q);prompt.id='prompt';form.setAttribute('aria-labelledby','prompt');form.append(prompt);
 options.forEach((label,i)=>{const row=node('label');row.className='choice';const item=node('input');Object.assign(item,{type:'radio',name:'ans',value:String(i),required:true});row.append(item,node('span',label));form.append(row);});
 const send=node('button',practice?'答え合わせ':run.at===run.qs.length-1?'提出して採点':'次へ');send.type='submit';send.disabled=true;form.append(send);
 const fb=node('div');fb.className='feedback';fb.setAttribute('role','status');quiz.append(form,fb,button('中断して模型に戻る',reset));
 form.addEventListener('change',()=>send.disabled=false);
 form.addEventListener('submit',e=>{e.preventDefault();if(run!==s||run.answers.length>run.at)return;const v=new FormData(form).get('ans');if(v===null)return;const chosen=+v;run.answers.push(chosen);
  const next=()=>{run.at++;run.at<run.qs.length?view():finish(run);};
  if(!practice){next();return;}
  for(const item of form.elements)item.disabled=true;
  fb.append(node('p',(chosen===key?'正解。':'正解は「'+options[key]+'」です。')+why+' ［'+ref+'］'));
  const nextBtn=button(run.at===run.qs.length-1?'結果を見る':'次の問題',next);fb.append(nextBtn);nextBtn.focus();
 });}
function finish(run){quiz.replaceChildren();const n=run.answers.filter((a,i)=>a===run.qs[i][2]).length;heading('結果：'+n+' / '+run.qs.length+' 問正解');
 const list=node('ol');list.className='result';
 run.qs.forEach(([q,opts,k,why,ref],i)=>{const line=node('li');line.append(node('b',q),node('p',(run.answers[i]===k?'正解':'不正解')+'。正答：'+opts[k]+'。'+why+' ［'+ref+'］'));list.append(line);});
 quiz.append(list,button('模型とモード選択に戻る',reset));}
$('practice').addEventListener('click',()=>start('practice'));$('exam').addEventListener('click',()=>start('exam'));

