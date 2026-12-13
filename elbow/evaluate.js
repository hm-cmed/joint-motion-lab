(() => {
const L=id=>document.getElementById(id), quiz=L('quiz'), level=L('level'), model=document.querySelector('.layout');
const levels={begin:'肘を曲げる・伸ばす方向を、模型と結び付けます。',student:'前腕の骨の名称と、二頭筋・三頭筋のはたらきを区別します。',applied:'姿勢や動作の例から肘の運動を説明し、模型の限界を見分けます。'};
let state=null;
function visible(a){model.hidden=!a;}
function enable(b){for(const id of ['level','practice','exam']) L(id).disabled=!b;}
function reset(){state=null;quiz.replaceChildren();visible(true);enable(true);L('outcome').textContent=levels[level.value];}
function node(tag,t){const x=document.createElement(tag);if(t)x.textContent=t;return x;}
function button(t,fn){const x=node('button',t);x.type='button';x.addEventListener('click',fn);return x;}
function title(t){const x=node('h3',t);x.tabIndex=-1;quiz.append(x);x.focus();}
function start(mode){const bank=window.elbowQuestions[level.value][mode];state={mode,bank,at:0,answers:[],pending:false};enable(false);if(mode==='exam')L('play').getAttribute('aria-pressed')==='true'&&L('play').click();visible(mode!=='exam');show();}
function show(){
  const s=state,q=s.bank[s.at];quiz.replaceChildren();
  title((s.mode==='practice'?'練習':'確認テスト')+' '+(s.at+1)+' / '+s.bank.length);
  const form=node('form'),prompt=node('p',q.q);prompt.id='question';form.setAttribute('aria-labelledby','question');
  form.append(prompt);
  q.options.forEach((txt,i)=>{const label=node('label');label.className='option';const opt=node('input');Object.assign(opt,{type:'radio',name:'answer',value:String(i),required:true});label.append(opt,node('span',txt));form.append(label);});
  const submit=node('button',s.mode==='practice'?'答え合わせ':s.at===s.bank.length-1?'提出して採点':'次の問題');submit.type='submit';submit.disabled=true;form.addEventListener('change',()=>{submit.disabled=false;});
  const feedback=node('div');feedback.className='feedback';feedback.setAttribute('role','status');
  form.append(submit);quiz.append(form,feedback,button('中断して模型に戻る',()=>{reset();L('practice').focus();}));
  form.addEventListener('submit',e=>{
   e.preventDefault();if(s!==state||s.pending)return;const val=new FormData(form).get('answer');if(val===null)return;
   s.pending=true;const selected=Number(val);s.answers.push(selected);
   const next=()=>{s.at++;s.pending=false;if(s.at===s.bank.length)finish();else show();};
   if(s.mode==='exam'){next();return;}
   for(const el of form.elements)el.disabled=true;feedback.textContent=(selected===q.key?'正解。':'正解は「'+q.options[q.key]+'」です。')+q.why;
   const b=button(s.at===s.bank.length-1?'練習結果を見る':'次の問題',next);feedback.append(node('br'),b);b.focus();
  });
}
function finish(){
 const s=state;quiz.replaceChildren();const score=s.answers.filter((x,i)=>x===s.bank[i].key).length;
 title('結果：'+score+' / '+s.bank.length+' 問正解');
 const li=node('ol');s.bank.forEach((q,i)=>{const x=node('li');x.append(node('b',q.q),node('br'),node('small',(s.answers[i]===q.key?'正解｜':'不正解｜')+'回答：'+q.options[s.answers[i]]+'。 正答：'+q.options[q.key]+'。'+q.why));li.append(x);});quiz.append(li,button('模型とモード選択に戻る',()=>{reset();L('practice').focus();}));
}
L('practice').addEventListener('click',()=>start('practice'));L('exam').addEventListener('click',()=>start('exam'));level.addEventListener('change',reset);reset();
})();
