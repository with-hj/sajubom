/* =====================================================================
   사주봄 v101 · 단편(5대 테마 15개 세부 탭) 첫 화면 2~3줄 훅
   — 결과 맨 위에 그 테마에 맞는 결론 2~3줄만 먼저 보여준다.
   — 원국(일간·일주·강약·십성·용신·합충·대운·세운·월운)에서 바로 뽑는다.
   ===================================================================== */
(function(){
'use strict';
var S=window.SJ; if(!S) return;
var NY=2027;
var RELW={'충':'부딪힘','형':'얽힘','파':'끊김','해':'어긋남','원진':'서운함','육합':'어울림','삼합':'큰 어울림','방합':'모임','동일':'겹침'};
var POSW={'년주':'태어난 해 자리','월주':'태어난 달 자리','일주':'나의 자리','시주':'태어난 시간 자리','년지':'태어난 해 자리','월지':'태어난 달 자리','일지':'나의 자리','시지':'태어난 시간 자리'};
function nm(name){ name=String(name||'').trim(); return (!name||name==='당신'||name==='고객')?'당신':name; }
function elK(i){ return S.EL_KO[i]+'('+S.EL_HAN[i]+')'; }
function gz(st,br){ return S.STEM_KO[st%10]+S.BR_KO[br%12]+'('+S.STEM_HAN[st%10]+S.BR_HAN[br%12]+')'; }
function relTxt(r){ if(r&&r.a){ return (POSW[r.a]||r.a)+'·'+(POSW[r.b]||r.b)+' '+(RELW[r.type]||r.type); } return (POSW[r.pos]||r.pos)+' '+(RELW[r.type]||r.type); }
function relJoin(rels,n){ var a=(rels||[]).slice(0,n||2).map(relTxt); return a.join(', '); }
function monthsOf(R,year,pred){
  var out=[]; for(var m=1;m<=12;m++){ try{ var r=S.monthRead(R,year,m); if(pred(r,m)) out.push(m); }catch(e){} } return out;
}
function monthsAhead(R,n,pred){
  var out=[], now=new Date(), y=now.getFullYear(), m=now.getMonth()+1;
  for(var i=0;i<n;i++){ try{ var r=S.monthRead(R,y,m); if(pred(r,m,i)) out.push({y:y,m:m,r:r}); }catch(e){} m++; if(m>12){m=1;y++;} }
  return out;
}
function yearsOf(R,y0,y1,pred){
  var out=[]; for(var y=y0;y<=y1;y++){ try{ var r=S.yearRead(R,y); if(pred(r,y)) out.push(r); }catch(e){} } return out;
}
function mLbl(a){ return a.map(function(m){ return m+'월'; }).join('·'); }
function yLbl(a){ return a.map(function(r){ return r.y+'년('+r.g+')'; }).join(', '); }
function esc(s){ return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

/* ---------------- 15개 탭 훅 ---------------- */
var H={};

/* 1. 신년운세 — 2027 정미년 */
H.newyear=function(R,c,d,inp,name){
  var y=S.yearRead(R,NY);
  var open=monthsOf(R,NY,function(r){ return r.tone==='open'; });
  var hold=monthsOf(R,NY,function(r){ return r.tone==='hold'; });
  var tone=(y.tone==='open'?'문이 열리는 해':(y.tone==='hold'?'버티는 해':'오르내리는 해'));
  var L=[];
  L.push(NY+'년 '+y.gz+' — '+esc(nm(name))+' 님에게는 <em>'+y.g+'</em>이 서는 해예요. '+tone+'입니다.');
  var rels=relJoin(y.rels,2);
  L.push((rels?('사주와는 '+rels+'으로 만나고, '):'사주와 크게 부딪히지 않고 ')+(y.yong?'힘이 되는 기운이 직접 들어옵니다.':(y.gi?'조심할 기운이 함께 들어와 벌이기보다 지키는 쪽이 남습니다.':'무엇을 심느냐가 그대로 결과가 됩니다.')));
  if(open.length||hold.length){
    L.push((open.length?('문이 열리는 달은 <b>'+mLbl(open.slice(0,4))+'</b>'+(hold.length?', ':'')):(hold.length?'':''))+(open.length&&hold.length?'':(open.length?' — 먼저 두드릴 일을 이 달에 잡으세요':'큰 결정은 다음 해로 미루는 편이 낫습니다.'))+(hold.length?'결정을 미뤄야 할 달은 <b>'+mLbl(hold.slice(0,4))+'</b>입니다.':''));
  } else L.push('한 해 내내 잔잔하게 흐르는 달들이라, 달보다 분기의 흐름을 보세요.');
  return L;
};

/* 2. 평생사주 */
H.life=function(R,c,d,inp,name){
  var best=S.bestDaeun(R,c), bd=R.daeun[best.i], bg=S.tenGod(R.dStem,bd.idx%10);
  var L=[];
  L.push(esc(nm(name))+' 님은 <em>'+S.ILJU[R.dIdx][0]+'</em> — '+S.ILJU[R.dIdx][2]+'의 결을 타고났어요.');
  L.push('가장 두터운 힘은 '+({비겁:'나·동료',식상:'표현·재능',재성:'돈·결과',관성:'자리·책임',인성:'배움·보호'}[c.topGrp]||c.topGrp)+' '+c.grp[c.topGrp]+'개, 채우면 편해지는 기운은 <em>'+elK(c.yongEl)+'</em>입니다.');
  L.push('10년의 판이 가장 크게 열리는 때는 <b>'+bd.from+'~'+bd.to+'세</b> — '+bg+'이 드는 10년입니다.');
  return L;
};

/* 3. 썸 속마음 */
H.sseom=function(R,c,d,inp,name){
  var pc=null; try{ pc=S.partnerChart(inp); }catch(e){}
  var L=[];
  if(pc){
    var pR=pc.R;
    L.push('그 사람은 <b>'+S.ILJU[pR.dIdx][0]+'</b> — '+S.ILJU[pR.dIdx][2]+' 쪽이에요.');
    var cs=null; try{ cs=S.coupleScore(R,pR); }catch(e){}
    if(cs) L.push('두 사주의 어울림은 <b>'+cs.s+'점</b>. '+(cs.notes||[]).slice(0,2).join(', ')+'.');
    var m=monthsAhead(R,6,function(r){ return r.tone==='open'; });
    if(m.length) L.push('먼저 마음을 꺼내기 좋은 달은 <b>'+m.slice(0,2).map(function(x){return x.y+'.'+(x.m<10?'0':'')+x.m;}).join(' · ')+'</b>입니다.');
    else L.push('이 6개월은 재는 쪽이 낫습니다 — 연락은 한 번만, 답은 하루 뒤에 보내세요.');
  } else {
    L.push('상대의 생년월일을 넣으면 그 사람 마음의 온도까지 짚어 드립니다 — 지금은 내 쪽 결부터 볼게요.');
    try{ L.push(S.loveSignal(R,c)); }catch(e){ L.push('좋아해도 표현이 한 박자 늦는 쪽이에요.'); }
    var star=(inp&&inp.gender==='m')?'재성':'관성';
    var ys=yearsOf(R,NY,NY+4,function(r){ return r.grp===star; });
    L.push(ys.length?('그 마음을 알아보는 해는 <b>'+yLbl(ys.slice(0,2))+'</b>입니다.'):'앞으로 4년은 그 해가 뚜렷하지 않아, 해보다 만나는 자리의 밀도가 중요해요.');
  }
  return L;
};

/* 4. 연애운 */
H.love=function(R,c,d,inp,name){
  var fem=(inp&&inp.gender!=='m');
  var star=fem?'관성':'재성';
  var ys=yearsOf(R,NY,NY+4,function(r){ return r.grp===star; });
  var ms=monthsAhead(R,12,function(r){ return r.grp===star||(r.rels||[]).some(function(x){ return x.type==='합'||x.type==='육합'; }); });
  var L=[];
  try{ L.push(esc(nm(name))+' 님은 '+S.loveSignal(R,c)); }catch(e){ L.push('좋아해도 표현이 한 박자 늦는 쪽이에요.'); }
  L.push(ys.length?((inp&&inp.ctx&&inp.ctx.marry==='married'?'관계가 다시 움직이는 해는 <b>':'사람이 들어오는 해는 <b>')+yLbl(ys.slice(0,2))+'</b>입니다.'):'앞으로 4년은 '+star+'의 해가 뚜렷하지 않아, 해보다 곁의 사람과 보내는 시간의 밀도가 중요해요.');
  if(ms.length) L.push('마음이 오가는 달은 <b>'+ms.slice(0,3).map(function(x){ return x.y+'.'+(x.m<10?'0':'')+x.m; }).join(' · ')+'</b> — 이 달에 '+((inp&&inp.ctx&&inp.ctx.marry==='married')?'배우자와의 대화·계획':'제안·고백')+'을 잡으세요.');
  return L;
};

/* 5. 재회운 */
H.reunion=function(R,c,d,inp,name){
  var fem=(inp&&inp.gender!=='m');
  var star=fem?'관성':'재성';
  var ms=monthsAhead(R,12,function(r){ return r.grp===star; });
  var risky=monthsAhead(R,12,function(r){ return (r.rels||[]).some(function(x){ return x.type==='충'||x.type==='원진'; }); });
  var L=[];
  L.push('끊어진 관계를 다시 여는 문은 <em>'+star+'</em>이 들어오는 때예요.');
  L.push(ms.length?('앞으로 12개월 중 연락의 문이 열리는 달은 <b>'+ms.slice(0,3).map(function(x){ return x.y+'.'+(x.m<10?'0':'')+x.m; }).join(' · ')+'</b>입니다.'):'앞으로 12개월은 그 문이 뚜렷하지 않아요 — 연락보다 마음을 정리하는 쪽이 낫습니다.');
  if(risky.length) L.push('부딪히는 달은 <b>'+risky.slice(0,2).map(function(x){ return x.y+'.'+(x.m<10?'0':'')+x.m; }).join(' · ')+'</b> — 이 달은 첫 연락을 미루세요.');
  return L;
};

/* 6. 커플궁합 */
H.couple=function(R,c,d,inp,name){
  var pc=null; try{ pc=S.partnerChart(inp); }catch(e){}
  var L=[];
  if(pc){
    var pR=pc.R, cs=null; try{ cs=S.coupleScore(R,pR); }catch(e){}
    L.push('두 사주는 <b>'+S.ILJU[R.dIdx][0]+'</b>과 <b>'+S.ILJU[pR.dIdx][0]+'</b> — '+(cs?('어울림 <b>'+cs.s+'점</b>'):'만나는 자리가 있습니다')+'.');
    if(cs) L.push((cs.notes||[]).slice(0,3).map(esc).join(', ')+'.');
    var mm=monthsAhead(R,12,function(r){ return (r.rels||[]).some(function(x){ return x.type==='충'; }); });
    L.push(mm.length?('부딪히기 쉬운 달은 <b>'+mm.slice(0,2).map(function(x){ return x.y+'.'+(x.m<10?'0':'')+x.m; }).join(' · ')+'</b> — 이 달에는 큰 결정을 그 뒤로 미루세요.'):'앞으로 12개월은 크게 부딪히는 달이 없어, 함께 계획을 세우기 좋아요.');
  } else {
    L.push(esc(nm(name))+' 님의 자리는 <em>'+S.ILJU[R.dIdx][0]+'</em> — '+S.SPOUSE[R.dBranch]+' 쪽이 오래 편해요.');
    L.push('상대의 생년월일을 넣으면 두 사람이 만나는 자리와 부딪히는 자리까지 짚어 드립니다.');
  }
  return L;
};

/* 7. 결혼운 */
H.wedding=function(R,c,d,inp,name){
  var fem=(inp&&inp.gender!=='m');
  var star=fem?'관성':'재성';
  var ys=yearsOf(R,NY,NY+4,function(r){ return r.grp===star; });
  var L=[];
  L.push('배우자 자리는 '+S.BR_KO[R.dBranch]+'('+S.BR_HAN[R.dBranch]+') — <em>'+S.SPOUSE[R.dBranch]+'</em> 쪽이 오래 편해요.');
  L.push(ys.length?('결혼의 문이 열리는 해는 <b>'+yLbl(ys.slice(0,2))+'</b>입니다.'):'앞으로 4년은 그 문이 뚜렷하지 않아요 — 해보다 사람을 만나는 자리의 밀도가 중요합니다.');
  L.push('지금 '+R.daeun[R.curDaeun].from+'~'+R.daeun[R.curDaeun].to+'세의 10년은 '+S.tenGod(R.dStem,R.daeun[R.curDaeun].idx%10)+'이 도는 흐름이에요.');
  return L;
};

/* 8. 이혼 위기 */
H.divorce=function(R,c,d,inp,name){
  var risky=monthsAhead(R,12,function(r){ return (r.rels||[]).some(function(x){ return x.type==='충'||x.type==='원진'; }); });
  var rel=d.branchRels.filter(function(r){ return r.type==='충'||r.type==='형'||r.type==='원진'; })[0];
  var L=[];
  if(rel) L.push('이 사주는 '+relTxt(rel)+' 자리가 있어, 가까운 사이일수록 같은 곳에서 흔들립니다.');
  else L.push('이 사주는 일지와 부딪히는 자리가 없어, 위기는 성격 차이보다 지친 시기에 먼저 옵니다.');
  L.push(risky.length?('앞으로 12개월 중 흔들리기 쉬운 달은 <b>'+risky.slice(0,3).map(function(x){ return x.y+'.'+(x.m<10?'0':'')+x.m; }).join(' · ')+'</b> — 이 달에는 말을 반 박자 늦추세요.'):'앞으로 12개월은 부딪히는 달이 없어요 — 지금 정리해 둘 것이 있다면 이때가 좋습니다.');
  L.push('버틸 수 있는 선: 말로 상처 주는 한 문장이 나왔다면 그날은 더 말하지 않기, 결정은 사흘 뒤에.');
  return L;
};

/* 9. 임신운 */
H.birth=function(R,c,d,inp,name){
  var fem=(inp&&inp.gender!=='m');
  var star=fem?'식상':'관성';
  var ys=yearsOf(R,NY,NY+4,function(r){ return r.grp===star; });
  var ms=monthsAhead(R,14,function(r){ return r.grp===star||(r.rels||[]).some(function(x){ return x.type==='합'||x.type==='육합'; }); });
  var L=[];
  L.push('아이를 부르는 기운은 <em>'+star+'</em>'+(fem?' — 좋아하고 표현하는 쪽이에요.':' — 맡고 책임지는 쪽이에요.'));
  L.push(ys.length?('그 기운이 해로 서는 때는 <b>'+yLbl(ys.slice(0,2))+'</b>입니다.'):'앞으로 4년은 그 문이 뚜렷하지 않아요 — 몸과 생활의 리듬을 먼저 세우는 쪽이 맞습니다.');
  if(ms.length) L.push('달까지 좁히면 <b>'+ms.slice(0,3).map(function(x){ return x.y+'.'+(x.m<10?'0':'')+x.m; }).join(' · ')+'</b> — 이 달에 검사·상담을 맞춰 두세요.');
  return L;
};

/* 10. 자녀 성장운 */
H.child=function(R,c,d,inp,name){
  var cc=null; try{ cc=S.childChart(inp); }catch(e){}
  var L=[];
  if(cc){
    var Rc=cc.R;
    L.push('아이는 <b>'+S.ILJU[Rc.dIdx][0]+'</b> — '+S.ILJU[Rc.dIdx][2]+'의 결이에요.');
    L.push('가장 두터운 힘은 '+({비겁:'나·동료',식상:'표현·재능',재성:'돈·결과',관성:'자리·책임',인성:'배움·보호'}[cc.c.topGrp]||cc.c.topGrp)+' '+cc.c.grp[cc.c.topGrp]+'개, 채우면 힘이 되는 기운은 <b>'+elK(cc.c.yongEl)+'</b>입니다.');
    L.push('아이에게 힘이 되는 말과 지치는 순간은 아래 장들에서 하나씩 풀어 드립니다.');
  } else {
    var sikEl=S.mod(R.dayEl+1,5);
    L.push('이 사주가 아이에게 주는 인상은 <b>'+S.EL_PERSON[sikEl]+'</b>이에요.');
    L.push('아이의 생년월일을 넣으면 그 아이의 기질과 재능, 공부 방식까지 짚어 드립니다.');
  }
  return L;
};

/* 11. 부모·자녀 궁합 */
H.parent=function(R,c,d,inp,name){
  var cc=null; try{ cc=S.childChart(inp); }catch(e){}
  var L=[];
  if(cc){
    var pR=cc.R, cs=null; try{ cs=S.coupleScore(R,pR); }catch(e){}
    L.push('부모와 아이는 <b>'+S.ILJU[R.dIdx][0]+'</b>과 <b>'+S.ILJU[pR.dIdx][0]+'</b> — '+(cs?('어울림 <b>'+cs.s+'점</b>'):'만나는 자리가 있어요')+'.');
    if(cs) L.push((cs.notes||[]).slice(0,3).map(function(t){ return esc(String(t).replace(/^상대/, '아이')); }).join(', ')+'.');
    L.push('아이가 가장 편해지는 자리는 <b>'+S.ENV_BY_EL[pR.dayEl]+'</b>입니다.');
  } else {
    var childStar=(inp&&inp.gender==='m')?'관성':'식상';
    L.push('이 사주에서 아이의 자리는 <em>'+childStar+'</em> — '+(childStar==='식상'?'표현하고 돌보는 쪽':'맡고 책임지는 쪽')+'이에요.');
    L.push('아이의 생년월일(또는 부모의 사주)을 넣으면 세 사람 사이의 반복되는 장면까지 짚어 드립니다.');
  }
  return L;
};

/* 12. 재물·금전운 */
H.money=function(R,c,d,inp,name){
  var je=c.gc['정재']||0, py=c.gc['편재']||0, jae=c.grp['재성']||0;
  var hj=(c.hid&&c.hid.grp)?(c.hid.grp['재성']||0):0;
  var ys=yearsOf(R,NY,NY+4,function(r){ return r.grp==='재성'; });
  var L=[];
  L.push('이 사주에 돈의 기운은 <em>'+jae+'개</em>'+(hoverTxt(jae,je,py,hj))+'.');
  L.push(ys.length?('돈이 움직이는 해는 <b>'+yLbl(ys.slice(0,2))+'</b>입니다.'):'앞으로 4년은 돈의 해가 뚜렷하지 않아요 — 관리가 곧 수입입니다.');
  var bad=monthsAhead(R,12,function(r){ return r.tone==='hold'; });
  L.push(bad.length?('새기 쉬운 달은 <b>'+bad.slice(0,3).map(function(x){ return x.y+'.'+(x.m<10?'0':'')+x.m; }).join(' · ')+'</b> — 큰 결제를 미루세요.'):'앞으로 12개월은 큰 지출을 미뤄야 할 달이 없어요.');
  return L;
};
function hoverTxt(jae,je,py,hj){
  if(jae===0) return hj>0?(' — 겉엔 없지만 속에 숨은 돈의 기운이 '+hj+'개 있어요') :' — 돈의 자리가 겉에 없어요';
  if(jae>=3) return ' — 버는 문도, 새는 문도 여러 개예요';
  if(py>=2) return ' — 큰 판을 보는 눈이 있어요';
  if(je>=2) return ' — 꾸준히 쌓는 쪽이 몸에 맞아요';
  return ' — '+(je?'정재':'편재')+' 한 줄, 문은 하나예요';
}

/* 13. 직업·이직운 */
H.job=function(R,c,d,inp,name){
  var cm=null; try{ cm=S.careerMap(R); }catch(e){}
  var ys=yearsOf(R,NY,NY+4,function(r){ return r.grp==='관성'; });
  var L=[];
  if(cm){
    L.push('이 사주에서 가장 센 일의 결은 <em>'+cm.wideRole+'</em> 쪽이에요.'+(cm.roles[0]?' 실제 직업으로 보면 '+cm.roles[0]+(cm.roles[1]?', '+cm.roles[1]:'')+' 같은 자리입니다.':''));
    L.push('두 번째 수입의 줄은 '+cm.secondGrp+' — '+(cm.sub[0]||'작은 시도')+'부터 만들어 보세요.');
  }
  L.push(ys.length?('자리를 옮기기 좋은 해는 <b>'+yLbl(ys.slice(0,2))+'</b>입니다.'):'앞으로 4년은 자리의 해가 뚜렷하지 않아요 — 실력과 기록을 쌓기 좋은 때입니다.');
  return L;
};

/* 14. 사업·부업운 */
H.startup=function(R,c,d,inp,name){
  var cm=null; try{ cm=S.careerMap(R); }catch(e){}
  var cur=R.daeun[R.curDaeun], cg=S.tenGod(R.dStem,cur.idx%10);
  var ys=yearsOf(R,NY,NY+4,function(r){ return r.grp==='재성'||r.grp==='식상'; });
  var L=[];
  if(cm) L.push('이 사주에서 사업의 씨앗은 <em>'+(cm.biz[0]||'작은 검증 후 확장')+'</em>이에요.');
  L.push('지금 '+cur.from+'~'+cur.to+'세의 10년은 '+cg+' — '+(S.GOD_GROUP[cg]==='재성'?'돈이 움직이는 구간이라 작게 시작해 검증하기 좋습니다.':(S.GOD_GROUP[cg]==='식상'?'만든 것을 밖으로 꺼내기 좋은 구간입니다.':'벌이기보다 준비와 기록이 남는 구간입니다.')));
  L.push(ys.length?('시작해 볼 문이 열리는 해는 <b>'+yLbl(ys.slice(0,2))+'</b>입니다.'):'앞으로 4년은 문이 뚜렷하지 않아요 — 작은 판으로 먼저 검증하세요.');
  return L;
};

/* 15. 부동산·문서운 */
H.estate=function(R,c,d,inp,name){
  var w=null; try{ w=S.docu(R); }catch(e){}
  var L=[];
  if(w){
    L.push('취득 지수는 <b>'+w.score+'/100</b> — '+w.grade+'입니다.');
    var win=[w.winFirst,w.winSecond].filter(Boolean);
    var bad=monthsAhead(R,12,function(r){ return r.tone==='hold'; });
    L.push(win.length?('계약하기 좋은 타이밍은 <b>'+win.map(function(x){return x.y+'년 '+x.gz;}).join(', ')+'</b>입니다.'):(w.top5?('가장 점수가 높은 해는 <b>'+w.top5.y+'년 '+w.top5.gz+'</b>입니다.'):'해보다 서류와 명의 순서가 중요합니다.'));
    L.push(bad.length?('서명을 피할 달은 <b>'+bad.slice(0,2).map(function(x){ return x.y+'.'+(x.m<10?'0':'')+x.m; }).join(' · ')+'</b>입니다.'):'앞으로 12개월은 서명을 피할 달이 없어요.');
  } else {
    L.push('집과 계약은 문서·명의·자금 세 가지가 받쳐 줄 때 움직입니다.');
  }
  return L;
};

/* ---------------- 출력 ---------------- */
function hookHTML(tab,R,c,inp,name){
  var fn=H[tab]; if(!fn) return '';
  var d=null; try{ d=S.deep(R); }catch(e){}
  var L=[]; try{ L=fn(R,c,d,inp||{},name)||[]; }catch(e){ if(window.console) console.error('hook',tab,e); return ''; }
  L=L.filter(function(x){ return x && String(x).trim(); });
  if(!L.length) return '';
  var labels={newyear:'2027년, 먼저 이것만',life:'타고난 결, 먼저 이것만',sseom:'그 사람의 결, 먼저 이것만',love:'사람이 들어오는 때, 먼저 이것만',reunion:'다시 이어지는 문, 먼저 이것만',couple:'두 사람의 자리, 먼저 이것만',wedding:'결혼의 문, 먼저 이것만',divorce:'흔들리는 자리, 먼저 이것만',birth:'아이의 문, 먼저 이것만',child:'아이의 결, 먼저 이것만',parent:'세 사람의 자리, 먼저 이것만',money:'돈의 그릇, 먼저 이것만',job:'일의 방향, 먼저 이것만',startup:'사업의 씨앗, 먼저 이것만',estate:'집과 계약, 먼저 이것만'};
  var h='<div class="res-hook fade-in" data-hook="'+esc(tab)+'"><div class="rhk-k">'+esc(labels[tab]||'먼저 이것만')+'</div>';
  L.slice(0,3).forEach(function(t,i){ h+='<p'+(i===0?' class="one"':'')+'>'+t+'</p>'; });
  return h+'</div>';
}
window.THEME_HOOK=hookHTML;
})();
