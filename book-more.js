/* =====================================================================
   사주봄 인생사주 리포트 — 시간의 지도 (평생 대운 · 5년 세운 · 12개월 월력)
   + 개운 처방 · 자동 분석 확인 · 부록
   ===================================================================== */
(function(){
'use strict';
var S=window.SJ, B=window.BOOK;
function gzP(st,br){ return S.STEM_KO[st%10]+S.BR_KO[br%12]+'('+S.STEM_HAN[st%10]+S.BR_HAN[br%12]+')'; }
/* v66 · 표 안의 ‘갑인(甲寅)’이 괄호 안에서 쪼개지지 않게 (book.js와 같은 헬퍼, 이 파일은 별도 스코프) */
function tw_(s){ return '<span class="tw">'+s+'</span>'; }
var M={};
function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}
function n2(n){return n<10?'0'+n:''+n;}
function elK(i){return S.EL_KO[i]+'('+S.EL_HAN[i]+')';}
function elS(i){return '<b>'+S.EL_KO[i]+'</b>('+S.EL_HAN[i]+')';}
function elKj(i,p){ return elK(i)+S.josaP(S.EL_KO[i],p||'이가'); }
function stemS(s){return S.STEM_KO[s]+'('+S.STEM_HAN[s]+')';}
function brS(b){return S.BR_KO[b]+'('+S.BR_HAN[b]+')';}
function page(label,body,opt){
  opt=opt||{};
  return '<section class="pg"><div class="pg-hd"><span class="l">사주봄 · LIFE SAJU REPORT</span><span class="r">'+label+'</span></div>'+
    '<div class="pg-bd'+(opt.spread?' spread':'')+'">'+body+'</div>'+
    '<div class="pg-ft"><span>사주봄 · 인생사주 리포트</span><span class="pn">__PN__</span></div></section>';
}
function push(h){ B.pages.push(h); }
function chapter(key,no,title,sub){ B.chapters.push({key:key,no:no,title:title,sub:sub,page:B.pages.length+1}); }
function secLabel(no,label){ return '<div class="sec-label"><span>'+no+'</span>'+label+'</div>'; }
var KEY_CT=/한 줄|결론 세 줄|가슴에 탁/;
function callout(t,b){ return '<div class="callout'+(KEY_CT.test(t)?' key':'')+'"><div class="ct">'+t+'</div>'+b+'</div>'; }

var DAEUN_GROUP={
 '비겁':'내 힘을 쓰는 10년입니다. 자존심과 독립심이 앞에 서고, 동료·경쟁자와의 관계가 삶의 중심이 됩니다. 이 10년에 남는 것은 <b>내 이름으로 만든 것</b>입니다.',
 '식상':'내가 만든 것이 밖으로 나가는 10년입니다. 재능·표현·기술이 평가받고, 만들고 가르치고 파는 일이 힘을 받습니다. 이 10년에 남는 것은 <b>작품과 기록</b>입니다.',
 '재성':'돈과 현실이 구체적으로 움직이는 10년입니다. 수입의 구조가 바뀌고, 계약·정산·투자가 일상이 됩니다. 이 10년에 남는 것은 <b>현금흐름과 자산</b>입니다.',
 '관성':'책임과 자리가 따라오는 10년입니다. 조직·자격·계약이 중요해지고, 나를 규율하는 것이 오히려 나를 키웁니다. 이 10년에 남는 것은 <b>직함과 신뢰</b>입니다.',
 '인성':'배우고 보호받는 10년입니다. 공부·휴식·사람의 도움이 힘이 되고, 결정이 늦어지기 쉽습니다. 이 10년에 남는 것은 <b>실력과 사람</b>입니다.'
};
var DAEUN_FIELD={
 '비겁':{money:'수입이 내 이름과 함께 움직입니다. 동업·공동 작업은 몫을 문서로 남기세요.',work:'내 일을 세우기 좋습니다. 다만 혼자 다 하려는 습관이 나오면 사람을 잃습니다.',love:'각자의 자리를 확인하는 10년입니다. 가까울수록 예의를 지키세요.',health:'힘이 넘치는데 풀 곳이 없으면 고집과 불면으로 나타납니다. 몸을 쓰는 운동이 필요합니다.'},
 '식상':{money:'기술·콘텐츠가 돈이 됩니다. 만든 것을 밖으로 꺼낼수록 유리합니다.',work:'표현과 창작의 10년입니다. 규칙이 강한 조직보다 결과로 평가받는 곳이 맞습니다.',love:'말과 표현이 늘어 관계가 가벼워지고 즐거워집니다. 다만 말이 앞서 오해가 생깁니다.',health:'에너지 소모가 큽니다. 잠과 식사를 고정하지 않으면 3년 뒤에 체력이 꺾입니다.'},
 '재성':{money:'수입의 그릇이 커지는 10년입니다. 벌이를 키우되 새는 곳을 먼저 막으세요.',work:'영업·구매·유통·금융처럼 돈이 도는 일이 맞습니다. 성과가 숫자로 보이는 자리가 좋습니다.',love:'현실적인 조건이 관계의 중심이 됩니다. 데이트보다 생활이 중요해집니다.',health:'일과 돈에 몰두하면 허리와 소화가 먼저 상합니다. 하루 한 끼는 꼭 따뜻하게.'},
 '관성':{money:'자리가 돈을 만듭니다. 안정된 수입이 늘고, 큰 지출은 신중해집니다.',work:'승진·자격·책임이 따라옵니다. 압박을 버티면 단단해지고, 안고 있으면 병이 됩니다.',love:'관계의 이름이 정해지고 책임이 커집니다. 결혼·양가 일정이 중심에 옵니다.',health:'압박이 몸으로 옵니다. 어깨·목·혈압을 먼저 보세요. 이 10년은 휴가를 일정에 먼저 넣어야 합니다.'},
 '인성':{money:'큰 투자보다 실력을 사는 쪽이 남습니다. 배움에 쓴 돈이 10년 뒤 자산이 됩니다.',work:'연구·교육·상담·기획처럼 배운 것이 곧 일이 되는 자리가 맞습니다. 결정이 늦어지는 것이 유일한 약점입니다.',love:'마음이 안으로 깊어집니다. 혼자 생각이 길어지니 결론 전에 한 번은 물어보세요.',health:'몸이 예민해지고 잠이 많아집니다. 움직임을 일부러 넣지 않으면 기운이 가라앉습니다.'}
};
/* v90 · 해마다의 결 — 같은 십신이라도 그 해 아래 글자가 내 자리와 맺는 관계(충·합·동일·무난)에 따라
   키워드를 달리 고른다. 그래서 10년마다 같은 열이 기계적으로 되풀이되지 않는다.
   ‘무난’은 관계가 늘 같게 나오는 자리라 한 번 더, 그 해 아래 글자의 기운(목·화 / 토 / 금·수)에 따라
   세 가지 결로 갈라 둔다. */
var YEAR_KEY={
 '비견':{'무난':['자립','내 페이스','독립'],'합':'내 편 얻기','충':'홀로 서기','동일':'내 길 다시'},
 '겁재':{'무난':['확장','판 다지기','판 키우기'],'합':'소개로 확장','충':'몫 정리','동일':'판 재정비'},
 '식신':{'무난':['즐김','재주','취미'],'합':'재주 나눔','충':'새 밥그릇','동일':'취미 재개'},
 '상관':{'무난':['표현','말솜씨','재능'],'합':'재능 발휘','충':'새 판 짜기','동일':'표현 재점검'},
 '편재':{'무난':['큰 돈','큰 거래','투자'],'합':'돈길 열림','충':'큰돈 변동','동일':'큰돈 재검토'},
 '정재':{'무난':['축적','살림','저축'],'합':'저축 결실','충':'살림 재정비','동일':'저축 재확인'},
 '편관':{'무난':['책임','위기 관리','고비 넘기'],'합':'책임 완수','충':'책임 변동','동일':'책임 재점검'},
 '정관':{'무난':['자리','직함','자격'],'합':'자리 결실','충':'자리 이동','동일':'절차 재확인'},
 '편인':{'무난':['몰입','연구','탐구'],'합':'공부 결실','충':'생각 전환','동일':'공부 재개'},
 '정인':{'무난':['배움','충전','쉼'],'합':'귀인 배움','충':'배움 전환','동일':'배움 재개'}
};
function yearKey(gg,tag,el){
  var m=YEAR_KEY[gg]||YEAR_KEY['비견'];
  if(tag==='무난'){
    var k=(el===0||el===1)?0:((el===2)?1:2);
    return m['무난'][k]||m['무난'][0];
  }
  return m[tag]||m['무난'][0]||((S.SEUN_KEY||{})[gg]||'');
}
/* 해마다의 결 아래 설명 — 그 10년 안에 실제로 계산된 해만 꺼내 쓴다.
   대운 자리(i)에 따라 문장 틀을 다섯 가지로 돌리고, 해의 관계(부딪힘·어울림·겹침)가 없는 10년은 없는 대로 쓴다.
   표 아래 한 문단에 들어가도록 두세 줄 분량으로 짧게 쓴다. */
function yJoin(a){ return a.map(function(x){return x.y+'년';}).join('·'); }
function daeunYearNote(i,d,D10,g,rl,stat){
  var cy=new Date().getFullYear(), R=B.R;
  var ch=stat['충']||[], ha=stat['합']||[], dg=stat['동일']||[];
  var pts=((D10&&D10.phase)||{}).t||'흐르는 10년';
  function split(a){ var p=[],f=[]; a.forEach(function(x){ (x.y<cy?p:f).push(x); }); return {p:p,f:f}; }
  function yrs(a){ return a.map(function(x){return x.y+'년';}).join('·'); }
  var CH=split(ch), HA=split(ha), DG=split(dg);
  var ongoing=(R.daeun[R.curDaeun]===d);
  var head;
  if(ongoing) head='<b>'+d.from+'~'+d.to+'세</b>는 <b>'+pts+'</b>이고, 지금은 그 뒤쪽을 지나는 중입니다.';
  else if(d.to < R.age) head='<b>'+d.from+'~'+d.to+'세</b>는 <b>'+pts+'</b>이었습니다.';
  else head='<b>'+d.from+'~'+d.to+'세</b>는 <b>'+pts+'</b>입니다.';
  var parts=[];
  /* 과거 해는 돌아보는 말로 */
  if(CH.p.length||HA.p.length||DG.p.length){
    var pb=[];
    if(CH.p.length) pb.push('<b>'+yrs(CH.p)+'</b>은 판이 바뀌는 해');
    if(HA.p.length) pb.push('<b>'+yrs(HA.p)+'</b>은 사람을 통해 풀리는 해');
    if(DG.p.length) pb.push('<b>'+yrs(DG.p)+'</b>은 예전에 심은 일이 다시 올라오는 해');
    parts.push('돌아보면 '+pb.join(', ')+'였습니다.');
  }
  /* 지금·앞으로 남은 해에만 행동을 안내한다 */
  if(CH.f.length||HA.f.length||DG.f.length){
    var fb=[];
    if(CH.f.length) fb.push('<b>'+yrs(CH.f)+'</b>은 판이 크게 바뀌는 해이니 이사·이직·계약처럼 큰일을 한꺼번에 몰지 말고 나눠서 진행하세요');
    if(HA.f.length) fb.push('<b>'+yrs(HA.f)+'</b>은 사람을 거치면 일이 풀리는 해이니 부탁할 사람을 미리 정해두세요');
    if(DG.f.length) fb.push('<b>'+yrs(DG.f)+'</b>은 예전에 심은 일이 다시 올라오는 해이니 미뤄둔 것을 다시 챙겨보세요');
    parts.push('앞으로 '+fb.join('. ')+'.');
  } else {
    var rest=[]; for(var a=d.from;a<=d.to;a++){ var yy=R.y+a; if(yy>=cy) rest.push(yy+'년'); }
    if(rest.length) parts.push('앞으로 남은 '+rest.join('·')+'은 크게 부딪히거나 겹치는 해가 없어, 하던 일을 다듬고 마무리하기 좋습니다.');
  }
  if(!parts.length) return head+' 해마다 크게 부딪히거나 겹치는 해 없이 잔잔한 흐름으로 이어집니다.';
  return head+' '+parts.join(' ');
}

/* 한 해의 네 영역 — 16장 연도별 장에서만 쓴다.
   한 줄 요약(SEUN_DEEP)과 같은 문장이 되지 않게, 영역마다 다른 각도로 새로 썼다. */
var SEUN_FIELD={
 '비견':{money:'내 이름으로 버는 해입니다. 공동 통장보다 각자 통장이 분명할 때 돈이 남습니다.',work:'새 일을 시작하되, 지금 하는 일 하나를 정리한 뒤에 벌이세요.',love:'모임에서 사람이 늘어납니다. 친구와 겹치는 인연은 순서를 정하세요.',health:'에너지가 넘쳐 무리하기 쉽습니다. 잠을 깎아서 일을 늘리지 마세요.'},
 '겁재':{money:'사람을 거쳐 돈이 오갑니다. 정산 주기를 달력에 먼저 적어두세요.',work:'함께하는 일이 커집니다. 역할을 문장으로 남기면 3년 뒤 다툼이 없습니다.',love:'소개가 잦은 해입니다. 비교하는 말이 관계를 가장 빨리 식힙니다.',health:'모임이 늘면 간과 잠이 먼저 지칩니다. 빈 날을 주 1회 지키세요.'},
 '식신':{money:'잘하는 것을 값으로 바꿔보는 해입니다. 작은 유료 시도가 다음 해의 수입이 됩니다.',work:'만든 것을 밖에 내놓기 좋습니다. 완성도를 기다리다 때를 놓치지 마세요.',love:'편안함이 매력이 되는 해입니다. 설렘은 말로 한 번은 표현하세요.',health:'식사와 수면이 좋아집니다. 이때 만든 리듬을 다음 해로 넘기세요.'},
 '상관':{money:'재능이 값이 되지만 말로 인한 지출도 늘어납니다. 구설에 돈이 붙지 않게 하세요.',work:'발표와 기획이 빛납니다. 윗사람에게는 과정보다 결론을 먼저 말하세요.',love:'말과 매력이 살아납니다. 시험하는 질문은 관계를 식힙니다.',health:'목을 많이 쓰는 해입니다. 잠이 얕아지면 목부터 상합니다.'},
 '편재':{money:'큰 거래가 보이는 해입니다. 기회를 잡되 한도와 세금을 먼저 계산하세요.',work:'새 시장·새 거래처가 열립니다. 검증 전에는 계약하지 마세요.',love:'만남이 구체적으로 잡힙니다. 계획이 많은 사람과 잘 맞습니다.',health:'바쁠수록 한 끼를 거르게 되는 해입니다. 저녁 약속을 주 2회로 줄이세요.'},
 '정재':{money:'모인 돈이 남는 해입니다. 수입일 자동이체 하나만 걸어도 결과가 달라집니다.',work:'한 우물을 깊게 파는 쪽이 이깁니다. 새 일은 하나만 더하세요.',love:'조건을 솔직하게 말해도 좋은 해입니다. 숫자로 확인하는 대화가 관계를 지킵니다.',health:'정해진 시간에 먹고 자는 것이 이 해의 약입니다. 그 루틴 하나가 다음 10년을 지탱합니다.'},
 '편관':{money:'돈이 압박으로 느껴집니다. 보증과 대출은 이 해에 새로 만들지 마세요.',work:'책임이 커지고 위기 대응이 필요합니다. 혼자 안고 있으면 몸이 먼저 상합니다.',love:'가까운 사이에서 말이 거칠어지기 쉬운 해입니다. 몰아붙이는 말은 하루 뒤로 미루세요.',health:'가장 조심할 해입니다. 혈압·수면·어깨를 먼저 보고 일정을 20% 비우세요.'},
 '정관':{money:'자리가 돈을 만듭니다. 직함과 자격이 곧 수입이 되는 해입니다.',work:'시험·승진·계약에 좋습니다. 서류와 절차를 미리 끝내두세요.',love:'관계의 이름이 정해집니다. 결혼과 약속 이야기가 구체화됩니다.',health:'일정이 규칙적일수록 몸이 편한 해입니다. 대신 긴장이 목과 어깨에 쌓이니 주말은 비우세요.'},
 '편인':{money:'큰 지출보다 준비의 해입니다. 공부와 자격에 쓴 돈이 남습니다.',work:'혼자 깊어지는 해입니다. 새 일보다 정리와 연구가 남습니다.',love:'마음이 깊어지는데 말은 줄어드는 해입니다. 연락만은 끊지 마세요.',health:'잠이 많아지고 기운이 가라앉습니다. 햇빛과 걷기가 약입니다.'},
 '정인':{money:'도움과 지원이 따릅니다. 사람의 제안은 조건까지 확인하고 받아들이세요.',work:'배움과 보호의 해입니다. 자격·연수·멘토링을 시작하기 좋습니다.',love:'받는 쪽만 하다 보면 서운함이 쌓이는 해입니다. 고마운 것을 말로 남기세요.',health:'회복에 좋은 해입니다. 충분히 자고 잘 먹으면 다음 해의 체력이 달라집니다.'}
};

/* ---------------- 9장 대운 ---------------- */
function daeunIntro(){
  var R=B.R,c=B.c;
  chapter('daeun','14','평생의 10년 지도','10년마다 바뀌는 판과 큰 전환점');
  push(page('14 / DAEWOON',secLabel('14','DAEWOON · 평생 대운')+'<h1>10년마다 바뀌는<br><span class="accent">판의 방향</span></h1>'+
    '<p class="lead">인생에는 계절이 있습니다. 같은 사람도 어떤 10년에는 잘 자라고, 어떤 10년에는 뿌리를 내립니다. 이 장은 그 계절의 순서를 펼친 것입니다.</p>'+
    '<p>이 사주는 '+R.daeunSu+'세에 첫 10년 흐름을 시작으로 아홉 구간을 지납니다. 지금은 <b>'+R.daeun[R.curDaeun].from+'~'+R.daeun[R.curDaeun].to+'세</b> 구간, 그중 '+(R.age-R.daeun[R.curDaeun].from+1)+'년 차입니다. 지나온 구간은 다음 장에 한 페이지로 요약하고, 지금과 앞으로의 구간은 <b>한 구간씩 두 쪽</b>으로 펼칩니다 — 앞 쪽에서 이 10년이 어떤 시기인지 읽고, 뒤 쪽의 <b>10년 지도</b> 그래프에서 해마다의 흐름과 전략을 한눈에 봅니다.</p>'+
    '<table><colgroup><col style="width:14%"><col style="width:26%"><col style="width:22%"><col></colgroup>'+
    '<tr><th>나이</th><th>10년의 글자</th><th>이 10년의 기운</th><th>이 10년에 남는 것</th></tr>'+
    (function(){var h='';R.daeun.forEach(function(d){
      var g=S.tenGod(R.dStem,d.idx%10);
      var keep=((S.DAEUN10||{})[g]||{}).keep||'내 이름으로 만든 것';
      h+='<tr><td class="k">'+d.from+'~'+d.to+'</td><td><span class="tw">'+gzP(d.idx%10,d.idx%12)+'</span></td><td><span class="tw">'+g+'</span></td><td>'+keep+'</td></tr>';});return h;})()+'</table>'+
    '<p>대운이 바뀌는 실제 변화는 <b>그 전후 2년</b>에 걸쳐 옵니다. 그래서 표의 나이는 “몇 살에 딱 바뀐다”기보다 “그 무렵부터 판이 달라진다”로 읽으세요.</p>'+
    callout('10년 흐름을 읽는 순서','<p>1. 지금 구간의 기운이 무엇을 뜻하는지 확인한다. 2. 그 기운이 내 사주에서 어떤 재료인지 본다. 3. 다음 구간의 재료를 미리 준비한다. 이 세 단계면 충분합니다.</p>'),{spread:true}));
}
/* v98 · 지나온 10년 흐름은 한 페이지로 요약(Option B) — 과거 구간에 현재형 명령문이 남지 않게 */
var PAST_LINE={
 '비견':'스스로 결정하는 일이 늘고, 혼자 감당하는 몫도 함께 늘었던 때입니다.',
 '겁재':'동료와 경쟁자가 함께 늘어, 혼자 하던 일이 여럿의 일로 넓어졌던 때입니다.',
 '식신':'좋아하는 일을 반복해서 손에 재주가 붙었던 때입니다.',
 '상관':'만든 것과 말한 것이 평가받고, 그 평가가 다음 자리를 만들었던 때입니다.',
 '편재':'새 사람과 새 기회가 한꺼번에 들어와, 판이 넓어진 만큼 나가는 돈도 컸던 때입니다.',
 '정재':'같은 자리에서 꾸준히 쌓은 것이 평가받고, 수입의 틀이 안정되었던 때입니다.',
 '편관':'하기 싫어도 해야 하는 일이 먼저 들어와, 버티는 힘이 자리로 남았던 때입니다.',
 '정관':'규칙과 절차가 힘이 되고, 직함·자격 같은 자리가 잡혔던 때입니다.',
 '편인':'사람보다 생각이 앞서고, 한 가지를 파고드는 힘이 커졌던 때입니다.',
 '정인':'배울 것과 도와주는 사람이 들어와, 몸과 마음이 회복되었던 때입니다.'
};
function pastDaeunSummary(){
  var R=B.R, items=[];
  for(var i=0;i<R.daeun.length;i++){ var dd=R.daeun[i]; if(dd.to < R.age) items.push(dd); }
  if(!items.length) return;
  var NUM=['','한','두','세','네','다섯','여섯','일곱','여덟'];
  var h='<p class="lead">이미 지나온 10년 흐름은 지금의 바탕입니다. 앞으로의 흐름을 읽기 전에, '+(NUM[items.length]||items.length)+' 구간을 한 장에 짧게 정리했습니다.</p>';
  items.forEach(function(d){
    var g=S.tenGod(R.dStem,d.idx%10), D10=(S.DAEUN10||{})[g]||{};
    var y0=R.y+d.from, y1=R.y+d.to;
    h+='<h3>'+d.from+'~'+d.to+'세 · '+gzP(d.idx%10,d.idx%12)+' · '+g+'</h3>'+
       '<p>'+y0+'~'+y1+'년에 지나간 10년입니다. 돌아보면 '+(PAST_LINE[g]||'')+' 이 10년이 남긴 것은 <b>'+(D10.keep||'')+'</b>입니다.</p>';
  });
  h+='<p>지나온 구간에서 남은 것들은 지금과 앞으로의 10년 위에 그대로 쌓입니다. 앞으로의 흐름은 다음 장부터 한 구간씩 자세히 펼칩니다.</p>';
  push(page('14 / DAEWOON',secLabel('14','DAEWOON · 지나온 흐름')+'<h1>지나온 10년<br><span class="accent">흐름 요약</span></h1>'+h,{spread:true}));
}
function daeunRelTxt(R,d,g,rl){
  var dd=S.deep(R), NM={'년주':'태어난 해','월주':'태어난 달','일주':'나의 자리','시주':'태어난 시간'};
  var hard=[],good=[];
  dd.live.forEach(function(p){
    var t=S.relType(p.branch,d.idx%12), nm=NM[p.pos]||'다른 자리';
    if(t==='충'||t==='형'||t==='파'||t==='해'||t==='원진') hard.push(nm);
    else if(t==='육합'||t==='삼합'||t==='방합') good.push(nm);
  });
  var gd=B.godC(g);
  var s='이 10년은 위로 '+stemS(d.idx%10)+', 아래로 '+brS(d.idx%12)+'이 함께 흐르는 시기입니다. ';
  s+='아래 글자 '+brS(d.idx%12)+S.josaP(S.BR_KO[d.idx%12],'은는')+' 내 자리 '+brS(R.dBranch)+S.josaP(S.BR_KO[R.dBranch],'와과')+' '+rl.t+'. ';
  if(hard.length) s+='그 가운데 <b>'+hard.join('·')+'</b>'+S.josaP(hard[hard.length-1],'와과')+' 부딪히므로, '+d.from+'~'+d.to+'세에는 그 자리의 일에서 몸이 먼저 지치는지 살펴보세요. ';
  else if(good.length) s+='그 가운데 <b>'+good.join('·')+'</b>'+S.josaP(good[good.length-1],'와과')+' 잘 맞으므로, '+d.from+'~'+d.to+'세에는 사람을 통해 일이 풀리기 쉽습니다. ';
  else s+='내 사주 안에서 크게 부딪히는 자리가 없어, 흐름이 한결 편합니다. ';
  s+='이 10년의 중심에는 <b>'+gd.role+'</b>'+S.josaP(gd.role,'이가')+' 있습니다. 그 힘이 지나치면 '+gd.shadow+'이 되기 쉬우니, “'+gd.todo+'”를 의식해 두세요.';
  return s;
}
function daeunMaterialTxt(R,d,i,el,brEl){
  var dd=S.deep(R);
  var pre=['이 10년의 바탕에는 '+elK(el)+S.josaP(S.EL_KO[el],'과와')+' '+elK(brEl)+S.josaP(S.EL_KO[brEl],'이가')+' 함께 흐릅니다. ',
           '이 10년의 재료는 두 겹입니다 — 위로 '+elK(el)+', 아래로 '+elK(brEl)+'. ',
           elK(el)+S.josaP(S.EL_KO[el],'이가')+' 앞에 서고 '+elK(brEl)+S.josaP(S.EL_KO[brEl],'이가')+' 뒤를 받칩니다. '][i%3];
  var tail;
  if(el===dd.yong||brEl===dd.yong){
    tail=['이 10년에는 내게 필요한 기운이 직접 들어옵니다 — 막혀 있던 일이 풀리고, 밀어 둔 제안을 꺼내기 좋은 때입니다.',
          '이 10년에는 내게 약이 되는 기운이 들어옵니다 — 몸과 일이 함께 풀리는 흐름이라, 미뤄 둔 결정을 하나쯤은 앞당겨도 좋습니다.',
          '이 10년에는 내게 필요한 기운이 걸려 있습니다 — 큰일보다 하던 일을 하나씩 매듭짓는 쪽이 결과로 남습니다.'][i%3];
  } else if(el===dd.gisin||brEl===dd.gisin){
    tail=['이 10년에는 조심할 기운이 들어옵니다 — 새로 벌이기보다 지키는 쪽이 남고, 계약과 큰 지출은 한 번 더 확인하세요.',
          '이 10년에는 조심할 기운이 걸려 있습니다 — 애써도 결과가 늦게 오니, 손실 한도를 먼저 정해 두는 편이 안전합니다.',
          '이 10년에는 조심할 기운이 들어옵니다 — 확장보다 현상 유지가 이롭고, 몸의 신호를 먼저 살피는 쪽이 좋습니다.'][i%3];
  } else {
    tail=['이 10년에는 필요한 기운도 조심할 기운도 직접 들어오지 않아, 심은 만큼 꾸준히 거두는 흐름입니다.',
          '이 10년에는 특별히 밀거나 누를 기운이 없어, 하던 일을 다듬는 쪽이 가장 안정적입니다.',
          '이 10년에는 중간 기운이 흘러, 큰 변화보다 매일의 꾸준함이 결과를 만듭니다.'][i%3];
  }
  return pre+tail;
}
function daeunExtraTxt(R,d,i,g){
  var cy=new Date().getFullYear();
  if(i%3===0 && i>0){
    var pv=R.daeun[i-1]; if(!pv) return '';
    var pg=S.tenGod(R.dStem,pv.idx%10);
    var pr=B.godC(pg), cr=B.godC(g);
    return '<h3>직전 10년과 다른 점</h3><p>앞의 10년('+pv.from+'~'+pv.to+'세, '+gzP(pv.idx%10,pv.idx%12)+')은 '+pr.role+S.josaP(pr.role,'을를')+' 중심으로 움직였고, 이번 10년은 '+cr.role+S.josaP(cr.role,'이가')+' 중심입니다. 달라지는 것은 하는 일의 종류가 아니라 선택의 기준입니다. 지금까지는 “'+pr.todo+'”가 기준이었다면, 이제는 “'+cr.todo+'”가 기준입니다.</p>';
  }
  if(i%3===1){
    var endY=R.y+d.to, eyx=S.mod(endY-4,60);
    if(endY<cy) return '<h3>이 10년이 끝나는 해</h3><p>이 10년은 '+endY+'년('+gzP(eyx%10,eyx%12)+')에 끝났습니다. 그 전에 “'+B.godC(g).todo+'”를 몸에 익혀두었다면, 그 뒤에 벌인 일이 다음 10년의 첫 3년을 단단하게 받쳐 주었을 것입니다.</p>';
    return '<h3>이 10년이 끝나는 해</h3><p>이 10년은 '+endY+'년('+gzP(eyx%10,eyx%12)+')에 마무리됩니다. 그 전에 “'+B.godC(g).todo+'”를 몸에 익혀두면, '+endY+'년에 새로 시작하는 일이 다음 10년의 첫 3년을 잡아먹지 않습니다.</p>';
  }
  var hard=[], NM={'년주':'태어난 해','월주':'태어난 달','일주':'나의 자리','시주':'태어난 시간'};
  S.deep(R).live.forEach(function(p){ var t=S.relType(p.branch,d.idx%12); if(t==='충'||t==='형'||t==='파'||t==='해'||t==='원진') hard.push(NM[p.pos]||p.pos); });
  return '<h3>이 10년의 신호</h3><p>'+(hard.length?gzP(d.idx%10,d.idx%12)+' 10년에는 '+hard.join('·')+S.josaP(hard[hard.length-1],'와과')+' 부딪힙니다. 그 자리의 일에서 몸이 먼저 지치면, 일이 아니라 자리를 바꿀 때라는 신호입니다.':gzP(d.idx%10,d.idx%12)+' 10년은 어느 자리와도 크게 부딪히지 않습니다. 그래서 몸이 보내는 신호가 가장 먼저 오는 경고이니, 잠이 흐트러지는 순간을 그 신호로 받아들이세요.')+'</p>';
}
function daeunOneLine(d,i,g,D10){
  var todo=B.godC(g).todo, keep=D10.keep||'';
  return [
    '<p>이 10년의 답은 <b>“'+todo+'”</b>입니다. 손에 남는 것은 '+keep+'.</p>',
    '<p>'+d.from+'~'+d.to+'세를 한 문장으로 줄이면 <b>“'+todo+'”</b>입니다. 그 대신 손에 쥐는 것은 '+keep+'.</p>',
    '<p>이 10년을 요약하면 <b>“'+todo+'”</b>입니다. 그렇게 남는 것은 '+keep+'.</p>'
  ][i%3];
}
/* v102 · 이 10년의 바탕 오행에 맞춘 실질 처방 — ‘이 10년의 전략 3가지’ 아래 한 줄 */
var EL_STRAT=[
 '새로 배우고 시작하는 일에 시간을 먼저 떼어두세요. 이 10년은 자라게 하는 쪽이 남습니다.',
 '드러내고 표현하는 자리에 일정을 먼저 배분하세요. 사람 앞에 나서는 일이 결과를 만듭니다.',
 '중심을 잡고 자리를 다지는 데 쓰세요. 새로 벌이기보다 지키는 쪽이 오래 남습니다.',
 '미뤄둔 정리와 결단을 이번에 끝내세요. 끊고 맺는 일이 자연스러운 10년입니다.',
 '쉬고 흘려보내는 시간을 일정에 먼저 넣으세요. 생각이 깊어지는 만큼 몸을 식혀야 합니다.'
];
/* v102 · 10년 미니 막대·스파크라인 SVG — 막대 높이 = 그 해 기운, 색 = 어울림/부딪힘/겹침, 점 = 핵심 변곡점 */
function daeunGraph(yrs,picked){
  var R=B.R, W=340,H=116,base=90,maxH=64,x0=7,step=33.2,bw=21;
  var COL={'합':'#1F3A5F','충':'#B53A2A','동일':'#B87D14','무난':'#D5CEC2'};
  var pk={}; picked.forEach(function(x){ pk[x.y]=1; });
  var s='<svg class="dgraph" width="'+W+'" height="'+H+'" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="이 10년의 기운 변화">';
  s+='<line x1="2" y1="'+base+'" x2="'+(W-2)+'" y2="'+base+'" stroke="#E6DDD0" stroke-width="1"/>';
  var pts=[];
  yrs.forEach(function(x,k){
    var bx=x0+k*step, h=Math.max(6,x.v*maxH/100), y=base-h;
    s+='<rect x="'+bx.toFixed(1)+'" y="'+y.toFixed(1)+'" width="'+bw+'" height="'+h.toFixed(1)+'" rx="3.5" fill="'+COL[x.tag]+'"/>';
    s+='<text x="'+(bx+bw/2).toFixed(1)+'" y="'+(base+13)+'" text-anchor="middle" font-size="8.8" fill="#5E5852">'+x.y+'</text>';
    s+='<text x="'+(bx+bw/2).toFixed(1)+'" y="'+(base+23)+'" text-anchor="middle" font-size="7.6" fill="#8F867A">'+(x.y-R.y)+'세'+(x.cy?'':' · 예정')+'</text>';
    pts.push((bx+bw/2).toFixed(1)+','+y.toFixed(1));
  });
  s+='<polyline points="'+pts.join(' ')+'" fill="none" stroke="#1F3A5F" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" opacity=".5"/>';
  yrs.forEach(function(x,k){
    if(!pk[x.y]) return;
    var cx=x0+k*step+bw/2, h=Math.max(6,x.v*maxH/100), cy=base-h-6;
    s+='<circle cx="'+cx.toFixed(1)+'" cy="'+cy.toFixed(1)+'" r="3.4" fill="#1F3A5F"/>';
    s+='<circle cx="'+cx.toFixed(1)+'" cy="'+cy.toFixed(1)+'" r="6.4" fill="none" stroke="#1F3A5F" stroke-width="1" opacity=".45"/>';
  });
  s+='</svg>';
  return s;
}
function daeunMapPage(i,d,g,grp,el,brEl,D10,rl){
  var R=B.R, cy=new Date().getFullYear(), dd=S.deep(R);
  var yrs=[];
  for(var y=R.y+d.from;y<=R.y+d.to;y++){
    var idx=S.mod(y-4,60), gg=S.tenGod(R.dStem,idx%10), bb=idx%12, bel=S.BR_EL[bb];
    var diff=S.mod(bb-R.dBranch,12);
    var tag=(diff===6?'충':(diff===0?'동일':((diff===4||diff===8)?'합':'무난')));
    var kw=yearKey(gg,tag,bel);
    var v=50;
    if(tag==='합') v+=22; if(tag==='충') v-=18; if(tag==='동일') v+=6;
    if(bel===dd.yong) v+=16; if(bel===dd.gisin) v-=14;
    v=Math.max(10,Math.min(96,v));
    yrs.push({y:y,gz:gzP(idx%10,bb),gg:gg,tag:tag,kw:kw,bel:bel,v:v,cy:y<cy});
  }
  /* 핵심 변곡점 2~3년 — 부딪힘·어울림·필요한 기운·겹침 순으로 고른다 */
  var scored=yrs.map(function(x){
    var sc=0;
    if(x.tag==='충') sc+=5; if(x.tag==='합') sc+=4; if(x.tag==='동일') sc+=2;
    if(x.bel===dd.yong) sc+=3; if(x.bel===dd.gisin) sc+=1;
    sc+=(x.v-50)/60;
    return {x:x,s:sc};
  });
  scored.sort(function(a,b){ return b.s-a.s || a.x.y-b.x.y; });
  var picked=scored.filter(function(o){ return o.s>=1.6; }).slice(0,3).map(function(o){ return o.x; });
  if(picked.length<2){
    scored.forEach(function(o){ if(picked.length<2 && picked.indexOf(o.x)<0) picked.push(o.x); });
  }
  picked.sort(function(a,b){ return a.y-b.y; });
  function kptLine(x){
    var out=[];
    if(x.tag==='충') out.push(x.cy?'판이 바뀐 해입니다. 그때의 변화가 지금의 바탕이 됐습니다.':'판이 크게 바뀌기 쉬운 해입니다. 이사·이직·계약은 한 번에 몰지 마세요.');
    else if(x.tag==='합') out.push(x.cy?'사람을 통해 일이 풀린 해입니다.':'사람을 거치면 일이 풀리는 해입니다. 부탁할 사람을 미리 정해두세요.');
    else if(x.tag==='동일') out.push(x.cy?'예전에 심은 일이 다시 올라온 해입니다.':'예전에 심은 일이 다시 올라오는 해입니다. 미뤄둔 것을 챙겨보세요.');
    if(x.bel===dd.yong) out.push('내게 필요한 '+elK(x.bel)+' 기운이 드는 해라, 막힌 일이 풀리기 좋습니다.');
    else if(x.bel===dd.gisin && x.tag==='무난') out.push('조심할 '+elK(x.bel)+' 기운이 드는 해라, 큰 지출과 무리한 확장은 피하세요.');
    if(!out.length) out.push(x.cy?'잔잔하게 지나간 해입니다.':'잔잔한 해입니다. 하던 일을 다듬기 좋습니다.');
    return out.join(' ');
  }
  var kpt=picked.map(function(x){
    return '<div class="kpt-c"><div class="kpt-h"><span class="kpt-y">'+x.y+'</span><span class="kpt-age">'+(x.y-R.y)+'세'+(x.cy?' · 지남':'')+'</span></div>'+
      '<div class="kpt-g">'+x.gz+' · '+x.gg+'</div>'+
      '<div class="kpt-tags"><span class="kpt-tag t-'+x.tag+'">'+(S.relChip?S.relChip(x.tag):x.tag)+'</span><span class="kpt-kw">'+x.kw+'</span></div>'+
      '<p>'+kptLine(x)+'</p></div>';
  }).join('');
  var F=D10.field||DAEUN_FIELD[grp];
  var five=[['돈',F.money],['일',F.work],['사랑',F.love],['문서·부동산',F.docu],['건강',F.health]].map(function(k){
    return '<div class="df-c"><b>'+k[0]+'</b><p>'+k[1]+'</p></div>';
  }).join('');
  var todo=(D10.todo&&D10.todo.length?D10.todo:['오늘 할 일 하나를 정해 끝내기','도와줄 사람에게 먼저 말 걸기','큰 결정은 하루 뒤에 하기']);
  var strat=todo.slice(0,3).map(function(t,k){ return '<li><span class="pl-no">0'+(k+1)+'</span><span class="pl-t">'+t+'</span></li>'; }).join('');
  var body=secLabel('14','DAEWOON · 10년 지도')+
    '<h1><span class="accent">'+d.from+'~'+d.to+'세</span> 10년의 지도</h1>'+
    '<div class="dmap-tags"><span class="tag">'+g+'</span><span class="tag navy">'+elK(el)+' 기운</span><span class="tag navy">'+elK(brEl)+' 기운</span><span class="tag soft">'+rl.chip+'</span>'+(i===R.curDaeun?'<span class="tag">지금</span>':'')+'</div>'+
    '<h3>10년의 기운 변화</h3>'+
    '<div class="dgraph-lg"><span><i style="background:#D5CEC2"></i>잔잔</span><span><i style="background:#1F3A5F"></i>어울림</span><span><i style="background:#B53A2A"></i>부딪힘</span><span><i style="background:#B87D14"></i>겹침</span><span class="dgl-dot"></span>핵심 변곡점</div>'+
    '<div class="dgraph-w">'+daeunGraph(yrs,picked)+'</div>'+
    '<h3>핵심 변곡점</h3><div class="kpt">'+kpt+'</div>'+
    '<h3>이 10년의 다섯 영역</h3><div class="dfive">'+five+'</div>'+
    '<h3>이 10년의 전략 3가지</h3><ol class="plan">'+strat+'</ol>'+
    '<p class="plan-el"><b>이 10년의 바탕 · '+elK(el)+'</b> — '+EL_STRAT[el]+'</p>'+
    callout('이 10년을 남기는 법','<p>'+D10.closing+'</p>');
  return page('14 / DAEWOON',body,{spread:true});
}
function daeunCycle(i){
  var R=B.R,c=B.c,d=R.daeun[i],g=S.tenGod(R.dStem,d.idx%10),grp=S.GOD_GROUP[g];
  var el=S.STEM_EL[d.idx%10], brEl=S.BR_EL[d.idx%12];
  var D10=(S.DAEUN10||{})[g]||{field:DAEUN_FIELD[grp],keep:'',todo:[]};
  var rel=S.branchRel(R.dBranch,d.idx%12);
  var rl=(S.rel10?S.rel10(rel.k):{chip:rel.k,t:rel.t});
  var label='14 / DAEWOON';
  /* A — 이 10년은 어떤 시기인가 */
  push(page(label,secLabel('14','DAEWOON · '+(i+1)+' / 9')+
    '<h1><span class="accent">'+d.from+'~'+d.to+'세</span><br>'+gzP(d.idx%10,d.idx%12)+' · '+g+'</h1>'+
    '<p class="lead">'+(S.GOD_DAEUN[g]||'')+'</p>'+
    '<div style="margin:2mm 0 4mm"><span class="tag">'+g+'</span><span class="tag navy">'+elK(el)+' 기운</span><span class="tag navy">'+elK(brEl)+' 기운</span><span class="tag soft">'+rl.chip+'</span>'+(i===R.curDaeun?'<span class="tag">지금</span>':'')+'</div>'+
    '<h3>이 10년은 어떤 시기인가</h3><p>'+D10.body+'</p>'+
    '<p><b>'+stemS(d.idx%10)+'</b>은 '+((S.STEM10||[])[d.idx%10]||S.EL_DEEP[el].over)+'</p>'+
    '<p>아래 글자 <b>'+brS(d.idx%12)+'</b>은 '+((S.BR10||[])[d.idx%12]||S.BR_INNER[d.idx%12])+'</p>'+
    '<h3>내 사주와의 관계</h3><p>'+daeunRelTxt(R,d,g,rl)+'</p>'+
    '<p>'+daeunMaterialTxt(R,d,i,el,brEl)+' '+D10.hint+'</p>'+
    daeunExtraTxt(R,d,i,g)+
    callout('이 10년의 한 줄',daeunOneLine(d,i,g,D10)),{spread:true}));
  /* B — v102 · 10년 지도 한 장 (미니 그래프 + 변곡점 + 다섯 영역 + 전략 3가지) */
  push(daeunMapPage(i,d,g,grp,el,brEl,D10,rl));
}
function riskYears(R,d){
  var cy=new Date().getFullYear(), past=[],fut=[];
  for(var y=R.y+d.from;y<=R.y+d.to;y++){
    var idx=S.mod(y-4,60);
    if(S.mod(idx%12-R.dBranch,12)===6){ (y<cy?past:fut).push(y+'년'); }
  }
  var out=[];
  if(past.length) out.push('돌아보면 '+past.join(', ')+'은 내 자리와 부딪히는 해라 이사·이직·계약처럼 큰일이 겹치기 쉬운 때였습니다.');
  if(fut.length) out.push(fut.join(', ')+' — 내 자리와 부딪히는 해라 이사·이직·계약처럼 큰일이 겹치기 쉬우니, 한꺼번에 몰지 마세요.');
  if(!out.length) out.push('이 10년에는 내 자리와 크게 부딪히는 해가 없어, 판이 급하게 바뀌지 않고 쌓는 흐름으로 쓰기 좋습니다.');
  else if(past.length && !fut.length){
    var rest=[]; for(var a=d.from;a<=d.to;a++){ var yy=R.y+a; if(yy>=cy) rest.push(yy+'년'); }
    if(rest.length) out.push('앞으로 남은 '+rest.join('·')+'에는 내 자리와 크게 부딪히는 해가 없어, 쌓는 흐름으로 쓰기 좋습니다.');
  }
  return out.join(' ');
}

/* ---------------- 10장 세운 (2027~2031) ---------------- */
/* v102 · 향후 5년 — 세로 5단계 점-선 타임라인 로드맵 */
var ROAD_BADGE={'충':{t:'부딪힘',c:'warn'},'합':{t:'어울림',c:'good'},'동일':{t:'겹침',c:'mid'},'무난':{t:'잔잔',c:'calm'}};
function seunIntro(){
  var R=B.R, start=2027;
  chapter('sewoon','15','향후 5년 한 해의 기운','2027~2031 · 다섯 해의 흐름');
  var items='', prev='';
  for(var k=0;k<5;k++){
    var y=start+k, idx=S.mod(y-4,60), s=idx%10, b=idx%12, g=S.tenGod(R.dStem,s);
    var diff=S.mod(b-R.dBranch,12);
    var tag=(diff===6?'충':(diff===0?'동일':((diff===4||diff===8)?'합':'무난')));
    var bd=ROAD_BADGE[tag];
    items+='<div class="road-i"><span class="road-dot '+bd.c+'"></span>'+(prev?'<span class="road-arrow">→</span>':'')+
      '<div class="road-yr">'+y+'</div>'+
      '<div class="road-bd"><div class="road-top"><b>'+gzP(s,b)+'</b><span class="tag">'+g+'</span><span class="tag soft">'+S.SEUN_KEY[g]+'</span><span class="road-b '+bd.c+'">'+bd.t+'</span>'+(k===0?'<span class="road-now">첫 해</span>':'')+'</div>'+
      '<p>'+S.SEUN_DEEP[g]+'</p></div></div>';
    prev=y;
  }
  var body=secLabel('15','SEWOON · 향후 5년')+'<h1>2027~2031<br><span class="accent">다섯 해의 로드맵</span></h1>'+
    '<p class="lead">한 해의 운은 날씨입니다. 비가 오는 해에 씨를 뿌리면 씻겨 내려가고, 볕이 드는 해에 뿌리면 그해에 싹이 납니다. 같은 노력도 어느 날씨에 두느냐로 결과가 갈립니다.</p>'+
    '<p>이 다섯 해는 지금 10년 흐름(<b>'+S.tenGod(R.dStem,R.daeun[R.curDaeun].idx%10)+'</b>)의 재료 위에서 읽어야 정확합니다. 해마다 한 장씩, 차례로 펼칩니다.</p>'+
    '<div class="road">'+items+'</div>'+
    '<h3>5년을 쓰는 순서</h3>'+
    '<div class="steps3">'+
      '<div class="stp"><b>1년차 · '+start+'</b><span class="stp-k">정리</span><p>미뤄둔 일과 관계를 정리하는 해. 새로 벌이기보다 자리를 비우면 다음 해가 빨라집니다.</p></div>'+
      '<div class="stp"><b>2~3년차 · '+(start+1)+'~'+(start+2)+'</b><span class="stp-k">실행</span><p>정리한 것을 밀고 나가는 해. 결정을 미루지 말고 하나씩 실행에 옮기세요.</p></div>'+
      '<div class="stp"><b>4~5년차 · '+(start+3)+'~'+(start+4)+'</b><span class="stp-k">수확</span><p>심은 것을 거두는 해. 얻은 결과를 기록으로 남기면 다음 10년이 달라집니다.</p></div>'+
    '</div>'+
    '<p class="note">이 사주는 실행에 강하고 정리에 약하니, 첫 해를 정리에 쓰는 것이 전체 속도를 올립니다.</p>';
  push(page('15 / SEWOON',body,{spread:true}));
}
/* 같은 오행이 두 해에 걸리면 같은 문장이 되풀이된다 — 두 번째부터는 다른 각도로 쓴다 */
var SEUN_EL2=[
 '목의 기운이 한 번 더 도는 해입니다. 지난번에 심어둔 것을 확인하는 쪽으로 쓰세요.',
 '화의 기운이 겹치는 해입니다. 드러낼 일은 하되, 탈진하지 않게 속도를 나누세요.',
 '토의 기운이 다시 오는 해입니다. 새로 벌이기보다 자리를 다지는 쪽이 남습니다.',
 '금의 기운이 겹치는 해입니다. 미뤄둔 정리와 결단을 이번에 끝내세요.',
 '수의 기운이 한 번 더 도는 해입니다. 쉬는 시간을 일정에 먼저 넣고 움직이세요.'
];
/* 한 해의 문서·부동산 — 십성마다 다르게 (대운 장과 같은 문장을 쓰지 않는다) */
var SEUN_DOCU={
 '비견':'내 이름으로 서명할 일이 생깁니다. 공동명의와 보증은 비율부터 적어두세요.',
 '겁재':'공동 투자 제안이 들어오는 해입니다. 빠져나오는 조건까지 종이에 남기세요.',
 '식신':'살림을 넓히는 해입니다. 인테리어·수리 견적을 세 곳에서 받아보세요.',
 '상관':'말로 정한 것이 문제가 되는 해입니다. 구두 약속은 특약 한 줄로 남기세요.',
 '편재':'큰 거래가 눈앞에 옵니다. 잔금 일정과 취득세를 먼저 계산해 두세요.',
 '정재':'작게 사서 오래 관리하는 거래가 이 해에 맞습니다.',
 '편관':'일정에 쫓겨 계약하게 되는 해입니다. 보증과 담보는 새로 만들지 마세요.',
 '정관':'관청·등기 절차가 순조롭습니다. 제출 서류를 미루지 마세요.',
 '편인':'권리관계를 다시 확인하는 해입니다. 매수보다 정리에 힘이 실립니다.',
 '정인':'문서로 남는 계약이 유리한 해입니다. 대출 조건을 세 곳에서 비교하세요.'
};
/* 한 해에 남길 것 — 십성마다 다르게. 한 줄 기록 안내는 16장 첫 장에서 한 번만 한다 */
var SEUN_KEEP={비견:'내가 결정한 일과 그 결과',겁재:'함께한 일의 몫과 정산 내역',식신:'만든 결과물과 반응 기록',상관:'발표한 내용과 돌아온 피드백',편재:'큰 지출의 근거와 한도',정재:'계약과 저축의 숫자',편관:'압박의 원인과 대응 순서',정관:'자격과 절차의 진행 상태',편인:'정리한 자료와 결론',정인:'배운 것과 도움받은 사람'};
function seunRelTxt(R,k,y,g,diff){
  if(diff===6) return ['부딪히는 해라 이사·이직·관계 변화가 겹치기 쉬우니, 큰 결정은 3개월 단위로 나눠 확인하세요.','정면으로 부딪히는 해입니다. 이미 잡힌 일정부터 확인하고, 새 약속은 하나만 잡으세요.','자리가 흔들리는 해라 옮길 것과 지킬 것을 먼저 나누면 오히려 기회가 됩니다.'][k%3];
  if(diff===0) return ['같은 기운이 다시 도는 해라, 미뤄둔 일이 다시 올라오고 예전 선택을 되풀이할 기회도 옵니다.','작년에 멈춘 일이 다시 문을 두드리는 해입니다. 이번에는 답을 바꿔보세요.','같은 글자가 오는 해라 습관이 그대로 드러납니다. 하나만 다르게 해보세요.'][k%3];
  if(diff===4||diff===8) return ['잘 맞는 해라, 사람을 거치면 일이 빨라집니다. 혼자 밀지 마세요.','어울리는 해입니다. 소개와 중개를 적극적으로 쓰세요.','사람을 거치는 쪽이 빠른 해라, 부탁할 사람을 미리 정해두세요.'][k%3];
  return ['잔잔하게 만나는 해라 판이 급하게 바뀌지 않으니, 정한 방향으로 쌓아가기 좋습니다.','부딪히지도 묶이지도 않는 해입니다. 큰 변화보다 매달의 루틴이 결과를 만듭니다.','잔잔한 해라 심은 만큼만 거둡니다. 새 일보다 하던 일의 완성도를 올리세요.'][k%3];
}
/* v102 · 연도별 상세 — 2쪽을 1쪽으로 압축: 상단 큰 연도·간지·칩·핵심 요약 + 2열 미니 카드(다섯 영역) + 하단 한 줄 */
function seunPages(){
  var R=B.R,c=B.c,seenEl={};
  for(var k=0;k<5;k++){
    var y=2027+k, idx=S.mod(y-4,60), s=idx%10, b=idx%12, g=S.tenGod(R.dStem,s), grp=S.GOD_GROUP[g];
    var diff=S.mod(b-R.dBranch,12);
    var tag=(diff===6?'충':(diff===0?'동일':((diff===4||diff===8)?'합':'무난')));
    var F=SEUN_FIELD[g]||SEUN_FIELD[grp]||SEUN_FIELD['비겁'];
    var season=(seenEl[S.BR_EL[b]]?SEUN_EL2[S.BR_EL[b]]:S.SEUN_EL[S.BR_EL[b]]);
    var tail=[y+'년은 지금 대운('+S.tenGod(R.dStem,R.daeun[R.curDaeun].idx%10)+') 안의 '+((y>R.y)?((y-R.y)+'세, 지금 10년 흐름의 '+(y-(R.y+R.daeun[R.curDaeun].from)+1)+'년째'):'지나는')+' 해입니다. 같은 해라도 대운의 재료가 다르면 체감이 달라집니다.',
            y+'년의 결정은 그해 안에서 끝내세요. 다음 해로 넘기면 조건이 달라집니다.',
            y+'년에는 '+brS(R.dBranch)+' 자리의 일(배우자·가까운 관계·몸의 리듬)이 먼저 반응합니다. 가족 일정을 미리 확인하세요.',
            y+'년은 '+S.GOD_KEY[g]+'이 한 해의 앞자리에 서는 해입니다. 그 결에 맞는 선택을 먼저 하나 정하세요.',
            y+'년에는 '+B.godC(g).todo+'를 한 번 해보세요. 그 하나가 해의 성격을 바꿉니다.'][k%5];
    var five=[['돈',F.money],['일',F.work],['사랑',F.love],['문서·부동산',SEUN_DOCU[g]],['건강',F.health]].map(function(x){
      return '<div class="sy-c"><b>'+x[0]+'</b><p>'+x[1]+'</p></div>';
    }).join('');
    push(page('15 / SEWOON',secLabel('15','SEWOON · '+y)+
      '<div class="sy-hero"><div class="sy-yr">'+y+'</div><div class="sy-tt"><h1>'+gzP(s,b)+'</h1>'+
        '<div class="sy-chips"><span class="tag">'+g+'</span><span class="tag navy">'+grp+'</span><span class="tag navy">'+(S.relChip?S.relChip(S.monthTag(S.branchRel(R.dBranch,b))):tag)+'</span><span class="tag soft">'+S.SEUN_KEY[g]+'</span></div></div></div>'+
      '<p class="lead">'+S.SEUN_DEEP[g]+'</p>'+
      '<p class="sy-p"><b>이 해의 기운</b> — '+y+'년의 아래 글자는 '+brS(b)+' · '+elK(S.BR_EL[b])+'의 계절입니다. '+season+' 한 해의 재료는 <b>'+g+'</b>, 곧 '+B.grpC(grp).name+'이라 '+y+'년에는 '+S.GOD_KEY[g]+'의 일이 눈에 띄게 많아집니다.</p>'+
      '<p class="sy-p"><b>내 사주와의 관계</b> — '+gzP(s,b)+'의 아래 글자가 타고난 내 자리 '+brS(R.dBranch)+'와 '+seunRelTxt(R,k,y,g,diff)+' '+tail+'</p>'+
      '<h3>이 해의 다섯 영역</h3><div class="sy-grid">'+five+'</div>'+
      callout(y+'년의 한 줄','<p>'+S.SEUN_KEY[g]+'의 해 — '+S.GOD_KEY[g]+'. '+y+'년에는 이 방향에 얹히는 선택이 힘을 받고, 반대로 '+B.godC(g).shadow+'이 나오는 선택은 오래 남지 않습니다.</p>'),{spread:true}));
    seenEl[S.BR_EL[b]]=1;
  }
}

/* ---------------- 11장 2027 월력 ---------------- */
var WEEK={
 '비겁':['준비 — 내 일의 우선순위 정하기','실행 — 미뤄둔 일 먼저 시작','조정 — 사람과의 몫 확인','정리 — 다음 달 계획'],
 '겁재':['정리 — 약속과 지출 점검','실행 — 함께할 사람 만나기','조정 — 역할과 몫 다시 말하기','마감 — 빌린 것 갚기'],
 '식신':['준비 — 재료와 아이디어 모으기','실행 — 만들고 쓰기','조정 — 반응 확인하고 고치기','정리 — 결과물 남기기'],
 '상관':['준비 — 할 말 정리하기','실행 — 발표·기록·표현','조정 — 말의 속도 늦추기','정리 — 구설 정리'],
 '편재':['준비 — 큰 지출의 한도','실행 — 기회에 답하기','조정 — 씀씀이 점검','정리 — 정산'],
 '정재':['준비 — 통장과 장부','실행 — 계약·저축','조정 — 고정 지출 줄이기','정리 — 결산'],
 '편관':['준비 — 책임의 범위 확인','실행 — 어려운 일 먼저','조정 — 압박 나누기','정리 — 회복 시간'],
 '정관':['준비 — 서류와 절차','실행 — 시험·보고·계약','조정 — 관계 정리','정리 — 다음 단계'],
 '편인':['준비 — 혼자 정리하는 시간','실행 — 공부·연구','조정 — 사람 만나기','정리 — 배운 것 기록'],
 '정인':['준비 — 쉬고 채우기','실행 — 배움에 집중','조정 — 도움 받기','정리 — 가르치기']
};
/* 달마다 다른 결 — 십성 10종 × 지지 계절 × 일지 관계 */
var MONTH_FIELD={
 '비견':{money:'내 이름으로 돈이 도는 달입니다. 동업·공동 작업은 몫과 정산일을 먼저 적어두세요.',work:'내 일을 앞세우기 좋은 달입니다. 남의 일을 떠안으면 내 일정이 먼저 무너집니다.',love:'친구·동료와 거리가 가까워집니다. 가까운 사이일수록 순서와 예의를 지키세요.',health:'기운이 넘쳐 무리하기 쉽습니다. 잠을 줄이는 대신 일을 줄이세요.'},
 '겁재':{money:'사람을 통해 돈이 오갑니다. 함께 벌면 장부를 먼저 만들고 보증은 피하세요.',work:'판이 넓어지는 달입니다. 새 사람을 만나되 역할을 글로 남기지 않으면 다툽니다.',love:'소개와 모임이 늘어납니다. 경쟁하듯 다가오는 인연은 한 발 물러서 보세요.',health:'술자리와 회식이 늘면 간과 수면이 먼저 지칩니다. 빈 날을 하루 정하세요.'},
 '식신':{money:'좋아하는 일이 밥이 되는 달입니다. 취미를 수입의 한 줄로 연결해보세요.',work:'만들고 익힌 것을 밖으로 꺼내기 좋습니다. 완성보다 공개를 먼저 하세요.',love:'편안함이 매력이 되는 달입니다. 다만 표현하지 않으면 친구로 남습니다.',health:'식사와 수면이 좋아지는 달입니다. 이때 만든 리듬을 다음 달로 넘기세요.'},
 '상관':{money:'재능이 돈이 되지만 말로 인한 지출도 늘어납니다. 구설에 돈이 붙지 않게 하세요.',work:'발표·기획·강의가 빛나는 달입니다. 윗사람과의 말은 반 박자 늦추세요.',love:'말과 매력이 살아나는 달입니다. 시험하는 말은 관계를 식히니 삼가세요.',health:'잠이 얕고 목이 먼저 상합니다. 말을 아끼는 날을 정해두세요.'},
 '편재':{money:'큰돈의 흐름이 보이는 달입니다. 기회가 오지만 씀씀이도 함께 커집니다.',work:'판이 넓어지는 달입니다. 새 시장·새 거래처를 만나되 검증을 먼저 하세요.',love:'만남이 구체적으로 잡히는 달입니다. 계획이 많은 사람과 잘 맞습니다.',health:'일정이 과열되면 소화와 허리가 먼저 신호를 보냅니다. 한 끼는 천천히 드세요.'},
 '정재':{money:'차곡차곡 쌓이는 달입니다. 저축·계약·청약처럼 남는 일에 힘을 쓰세요.',work:'성실함이 평가받는 달입니다. 큰 변화보다 한 우물을 깊게 파세요.',love:'관계가 안정되고 현실적인 이야기가 오갑니다. 조건을 솔직하게 말해도 좋습니다.',health:'규칙적인 생활이 몸을 살립니다. 이 달에 만든 루틴이 반년을 지탱합니다.'},
 '편관':{money:'돈이 압박으로 느껴지는 달입니다. 큰 지출·보증·대출을 새로 만들지 마세요.',work:'책임이 커지고 위기 대응이 필요한 달입니다. 버티면 단단해집니다.',love:'관계에 긴장이 생깁니다. 상대를 몰아붙이면 먼저 닫힙니다.',health:'가장 조심할 달입니다. 혈압·수면·어깨를 먼저 보고 일정을 20% 비우세요.'},
 '정관':{money:'안정된 수입이 늘고 자리가 돈을 만드는 달입니다. 공적인 절차가 유리합니다.',work:'시험·승진·계약에 좋은 달입니다. 서류와 절차를 미리 준비하세요.',love:'관계의 이름이 정해지는 달입니다. 결혼·약속 이야기가 오갑니다.',health:'규칙이 몸을 지켜주는 달입니다. 다만 긴장이 목과 어깨에 쌓입니다.'},
 '편인':{money:'큰 지출보다 준비의 달입니다. 공부·자격에 쓴 돈이 남습니다.',work:'혼자 깊어지는 달입니다. 새 일보다 정리와 연구에 쓰세요.',love:'생각이 길어지는 달입니다. 결론을 미루되 연락은 끊지 마세요.',health:'잠이 많아지고 기운이 가라앉습니다. 햇빛과 걷기가 약입니다.'},
 '정인':{money:'도움과 지원이 따르는 달입니다. 사람의 제안을 받아들이세요.',work:'배움과 보호의 달입니다. 자격·연수·멘토링을 시작하기 좋습니다.',love:'돌봄이 사랑으로 느껴지는 달입니다. 참기만 하면 서운함이 쌓입니다.',health:'회복에 좋은 달입니다. 충분히 자고 잘 먹으면 다음 분기가 달라집니다.'}
};
/* 지지의 계절이 돈의 결에 얹히는 한 줄 — 12달을 서로 다른 문장으로 만드는 축 */
var BRANCH_MONEY=[
 '겨울 물의 달이라 묶인 돈을 풀어 흐르게 하세요.',
 '늦겨울 흙의 달이라 새는 곳을 막는 쪽으로 쓰세요.',
 '이른 봄 나무의 달이라 새 수입의 씨앗을 심으세요.',
 '봄 나무의 달이라 작게 시작한 것이 자랍니다.',
 '봄 흙의 달이라 흩어진 돈을 한곳에 모으세요.',
 '초여름 불의 달이라 벌이는 좋지만 씀씀이가 앞섭니다.',
 '한여름 불의 달이라 수입보다 지출이 먼저 뜨겁습니다.',
 '늦여름 흙의 달이라 익힌 것을 값으로 바꾸세요.',
 '가을 쇠의 달이라 숫자와 조건을 다시 재세요.',
 '가을 쇠의 달이라 받을 것을 정확히 거두세요.',
 '늦가을 흙의 달이라 지킬 것을 정하고 새 지출은 미루세요.',
 '초겨울 물의 달이라 막힌 정산을 풀어 흘려보내세요.'
];
/* 일지와의 관계가 영역별로 다르게 걸리는 한 줄 */
var REL_TAIL={
 '충':{money:'큰 결제는 2주 미루세요.',work:'계약서와 일정을 한 번 더 확인하세요.',love:'말이 날카로워집니다. 하루 뒤에 말하세요.',health:'잠과 혈압이 먼저 흔들립니다.'},
 '합':{money:'아는 사람을 통한 수입이 늘어납니다.',work:'소개와 연결이 일을 만듭니다.',love:'먼저 연락하는 쪽이 이깁니다.',health:'몸을 움직이는 약속이 회복을 돕습니다.'},
 '형':{money:'서류와 조건이 꼬이기 쉽습니다.',work:'같은 실수를 반복하지 않게 기록하세요.',love:'서운함을 쌓으면 오래 갑니다.',health:'관절·목·피부가 예민해집니다.'},
 '파':{money:'묶어둔 돈이 끊기기 쉽습니다.',work:'미뤄둔 정리를 먼저 하세요.',love:'연락이 끊기는 일이 생깁니다. 먼저 확인하세요.',health:'소화와 수면의 리듬이 깨집니다.'},
 '해':{money:'작은 지출이 새어 나갑니다.',work:'말이 오해로 번지기 쉽습니다.',love:'표현이 어긋나 오해가 생깁니다.',health:'피부와 호흡기가 예민해집니다.'},
 '동일':{money:'지난해 같은 달의 지출이 반복됩니다.',work:'미뤄둔 일이 다시 올라옵니다.',love:'같은 갈등이 다시 올라옵니다. 답을 바꾸세요.',health:'작년 이맘때의 피로가 돌아옵니다.'},
 '원진':{money:'감정으로 쓴 돈이 후회로 남습니다.',work:'가까운 동료와 말이 어긋납니다.',love:'이유 없이 서운해집니다. 그날 말하세요.',health:'잠이 얕고 예민해집니다.'}
};
/* 달의 일지 관계 — 사람 사이의 설명이 아니라 그 달의 날씨로 쓴 문장 */
var REL_NOTE={
 '충':'일지와 부딪히는 달이라 예정이 흔들리기 쉽습니다. 새 약속은 잡지 마세요.',
 '합':'일지와 어울리는 달이라 사람을 거치면 일이 풀립니다. 혼자 밀지 마세요.',
 '형':'일지와 형(刑)의 자리라 일이 겹치고 서류가 꼬이기 쉽습니다.',
 '파':'일지와 파(破)의 자리라 묶여 있던 것이 끊기기 쉽습니다. 약속을 먼저 확인하세요.',
 '해':'일지와 해(害)의 자리라 말이 오해로 번지기 쉽습니다. 문자보다 얼굴을 보세요.',
 '동일':'일지와 같은 글자가 오는 달이라 미뤄둔 일이 다시 올라옵니다.',
 '원진':'일지와 원진의 달이라 이유 없이 서운해지기 쉽습니다. 그날 안에 말하세요.',
 '무난':''
};
var REL_SHORT={'충':'부딪히는 달','합':'어울리는 달','형':'얽히는 달','파':'끊기는 달','해':'어긋나는 달','동일':'되풀이되는 달','원진':'서운해지는 달','무난':'흔들리지 않는 달'};
/* 문서·부동산 — 십성에 따른 10년·한 해의 결 */
function docuField(grp){
  if(grp==='인성') return '문서·등기·계약이 중심이 됩니다. 매수보다 계약·자격·권리 정리에 힘이 실립니다.';
  if(grp==='관성') return '명의·관청·절차가 중요해집니다. 등기·허가·확정일자를 직접 확인하세요.';
  if(grp==='재성') return '실물 자산이 움직입니다. 매수·매도 판단이 빨라지고 잔금이 오갑니다.';
  if(grp==='식상') return '집을 고치고 바꾸는 데 힘이 실립니다. 인테리어·구조 변경이 맞습니다.';
  return '내 이름으로 자리를 옮기는 시기입니다. 공동명의·공동계약은 몫을 문서로 남기세요.';
}
function docuFieldEl(el){
  return el===2?'토(土)의 기운이 도는 시기라 부동산·계약과 맞닿습니다.':'부동산 실물의 기운(토)은 얇아, 계약은 돼도 보수·수리·세금에서 지출이 늘기 쉽습니다.';
}
function monthRelMore(db,mb){
  var rel=S.branchRel(db,mb), tag=S.monthTag(rel);
  if(tag!=='무난') return {tag:tag,rel:rel};
  var HYUNG=[[2,5],[5,8],[8,2],[1,7],[7,10],[10,1],[0,3],[3,0],[4,4],[6,6],[9,9],[11,11]];
  var PA=[[0,9],[9,0],[3,6],[6,3],[4,1],[1,4],[7,10],[10,7],[2,11],[11,2],[5,8],[8,5]];
  var HAE=[[0,7],[7,0],[1,6],[6,1],[2,5],[5,2],[3,4],[4,3],[8,11],[11,8],[9,10],[10,9]];
  var hit=function(a){for(var i=0;i<a.length;i++) if(a[i][0]===db&&a[i][1]===mb) return true; return false;};
  if(hit(HYUNG)) return {tag:'형',rel:{k:'형',t:REL_NOTE['형']}};
  if(hit(PA)) return {tag:'파',rel:{k:'파',t:REL_NOTE['파']}};
  if(hit(HAE)) return {tag:'해',rel:{k:'해',t:REL_NOTE['해']}};
  return {tag:'무난',rel:rel};
}
/* =====================================================================
   v86 · 달마다 다른 문장
   — 십성 문장(10)과 지지 문장(12)을 한 문장 안에서 맞물려 쓴다.
     그래서 열두 달이 서로 다른 문장이 되고, 같은 십성이 다시 와도
     앞에 붙는 결이 달라져 되풀이로 읽히지 않는다.
   ===================================================================== */
var MO_G={
 '비견':{money:'내 이름으로 도는 결',work:'혼자 결정하고 책임지는 결',love:'친구처럼 가까워지는 결',docu:'내 이름으로 계약하는 결',health:'어깨와 목에 힘이 쌓이는 결'},
 '겁재':{money:'사람을 거쳐 도는 결',work:'여럿이 함께 움직이는 결',love:'소개와 경쟁이 섞이는 결',docu:'공동명의·지분이 오가는 결',health:'술자리와 잠이 부딪히는 결'},
 '식신':{money:'취미가 수입으로 이어지는 결',work:'만들고 익히는 결',love:'편안함이 매력이 되는 결',docu:'집을 고치고 넓히는 결',health:'식사와 수면이 좋아지는 결'},
 '상관':{money:'재능이 값이 되는 결',work:'표현이 밖으로 드러나는 결',love:'말과 매력이 앞서는 결',docu:'계약 문구가 문제가 되는 결',health:'목과 잠이 먼저 상하는 결'},
 '편재':{money:'큰돈이 도는 결',work:'판이 넓어지는 결',love:'만남이 빨리 구체화되는 결',docu:'큰 거래가 눈앞에 오는 결',health:'일정이 과열되는 결'},
 '정재':{money:'차곡차곡 쌓이는 결',work:'한 우물을 깊게 파는 결',love:'조건을 먼저 확인하는 결',docu:'관리 가능한 거래로 가는 결',health:'규칙이 몸을 지키는 결'},
 '편관':{money:'압박으로 느껴지는 결',work:'책임이 커지는 결',love:'긴장이 먼저 오는 결',docu:'보증·담보가 얽히는 결',health:'혈압과 어깨가 조여오는 결'},
 '정관':{money:'자리가 돈을 만드는 결',work:'시험·계약에 힘이 실리는 결',love:'관계의 이름이 정해지는 결',docu:'공적 절차가 순조로운 결',health:'긴장이 목과 어깨에 쌓이는 결'},
 '편인':{money:'준비에 쓰는 결',work:'혼자 깊어지는 결',love:'생각이 길어지는 결',docu:'권리를 다시 읽는 결',health:'기운이 가라앉는 결'},
 '정인':{money:'도움과 지원이 따르는 결',work:'배움과 보호가 따르는 결',love:'돌봄이 사랑으로 느껴지는 결',docu:'문서와 실거주를 함께 얻는 결',health:'회복에 좋은 결'}
};
var MO_B=[
 {money:'겨울 물의 달이라 묶인 돈을 풀어 흐르게 두세요',work:'겨울이라 새 일보다 끝낼 일을 고르세요',love:'추운 달이라 마음이 식기 쉬우니 먼저 연락하세요',docu:'겨울 물의 달이라 등기·서류를 한 번 더 확인하세요',health:'허리와 손발이 먼저 시립니다'},
 {money:'얼어붙은 땅처럼 돈이 묶이니 새는 곳부터 막으세요',work:'남은 일을 끝내는 데 쓰세요',love:'표현이 줄기 쉬운 달이라 한 번 더 말하세요',docu:'지난 계약의 조건을 다시 읽어보세요',health:'위장과 무릎을 따뜻하게 하세요'},
 {money:'새 수입의 씨앗을 심는 달이라 작게 시작하세요',work:'새 일을 여는 데 맞습니다',love:'먼저 다가가면 관계가 열립니다',docu:'새 계약을 논의하기 좋습니다',health:'눈과 목이 뻣뻣해지니 기지개를 자주 하세요'},
 {money:'조금씩 늘리는 쪽이 맞습니다',work:'익힌 기술을 밖으로 내놓기 좋습니다',love:'관계가 부드럽게 풀립니다',docu:'집을 고치는 쪽이 맞습니다',health:'간과 눈이 피로하니 화면을 줄이세요'},
 {money:'흩어진 돈을 한곳에 모으세요',work:'여러 일을 조율하는 달입니다',love:'말이 많아지니 약속을 확인하세요',docu:'서류를 정리해 조건을 하나로 모으세요',health:'소화가 더부룩해지니 저녁을 가볍게 하세요'},
 {money:'벌이는 좋지만 씀씀이가 앞섭니다',work:'드러나는 달이라 발표에 좋습니다',love:'매력이 살아나는 달입니다',docu:'계약서 문구를 한 번 더 읽으세요',health:'열이 오르니 늦은 밤을 줄이세요'},
 {money:'수입보다 지출이 먼저 뜨거워집니다',work:'가장 밝은 달이라 앞에 서세요',love:'감정이 크게 오르내립니다',docu:'큰 결정은 서두르지 마세요',health:'잠과 혈압을 먼저 보세요'},
 {money:'익힌 것을 값으로 바꾸는 달입니다',work:'마무리를 다지는 쪽이 남습니다',love:'정이 깊어지는 달입니다',docu:'집과 살림의 결산이 맞습니다',health:'소화와 피부를 살피세요'},
 {money:'숫자와 조건을 다시 재세요',work:'판단이 빨라지는 달입니다',love:'말보다 행동으로 보여주세요',docu:'잔금과 세금을 정확히 계산하세요',health:'코와 대장이 건조해집니다'},
 {money:'받을 것을 정확히 거두세요',work:'마무리와 결단이 잘 되는 달입니다',love:'기준을 말로 확인하세요',docu:'등기·확정일자를 직접 챙기세요',health:'피부와 호흡기를 살피세요'},
 {money:'지킬 것을 정하고 새 지출은 미루세요',work:'규칙을 세우는 달입니다',love:'서운함을 쌓지 마세요',docu:'권리와 명의를 지키는 달입니다',health:'관절과 위를 조심하세요'},
 {money:'막힌 정산을 풀어 흘려보내세요',work:'정리와 재충전이 맞습니다',love:'마음을 깊게 쓰되 말로도 하세요',docu:'문서를 다시 읽고 준비하세요',health:'허리와 귀를 살피세요'}
];
/* 같은 관계가 여러 달에 걸리면 같은 문장이 되풀이된다 — 두 번째부터 다른 각도로 */
var REL_NOTE2={
 '충':['예정이 흔들리는 달이니 새 약속은 다음 달로 미루세요.','부딪히는 달이라 이미 잡힌 일정부터 확인하세요.'],
 '합':['사람을 거치면 빨라지는 달입니다. 소개와 중개를 활용하세요.','어울리는 달이라 혼자 결정하지 말고 한 사람에게 먼저 말하세요.'],
 '형':['일이 겹치는 달이라 우선순위를 하나만 남기세요.','서류가 꼬이기 쉬우니 제출 전에 한 번 더 읽으세요.'],
 '파':['끊기는 달이라 미뤄둔 정리를 먼저 하세요.','묶여 있던 것을 풀어내는 달입니다. 정리할 것은 이때 정리하세요.'],
 '해':['말이 어긋나기 쉬운 달이라 중요한 말은 만나서 하세요.','오해가 생기면 그날 안에 풀어야 남지 않습니다.'],
 '동일':['작년 이맘때의 선택을 떠올려 보세요. 답을 바꿀 때입니다.','되풀이되는 달이라 같은 실수를 알아차리는 것만으로 절반입니다.'],
 '원진':['서운함이 이유 없이 올라오는 달이라 그날 안에 말하세요.','가까운 사람과의 말이 어긋나기 쉬우니 한 박자 늦추세요.'],
 '무난':[]
};
/* v102 · 2027년 12달 — 3×4 월별 캘린더 그리드 카드 (한눈에) */
var CAL_TIP={
 '비견':'내 일을 앞세우기','겁재':'함께할 몫을 정리하기','식신':'만든 것을 밖에 꺼내기','상관':'말과 발표를 다듬기',
 '편재':'큰 지출의 한도 정하기','정재':'계약·저축 하나 끝내기','편관':'어려운 일 먼저 처리하기','정관':'서류와 절차 챙기기',
 '편인':'공부와 정리에 몰입하기','정인':'쉬고 도움 받기'
};
function monthPages(){
  chapter('calendar','16','2027년 월별 달력','12개월 · 달마다의 결');
  var R=B.R,c=B.c, dd=S.deep(R), gisin=dd.gisin, yong=c.yongEl;
  var cards='', openM=[], careM=[];
  for(var m=1;m<=12;m++){
    var mp=S.monthPillarOf(2027,m), g=S.tenGod(R.dStem,mp.stem), grp=S.GOD_GROUP[g];
    var rr=monthRelMore(R.dBranch,mp.branch), tag=rr.tag;
    var el=S.BR_EL[mp.branch];
    var st=(tag==='합')?'open':((tag==='충'||tag==='형'||tag==='파'||tag==='해'||tag==='원진')?'care':(el===yong?'open':(el===gisin?'care':'mid')));
    var stNm=(st==='open'?'열림':(st==='care'?'주의':'보통'));
    if(st==='open') openM.push(m+'월'); else if(st==='care') careM.push(m+'월');
    var G=MO_G[g]||MO_G['비견'];
    cards+='<div class="cal-c cal-'+st+'">'+
      '<div class="cal-h"><b>'+m+'월</b><span class="cal-b">'+stNm+'</span></div>'+
      '<div class="cal-gz">'+gzP(mp.stem,mp.branch)+' · '+g+'</div>'+
      '<p class="cal-say">'+(REL_SHORT[tag]||'')+' — '+G.work+'</p>'+
      '<p class="cal-do">'+CAL_TIP[g]+'</p></div>';
  }
  var sum='';
  if(openM.length) sum+='문이 열리는 달은 <b>'+openM.join('·')+'</b>입니다 — 새 일·계약·제안을 여기에 잡으세요. ';
  if(careM.length) sum+='주의할 달은 <b>'+careM.join('·')+'</b>입니다 — 큰 결정은 다음 달로 미루고 확인만 하세요. ';
  if(!sum) sum='열두 달이 고르게 흐릅니다 — 달마다 주어진 결에 맞춰 움직이면 됩니다. ';
  sum+='달의 결은 그 달의 기운과 내 자리 사이의 관계로 정해졌습니다.';
  var body=secLabel('16','2027 CALENDAR · 12달')+'<h1>2027년<br><span class="accent">열두 달 한눈에</span></h1>'+
    '<p class="lead">1월부터 12월까지, 달마다의 결을 한 장에 펼쳤습니다. <b>열림</b>은 일을 시작하기 좋은 달, <b>주의</b>는 큰 결정을 미루는 게 나은 달, <b>보통</b>은 무난한 달입니다.</p>'+
    '<div class="cal-lg"><span class="cal-b cal-b-open lg">열림</span> 시작·계약·제안에 좋은 달 <span class="cal-b cal-b-care lg">주의</span> 결정은 미루고 확인만 <span class="cal-b cal-b-mid lg">보통</span> 하던 일을 이어가는 달</div>'+
    '<div class="cal-grid">'+cards+'</div>'+
    callout('2027년 달력 한 줄','<p>'+sum+'</p>');
  push(page('16 / 2027',body,{spread:true}));
}
function name_of_month(m){
  var names=['한겨울의 문','입춘의 문','봄을 깨우는 달','싹이 트는 달','꽃이 피는 달','초여름의 달','한낮의 달','더위가 익는 달','서늘해지는 달','결실의 달','거두는 달','겨울의 문'];
  return names[(m-1)%12];
}

/* ---------------- 19 · 개운 처방 ---------------- */
function remedyPages(){
  chapter('remedy','17','개운 처방','색·생활·사람');
  var R=B.R,c=B.c,d=S.EL_DEEP[c.yongEl];
  var avoidTxt=(S.EL_PERSON_AVOID&&S.EL_PERSON_AVOID[c.mostI])||'';
  push(page('17 / REMEDY',secLabel('17','REMEDY · 개운 처방')+'<h1>색과 방위로<br><span class="accent">균형 잡기</span></h1>'+
    '<p class="lead">개운은 부적이 아니라 습관입니다. 오늘 저녁에 바꿀 수 있는 것부터 시작합니다.</p>'+
    '<p>이 사주가 채워야 하는 기운은 '+elK(c.yongEl)+'입니다. 큰 의식이 아니라 매일의 작은 기울기가 사람을 바꿉니다.</p>'+
    '<table><tr><th>항목</th><th>처방</th><th>왜</th></tr>'+
    '<tr><td class="k">색</td><td>'+d.color+'</td><td>눈에 자주 닿는 것부터</td></tr>'+
    '<tr><td class="k">방위</td><td>'+d.dir+'</td><td>책상·침대 머리·자주 앉는 자리</td></tr>'+
    '<tr><td class="k">계절</td><td>'+d.season+'</td><td>새 일과 큰 결정에 힘이 실립니다</td></tr>'+
    '<tr><td class="k">소품</td><td>'+d.item+'</td><td>의식을 유지하는 눈에 보이는 표시</td></tr></table>'+
    '<p>이 사주가 이미 넘치게 가진 기운은 '+elK(c.mostI)+'입니다. '+elK(c.mostI)+' 색과 소품을 더 늘리면 처음엔 좋아 보이지만, 한 달이 지나면 피로로 돌아옵니다.</p>'+
    callout('한 달의 시작','<p>달력이 바뀌는 날, '+d.color+' 소품 하나를 새로 들이고 '+d.dir+' 방향으로 창을 여세요. 작은 의식이 한 달의 방향을 정합니다.</p>'),{spread:true}));
  push(page('17 / REMEDY',secLabel('17','REMEDY · 생활')+'<h1>생활과 음식의<br><span class="accent">처방</span></h1>'+
    '<table><tr><th>때</th><th>할 일</th></tr>'+
    '<tr><td class="k">아침</td><td>'+d.habit+'</td></tr>'+
    '<tr><td class="k">식사</td><td>'+d.food+' · '+d.taste+'</td></tr>'+
    '<tr><td class="k">공간</td><td>'+d.space+'</td></tr>'+
    '<tr><td class="k">저녁</td><td>잠드는 시간 고정 — 이 사주는 수면이 가장 약한 고리</td></tr>'+
    '<tr><td class="k">주 1회</td><td>버리기와 정리 — 미련을 줄이는 의식</td></tr></table>'+
    '<h3>이 사주가 피하면 좋은 것</h3><ul>'+
    '<li>'+elK(c.mostI)+' 기운을 더 밀어붙이는 습관 — '+S.EL_DEEP[c.mostI].part+' 쪽이 먼저 지칩니다</li>'+
    '<li>늦은 밤의 화면 — 이 사주는 밤에 생각이 깊어져 잠을 잃습니다</li>'+
    '<li>혼자 결정하는 습관 — 필요한 기운이 사람에게서 오는 사주입니다</li></ul>'+
    callout('한 줄','<p>개운의 핵심은 위 표의 <b>아침 습관 하나</b>입니다. 이것 하나를 3개월 지키면 나머지는 따라옵니다.</p>'),{spread:true}));
  push(page('17 / REMEDY',secLabel('17','REMEDY · 사람')+'<h1>사람과 환경의<br><span class="accent">처방</span></h1>'+
    '<p class="lead">사람에게서 병이 나기도 하고, 사람에게서 병이 낫기도 합니다. 이 장은 이 사주에게 어떤 사람이 약이 되는지에 대한 글입니다.</p>'+
    '<p>필요한 기운은 '+elK(c.yongEl)+'입니다. 그래서 '+elK(c.yongEl)+'의 결을 가진 사람 곁에서 편안해집니다.</p>'+
    '<table><tr><th>구분</th><th>어떤 사람·환경</th></tr>'+
    '<tr><td class="k">귀인</td><td><b>'+S.EL_PERSON[c.yongEl]+'</b> — 곁에 있으면 기운이 회복되는 사람</td></tr>'+
    '<tr><td class="k">만나는 자리</td><td>'+d.dir+' 방향의 모임, '+d.color+' 계열의 공간</td></tr>'+
    '<tr><td class="k">피할 사람</td><td><b>'+avoidTxt+'</b> — 내 넘치는 기운과 기질이 겹쳐, 오래 부딪히면 지칩니다</td></tr>'+
    '<tr><td class="k">집</td><td>'+d.space+'</td></tr></table>'+
    '<p>사람의 처방은 “좋은 사람을 만나라”가 아니라 <b>어떤 자리에서 만나는가</b>입니다. 이 사주는 설명해야 하는 자리에서 귀인을 만납니다.</p>'+
    callout('사람을 고르는 한 줄','<p>기운이 떨어질 때 곁에 두면 <b>말수가 줄고 숨이 길어지는 사람</b>이 이 사주의 귀인입니다. 반대로 대화가 끝나면 이유 없이 지쳐 있는 사람이라면 거리를 두세요.</p>'),{spread:true}));
}

function riskyText(R,c,n,variant){
  var out=[],now=new Date(),y=now.getFullYear(),m=now.getMonth()+1;
  for(var i=0;i<(n||12);i++){
    var mp=S.monthPillarOf(y,m), rel=S.branchRel(R.dBranch,mp.branch), tag=S.monthTag(rel);
    if(tag==='충'||tag==='원진') out.push(y+'.'+n2(m));
    m++; if(m>12){m=1;y++;}
  }
  var tail=[' 그 달에는 결정을 미루고 몸을 먼저 챙기세요.',' 그 달은 계약과 큰 지출을 피하고, 이미 잡힌 일정부터 확인하세요.',' 그 달에 들어온 제안은 다음 달에 답해도 늦지 않습니다.'][(variant||0)%3];
  return out.length?('조심할 달은 '+out.join(', ')+'입니다.'+tail):'앞으로 '+(n||12)+'개월 안에는 일지와 정면으로 부딪히는 달이 없습니다. 그래서 계획을 미룰 이유도 없습니다.';
}

/* ---------------- 19장 당신 인생의 진짜 봄날 ---------------- */
function finalePage(){
  var R=B.R, c=B.c;
  var rawName=String(B.name||'').trim();
  var anon=(!rawName||rawName==='고객'||rawName==='당신');
  var nm=anon?'당신':esc(rawName);
  var who=anon?'당신':nm+' 님';
  var d=S.deep(R);
  var dm=S.DAY_MASTER[R.dStem]||['',''];
  var il=S.ILJU[R.dIdx]||['',''];
  var best=S.bestDaeun(R,c), bn=R.daeun[best.i], bg=S.tenGod(R.dStem,bn.idx%10);
  var bgz=gzP(bn.idx%10,bn.idx%12);
  var D10=(S.DAEUN10||{})[bg]||{}, phase=D10.phase||{};
  var bFrom=R.y+bn.from, bTo=R.y+bn.to;
  var yong=c.yongEl, yK=elK(yong), yD=S.EL_DEEP[yong]||{};
  var whoPoss=who==='당신'?'당신의':who+'의';
  /* 앞으로 15년 — 문이 열리는 해와 기운이 받쳐 주는 해 */
  var nowY=(new Date()).getFullYear(), y0=Math.max(2027,nowY), opens=[], rest=[], yy, rr;
  for(yy=y0; yy<=y0+15; yy++){
    rr=S.yearRead(R,yy);
    if(rr.tone==='open') opens.push(rr); else if(rr.tone==='mixed') rest.push(rr);
  }
  opens.sort(function(a,b){ return b.score-a.score; });
  rest.sort(function(a,b){ return b.score-a.score; });
  var picks=opens.slice(0,3);
  var mainOpen=picks.length;
  if(picks.length<2){
    for(var k=0;k<rest.length&&picks.length<3;k++){ if(rest[k].score>=1.2) picks.push(rest[k]); }
  }
  picks.sort(function(a,b){ return a.y-b.y; });
  function yrTxt(a){ return a.y+'년 '+gzP(a.stem,a.branch)+' · '+a.g; }
  var goodTxt='';
  if(mainOpen>0){
    goodTxt+='앞으로 문이 크게 열리는 해는 <b>'+picks.slice(0,mainOpen).map(yrTxt).join(', ')+'</b>입니다. 이 해에는 사주를 틔워 주는 기운이 직접 들어와 막힌 일이 풀리고 새 문이 열립니다.';
    var extras=picks.slice(mainOpen);
    if(extras.length) goodTxt+=' 그 옆에서 기운을 받쳐 주는 해는 '+extras.map(yrTxt).join(', ')+'입니다.';
  } else if(picks.length){
    goodTxt+='앞으로 10여 년 사이에 가장 기운이 좋은 해는 <b>'+picks.map(yrTxt).join(', ')+'</b>입니다. 사주를 틔워 주는 기운이 직접 들어오지는 않아도, 준비해 둔 것을 꺼내기에 좋은 흐름입니다.';
  }
  /* 가장 힘이 실리는 10년 안에서 흐름이 좋은 해 하나를 더 이어 준다 */
  var overlap=null, i;
  for(i=0;i<picks.length;i++){ if(picks[i].y>=bFrom&&picks[i].y<=bTo){ overlap=picks[i]; break; } }
  if(overlap) goodTxt+=' 그중 <b>'+overlap.y+'년</b>은 가장 힘이 실리는 '+bn.from+'~'+bn.to+'세의 10년 안에 들어, 봄날이 한껏 피는 해입니다.';
  else {
    var bw0=Math.max(y0,bFrom), bw1=Math.min(bTo,bw0+10), bw=null;
    for(yy=bw0; yy<=bw1; yy++){ rr=S.yearRead(R,yy); if(!bw||rr.score>bw.score) bw=rr; }
    if(bw&&bw.score>=0.5) goodTxt+=' 가장 힘이 실리는 '+bn.from+'~'+bn.to+'세의 10년 안에서는 <b>'+bw.y+'년 '+gzP(bw.stem,bw.branch)+' · '+bw.g+'</b>이 흐름이 가장 좋습니다.';
  }
  var body=secLabel('18','FINALE · 당신 인생의 진짜 봄날')+
    '<h1>'+who+' 인생의<br><span class="accent">진짜 봄날은</span></h1>'+
    '<p class="lead">봄날은 한 날에 오지 않습니다. 이 사주 안에 이미 들어 있는 씨앗이 맞는 계절을 만나 피는 시간 — 그 계절과 꽃의 모습을 한 장에 담았습니다.</p>'+
    '<h3>봄이 될 씨앗 — 타고난 본바탕</h3>'+
    '<p>이 사주의 중심 글자는 <b>'+stemS(R.dStem)+'</b>, '+dm[0]+'의 기질입니다. 아래 글자 '+brS(R.dBranch)+' 위에 앉아 <b>'+il[0]+'</b>의 결을 이루고, 가장 두터운 힘은 <b>'+B.grpC(c.topGrp).name+'</b>, 그 힘이 <b>'+S.GOD_KEY[c.topGodInGrp]+'</b>로 드러납니다. '+il[1]+'</p>'+
    '<h3>봄날이 가장 크게 오는 때</h3>'+
    '<p>가장 힘이 실리는 황금 10년은 <b>'+bn.from+'~'+bn.to+'세</b>, '+bgz+' · <b>'+bg+'</b>의 시기입니다. <b>'+((phase.t)||'흐르는 10년')+'</b>입니다. '+String(phase.b||'').split('. ')[0]+'. 이 10년이 이 사람 인생의 꽃이 가장 크게 피는 계절입니다.</p>'+
    '<h3>봄을 틔우는 한 가지 기운</h3>'+
    '<p>이 사주를 틔워 주는 기운은 <b>'+yK+'</b>입니다. 이 기운이 도는 계절('+(yD.season||'')+')과 달에 막힌 자리가 풀리고, 봄이 들어올 문이 열립니다. 이 기운이 들어오는 해에 중요한 결정을 잡고, 그 결을 가진 사람 곁에 오래 앉는 것이 봄을 부르는 길입니다.</p>'+
    '<h3>앞으로 다가오는 좋은 해</h3>'+
    '<p>'+goodTxt+'</p>'+
    callout('진짜 봄날의 한 줄','<p>'+whoPoss+' 봄날은 <b>'+bn.from+'~'+bn.to+'세</b>, <b>'+bg+'</b>의 계절에 가장 크게 핍니다. 그 꽃을 오래 보게 하는 것은 <b>'+yK+'</b>의 기운을 매일 곁에 두는 일입니다. 봄은 먼 곳에서 오지 않습니다 — 이미 이 사주 안에 있던 씨앗이, 맞는 계절을 만나 피는 것입니다.</p>');
  chapter('finale','18','당신 인생의 진짜 봄날','타고난 결·황금 10년·틔우는 기운·좋은 해');
  push(page('18 / FINALE',body,{spread:true}));
}

/* ---------------- 20장 자동 분석 확인 ---------------- */
function signPages(){
  chapter('review','19','분석 확인서 · 맺음말','원국 확인과 발행');
  var R=B.R,c=B.c;
  var today=new Date();
  push(page('19 / REVIEW',secLabel('19','MANSEORYEOK · 만세력 자동 계산')+'<h1>원국 확인<br><span class="accent">확인서</span></h1>'+
    '<table><tr><th>항목</th><th>확인</th></tr>'+
    '<tr><td class="k">이름</td><td>'+esc(B.name)+'</td></tr>'+
    '<tr><td class="k">생년월일</td><td>'+R.y+'.'+n2(R.m)+'.'+n2(R.d)+' ('+(B.input.cal==='lunar'?'음력':'양력')+')</td></tr>'+
    '<tr><td class="k">태어난 시간</td><td>'+(R.hIdxP!=null?S.BR_KO[R.hIdxP%12]+'시 무렵':'시간 미상')+'</td></tr>'+
    '<tr><td class="k">출생 지역</td><td>'+(R.solarAdj?R.solarAdj.region+' 출생 — 시주 보정 반영':((B.input.regionName&&B.input.regionName!=='출생지 모름')?B.input.regionName:'출생지 미상 — 보정 없음'))+'</td></tr>'+
    '<tr><td class="k">원국</td><td>'+gzP(R.yIdx%10,R.yIdx%12)+' · '+gzP(R.mIdx%10,R.mIdx%12)+' · '+gzP(R.dStem,R.dBranch)+(R.hIdxP!=null?' · '+gzP(R.hIdxP%10,R.hIdxP%12):'')+'</td></tr>'+
    '<tr><td class="k">일간</td><td>'+stemS(R.dStem)+' · '+(R.strength==='강'?'신강':(R.strength==='약'?'신약':'중화'))+'</td></tr>'+
    '<tr><td class="k">용신</td><td>'+elK(c.yongEl)+'</td></tr>'+
    '<tr><td class="k">현재 대운</td><td>'+R.daeun[R.curDaeun].from+'~'+R.daeun[R.curDaeun].to+'세 · '+S.tenGod(R.dStem,R.daeun[R.curDaeun].idx%10)+'</td></tr>'+
    '<tr><td class="k">발행일</td><td>'+today.getFullYear()+'.'+n2(today.getMonth()+1)+'.'+n2(today.getDate())+'</td></tr></table>'+
    '<p>위 여덟 글자와 10년 흐름은 입력된 생년월일·시간·지역을 기준으로 만세력 공식으로 <b>자동 계산</b>된 결과입니다. 사람이 다시 읽고 고친 것이 아니라 계산 결과를 그대로 옮긴 <b>자동 분석 리포트</b>입니다.</p>'+
    '<div class="sign"><div class="row"><span>계산</span><span class="sig">만세력 자동 계산</span></div><div class="row"><span>해석</span><span>사주 기반 참고 해석 (자동 분석)</span></div><div class="row"><span>문의</span><span>sajutome@gmail.com</span></div></div>',{spread:true}));
  push(page('19 / REVIEW',secLabel('19','CLOSING · 맺음말')+'<h1>이 책을 덮으며</h1>'+
    '<p class="lead">사주는 바꿀 수 없습니다. 하지만 오늘 저녁 무엇을 하는지는 바꿀 수 있습니다. 이 책은 그 한 칸을 위해 쓴 글입니다.</p>'+
    '<p>'+esc(B.name)+' 님의 여덟 글자는 '+gzP(R.dStem,R.dBranch)+'일주입니다. 이 책에서 가장 중요한 문장은 아마 <b>'+S.GOD_KEY[c.topGodInGrp]+'</b>에 대한 설명일 것입니다. 그 힘이 쓰이는 자리에서 이 사주는 오래 갑니다.</p>'+
    '<p>두 번째로 중요한 것은 '+elK(c.yongEl)+'입니다. 이 기운이 도는 달에 중요한 결정을 잡고, 그 결을 가진 사람 곁에 오래 앉아 보세요. 사주는 큰 사건으로 바뀌지 않고, 매일의 작은 기울기로 바뀝니다.</p>'+
    '<p>세 번째는 시간입니다. 가장 힘이 실리는 10년은 <b>'+R.daeun[S.bestDaeun(R,c).i].from+'~'+R.daeun[S.bestDaeun(R,c).i].to+'세</b>입니다. 그때까지 무엇을 심어두는지가 결과를 바꿉니다.</p>'+
    callout('마지막 한 줄','<p>좋은 삶은 좋은 운에서 오지 않습니다. 좋은 <b>순서</b>에서 옵니다. 이 책이 그 순서를 정하는 데 쓰이길 바랍니다.</p>')+
    '<p style="text-align:right;margin-top:8mm;color:#5E5852">사주봄 드림</p>',{spread:true}));
}

/* ---------------- 부록 ---------------- */
/* ---------------- 18 · 12운성(십이운성) — 인생 12단계 ---------------- */
function stage12Page(){
  chapter('appendix','18','12운성(십이운성) — 인생 12단계','내 자리가 앉은 열두 단계');
  var R=B.R,c=B.c;
  var ST=S.STAGE12||['장생','목욕','관대','임관','제왕','쇠','병','사','묘','절','태','양'];
  var MEAN=S.STAGE_MEAN||{};
  var pillars=[{k:'year',nm:'년주',long:'태어난 해',ix:R.yIdx},{k:'month',nm:'월주',long:'태어난 달',ix:R.mIdx},{k:'day',nm:'일주',long:'나의 자리',ix:R.dIdx},{k:'hour',nm:'시주',long:'태어난 시간',ix:R.hIdxP}];
  var where={}, mine=[];
  pillars.forEach(function(p){
    if(p.ix==null) return;
    var st=S.stage12(R.dStem,p.ix%12);
    (where[st]=where[st]||[]).push(p);
    mine.push({st:st,p:p});
  });
  var rows=ST.map(function(st){
    var arr=where[st]||[];
    var badges=arr.length?arr.map(function(p){ return '<span class="stg-b stg-'+p.k+'">'+p.nm+'</span>'; }).join(' '):'<span class="stg-none">—</span>';
    return '<tr'+(arr.length?' class="on"':'')+'><td class="k stg-name">'+st+'</td><td style="font-size:12px">'+(MEAN[st]||'')+'</td><td class="stg-c">'+badges+'</td></tr>';
  }).join('');
  var mineTxt=mine.map(function(x){ return '<b>'+x.p.nm+'</b> '+x.st; }).join(' · ');
  var strongest=(function(){
    var order=['제왕','임관','관대','장생','사','쇠','양','태','묘','절','병','목욕'];
    var best=null,bv=-1;
    mine.forEach(function(x){ var v=order.length-order.indexOf(x.st); if(v>bv){ bv=v; best=x; } });
    return best;
  })();
  var body=secLabel('18','APPENDIX · 12운성')+
    '<h1>12운성(십이운성)<br><span class="accent">인생 12단계</span></h1>'+
    '<p class="lead">사람의 기운은 태어나 자라고(장생), 정점을 찍은 뒤(제왕) 다시 잠드는(양) 열두 단계를 돕니다. '+(mine.length===4?'내 여덟 글자의 네 자리 — 년주·월주·일주·시주 — 가 이 열두 단계 중 어디에 앉았는지 아래 표에 뱃지로 표시했습니다.':'내 여덟 글자의 세 자리(태어난 시각을 몰라 시주 자리는 비워 두었습니다) — 년주·월주·일주 — 가 이 열두 단계 중 어디에 앉았는지 아래 표에 뱃지로 표시했습니다.')+'</p>'+
    '<table class="stg-tbl"><tr><th>단계</th><th>뜻</th><th>이 사주의 자리</th></tr>'+rows+'</table>'+
    '<p>'+(mine.length===4?'내 네 자리':'내 세 자리')+'의 단계는 <b>'+mineTxt+'</b>입니다. 같은 단계가 두 번 나오면 그 성향이 삶에서 두 번 되풀이되고, '+(strongest?('가장 힘이 센 자리는 <b>'+strongest.p.nm+' — '+strongest.st+'</b>입니다.'):'자리마다 힘이 다르게 쓰입니다.')+'</p>'+
    '<h3>다섯 기운의 상생과 상극</h3><p>목생화 · 화생토 · 토생금 · 금생수 · 수생목 — 이 순서로 기운이 흐릅니다. 반대로 목극토 · 토극수 · 수극화 · 화극금 · 금극목은 서로를 누르는 관계입니다.</p>';
  push(page('18 / APPENDIX',body,{spread:true}));
}

/* ---------------- 22 · 30일 실천 가이드 ---------------- */
function appendix30Page(){
  var R=B.R,c=B.c;
  var d=S.EL_DEEP[c.yongEl];
  chapter('appendix2','20','30일 실천 가이드','관찰·이행·경계·재독');
  push(page('20 / 30 DAYS',secLabel('20','THIRTY DAYS · 실천')+'<h1>이 책을 덮은 뒤,<br><span class="accent">서른 번의 선택</span></h1>'+
    '<p class="lead">사주는 바뀌지 않습니다. 바뀌는 것은 매일 어느 쪽으로 조금씩 기우는가입니다. 이 책에서 읽은 결론을 마음이 아니라 <b>습관</b>에 옮기는 서른 날의 순서를 적어둡니다.</p>'+
    '<h3>1주 — 관찰</h3><p>이번 주에는 아무것도 바꾸지 않습니다. 대신 아침에 눈뜨자마자 몸의 상태를 세 단어로 적고, 저녁에 “오늘 에너지가 가장 오래 간 시간”을 한 줄로 남기세요. 이 사주는 느낌을 말로 옮길 때 스스로를 조금 다르게 읽습니다. 기록이 쌓이면 그것이 교정이 됩니다.</p>'+
    '<h3>2주 — 하나만 바꾸기</h3><p>필요한 기운은 '+elK(c.yongEl)+'입니다. 색은 '+d.color+', 방위는 '+d.dir+'. 새로 사지 말고 있던 것의 자리를 옮기는 것으로 시작하세요 — '+d.space+'. 식탁에는 '+d.food+S.josaP(d.food,'을를')+' 한 번 올려보고, 몸이 어떻게 반응하는지만 확인하면 충분합니다.</p>'+
    '<h3>3주 — 경계 세우기</h3><p>이 사주의 중심별인 '+c.topGodInGrp+'은 힘이 되는 동시에 과해지기 쉬운 자리입니다. 이번 주에는 거절 한 번, 결정 미루기 한 번을 일부러 해보세요. 미루는 연습은 게으름이 아니라 판단의 정확도를 올리는 일입니다.</p>'+
    '<h3>4주 — 다시 읽기</h3><p>1주에 적은 세 단어를 다시 펼쳐보세요. 같은 조건에서 몸이 편해졌다면 그 선택이 이 사주에 맞는 것이고, 오히려 무거워졌다면 다른 장을 다시 읽을 때입니다. 서른 날이 지나면 3장(다섯 기운)과 17장(개운 처방)을 다시 펼쳐 보시길 권합니다. 처음 읽을 때와 다르게 읽히는 문장이 반드시 있습니다.</p>'+
    '<p class="note legal">※ 이 부록은 사주 상징을 생활 습관으로 제안한 것입니다. 본 리포트는 참고용이며 의학·법률·투자 판단의 근거로 사용할 수 없습니다.</p>',{spread:true}));
}

/* v105 · 4단 목차 — 3단(시간의 흐름)은 여기서, 4단(마무리)은 closing()이 맡는다 */
M.sections=function(){
  daeunIntro();
  pastDaeunSummary();
  for(var i=0;i<B.R.daeun.length;i++){ if(B.R.daeun[i].to < B.R.age) continue; daeunCycle(i); }
  seunIntro();
  seunPages();
  monthPages();
};
M.deepStage=function(){
  /* v105 · 12운성은 1단 05 ‘12운성 · 내 네 자리 현대어’로 옮겼다(book.js) */
};
M.closing=function(){
  remedyPages();
  finalePage();
  signPages();
  appendix30Page();
};
window.BOOKM=M;
})();
