/* 사주봄 — 임신·자녀 : 임신운 · 자녀 성장운 · 부모·자녀 궁합 (v91)
   v91 · 아이가 들어오는 해(띠)마다 ① 아이의 타고난 기질 ② 엄마·아빠와의 인연 ③ 그 아이가 오면 부모에게 열리는 운을
   실제 세운 계산(yearRead)으로 풀고, 어디서나 반복되던 물·검은콩·잠자리 처방은 걷어냈다. */
(function(){
'use strict';
var C=window.CH, S=C.S;
var P=C.P,H=C.H,UL=C.UL,K=C.K,elB=C.elB,stemB=C.stemB,brB=C.brB;
var monthsBlock=C.monthsBlock, risky=C.riskyMonthsText, yearOfStar=C.yearOfStar, partnerChart=C.partnerChart;
window.CTP=window.CTP||{};

function n2(n){ return n<10?'0'+n:''+n; }
function elK(i){ return S.EL_KO[i]+'('+S.EL_HAN[i]+')'; }
function elKj(i,p){ return elK(i)+S.josaP(S.EL_KO[i],p||'이가'); }
function gzP(st,br){ return C.gzP(st,br); }
function stTxt(s){ return '<b>'+S.STEM_KO[s]+'('+S.STEM_HAN[s]+')</b>'; }
function brTxt(b){ return '<b>'+S.BR_KO[b]+'('+S.BR_HAN[b]+')</b>'; }

function starOf(input){ return (input.gender==='f')?'식상':'관성'; }
function starName(input){ return (input.gender==='f')?'자녀성(식상)':'자녀성(관성)'; }
/* v103 · 자녀의 기운 오행 — 전통 명리에서 여성은 식상, 남성은 관성 */
function starElOf(R,input){ return (input&&input.gender==='f')?S.mod(R.dayEl+1,5):S.mod(R.dayEl+3,5); }
/* v103 · 지나간 해를 ‘아이가 태어나는 해’로 보여주지 않는다 — 10월 이후면 내년부터 센다 */
function minChildYear(R){
  var n=new Date(), y0=(R&&R.seun&&R.seun[0])?R.seun[0].year:n.getFullYear();
  if(n.getMonth()>=9) y0=Math.max(y0,n.getFullYear()+1);
  return y0;
}
function childStarYears(R,input){
  var grp=starOf(input), out=[], y0=minChildYear(R), yEnd=y0+6;
  for(var y=y0;y<yEnd;y++){
    var r=S.yearRead(R,y);
    if(r.grp===grp) out.push({y:y,g:r.g});
  }
  return out;
}
/* 자녀성이 걸린 달 (다음 달부터 앞으로 n개월) */
function starMonths(R,input,n){
  var grp=starOf(input), out=[], now=new Date(), y=now.getFullYear(), m=now.getMonth()+2;
  if(m>12){ m=1; y++; }
  for(var i=0;i<(n||12);i++){
    var mp=S.monthPillarOf(y,m), g=S.tenGod(R.dStem,mp.stem);
    if(S.GOD_GROUP[g]===grp) out.push({y:y,m:m,g:g});
    m++; if(m>12){m=1;y++;}
  }
  return out;
}
function waterFire(R){
  var w=R.count[4], f=R.count[1], t=R.total||8;
  return {w:w,f:f,wp:Math.round(w/t*100),fp:Math.round(f/t*100)};
}
function wfText(R){
  var x=waterFire(R);
  if(x.f>=x.w+2) return '이 사주는 <b>불(火)이 물(水)보다 강한 구조</b>입니다. 몸에 열이 먼저 오르고, 잠이 얕아지며 입이 마르는 쪽으로 나타납니다. 임신을 준비하는 동안에는 <b>몸을 식히는 시간</b>이 가장 중요합니다 — 늦은 밤 활동을 줄이고, 미지근한 물을 자주, 저녁에는 발을 따뜻하게.';
  if(x.w>=x.f+2) return '이 사주는 <b>물(水)이 불(火)보다 강한 구조</b>입니다. 몸이 차고 손발이 쉬워지며 기운이 가라앉는 쪽으로 나타납니다. 임신을 준비하는 동안에는 <b>몸을 데우는 시간</b>이 중요합니다 — 아랫배와 발을 따뜻하게, 아침 햇빛 10분, 따뜻한 식사.';
  return '이 사주는 <b>물(水)과 불(火)이 비교적 고른 구조</b>입니다. 다만 계절에 따라 흔들리므로, 여름에는 열을 식히고 겨울에는 몸을 데우는 방식으로 계절을 타는 것이 좋습니다.';
}

/* =====================================================================
   v91 · 아이가 들어오는 해(띠) — 실제 세운 글자로 읽는 아이의 결
   ===================================================================== */
var STEM_KID=[
 '위 글자 갑(甲)은 곧게 자라는 나무의 기운이라, 자기 길을 또박또박 세우는 기질입니다.',
 '위 글자 을(乙)은 바람에 휘어도 뿌리를 놓지 않는 갈대의 기운이라, 부드럽고 섬세한 기질입니다.',
 '위 글자 병(丙)은 해의 기운이라, 환하고 표현이 빨라 함께 있으면 자리가 밝아지는 기질입니다.',
 '위 글자 정(丁)은 촛불의 기운이라, 따뜻하고 섬세하며 좋아하는 한 가지에 오래 마음을 두는 기질입니다.',
 '위 글자 무(戊)는 큰 산의 기운이라, 듬직하고 중심을 잡아주며 약속을 무겁게 여기는 기질입니다.',
 '위 글자 기(己)는 잘 정리된 밭의 기운이라, 현실을 알뜰하게 챙기고 사람을 편하게 품는 기질입니다.',
 '위 글자 경(庚)은 단단한 쇠의 기운이라, 결단이 빠르고 옳고 그름을 분명히 하는 기질입니다.',
 '위 글자 신(辛)은 잘 다듬어진 구슬의 기운이라, 감각이 예민하고 완성도를 중요하게 여기는 기질입니다.',
 '위 글자 임(壬)은 큰 물의 기운이라, 생각이 넓고 흐름을 읽으며 사람 사이를 잇는 기질입니다.',
 '위 글자 계(癸)는 이슬의 기운이라, 조용하고 섬세하며 상대의 마음을 먼저 알아채는 기질입니다.'
];
var STEM_KID_SHORT=[
 '곧게 자라는 나무처럼 자기 길을 또박또박 세우는 기질의',
 '바람에 휘어도 뿌리를 놓지 않는 갈대처럼 부드럽고 섬세한 기질의',
 '해처럼 환하고 표현이 빨라 자리가 밝아지는 기질의',
 '촛불처럼 따뜻하고 섬세하며 한 가지에 오래 마음을 두는 기질의',
 '큰 산처럼 듬직하고 약속을 무겁게 여기는 기질의',
 '잘 정리된 밭처럼 현실을 알뜰하게 챙기고 사람을 품는 기질의',
 '단단한 쇠처럼 결단이 빠르고 옳고 그름이 분명한 기질의',
 '잘 다듬어진 구슬처럼 감각이 예민하고 완성도를 좇는 기질의',
 '큰 물처럼 생각이 넓고 사람 사이를 잇는 기질의',
 '이슬처럼 조용하고 섬세해 남의 마음을 먼저 알아채는 기질의'
];
var ANIMAL_KID=[
 '쥐띠는 재빠르게 눈치를 읽고 작은 기회를 놓치지 않는 띠입니다.',
 '소띠는 느려 보여도 한 번 시작한 일을 끝까지 해내는 우직한 띠입니다.',
 '호랑이띠는 앞장서고 싶어 하고 판을 키우는 배짱이 있는 띠입니다.',
 '토끼띠는 눈치가 밝고 사람을 편하게 하는 온기를 가진 띠입니다.',
 '용띠는 야심이 크고 기세가 좋아 사람을 모으는 띠입니다.',
 '뱀띠는 혼자 깊이 파고들어 이론과 직감을 함께 쓰는 띠입니다.',
 '말띠는 밝고 빠르며, 가만히 있기보다 몸으로 먼저 부딪혀 보는 띠입니다.',
 '양띠는 온순하고 정이 많으며, 아니라고 말하기까지 시간이 걸리는 띠입니다.',
 '원숭이띠는 재주가 많고 배움이 빨라 손이 먼저 나가는 영리한 띠입니다.',
 '닭띠는 정확하고 부지런하며, 틀을 지키는 것을 좋아하는 띠입니다.',
 '개띠는 의리가 있고 맡은 일을 끝까지 지키는 충직한 띠입니다.',
 '돼지띠는 욕심이 적고 사람을 잘 품어 주변에 웃음이 많은 띠입니다.'
];
var ANIMAL_BEHAVIOR=[
 '어릴 때는 낯가림이 조금 있지만 한 번 편해지면 장난기가 많아집니다. 잠들기 전 이야기를 해주면 마음이 빨리 풀립니다.',
 '표현이 느린 대신 한 번 시작한 놀이를 오래 끌고 갑니다. 재촉하지 않고 기다려주면 자기 속도로 해냅니다.',
 '먼저 주도하려는 힘이 강해 또래와 부딪히기 쉽습니다. 역할 하나를 정해 주면 그 자리를 지켜냅니다.',
 '분위기를 잘 읽어 엄마 아빠의 기분에 민감합니다. 집 안의 공기가 편할 때 가장 밝아집니다.',
 '상상이 크고 자기 세계가 넓습니다. “그래서 어쨌는데?”라고 물어주면 이야기가 끝없이 쏟아집니다.',
 '질문이 많고 혼자 노는 시간에도 깊게 빠집니다. 간섭하면 닫히고, 자료 하나를 주면 오래 파고듭니다.',
 '몸으로 뛰어야 기분이 풀립니다. 오래 앉아 있게 하면 산만해 보이지만, 밖에서 뛰고 오면 집중이 좋아집니다.',
 '순하고 참지만 속으로 오래 기억합니다. 원하는 것을 말로 하도록 “어떻게 하고 싶어?”를 물어주세요.',
 '손이 먼저 나가고 배움이 빠릅니다. 만들고 부수는 장난감을 주면 그 안에서 재능이 드러납니다.',
 '순서와 규칙에 예민하고 맡은 일을 정확히 합니다. 틀을 갑자기 바꾸면 불안해하니 예고를 먼저 해주세요.',
 '어른 말을 잘 듣고 의리를 지킵니다. 기대를 무겁게 지고 있을 수 있으니 칭찬을 자주 해주세요.',
 '낯을 가리지 않고 잘 먹고 잘 웃습니다. 마음이 여려 친구의 기분에 영향을 많이 받습니다.'
];
var GRP_WORD={'비겁':'나와 나란히 서는 기운','식상':'내가 만들어 밖으로 내보내는 기운','재성':'현실을 만들고 쥐는 기운','관성':'나를 세우고 책임지게 하는 기운','인성':'나를 채우고 감싸는 기운'};
var FORTUNE_TITLE={'재성':'재물·자산 확장운','관성':'직장·승진·명예·시험 합격운','식상':'사업·새 판·표현이 열리는 운','인성':'문서·집·부동산이 자리 잡는 운','비겁':'귀인·인복·집안 화목의 운'};
var FORTUNE_HOW={
 '재성':['돈이 들어오는 문이 열리고, 저축·계약처럼 남는 일이 눈에 띄게 늘어납니다.','수입과 지출이 숫자로 정리되며 자산이 한 칸 쌓이는 해가 됩니다.'],
 '관성':['직장에서 이름이 불리고, 승진·평가·시험 같은 공적인 자리에서 결과가 나옵니다.','자리와 책임이 하나 늘고, 공식 절차에서 이름이 오르는 해가 됩니다.'],
 '식상':['내가 만든 것이 밖으로 나가고, 사업·발표 같은 새 판이 열립니다.','표현과 재능이 값이 되는 해라, 만들고 알리는 일이 커집니다.'],
 '인성':['문서·등기·계약이 정리되고, 집·배움·자격처럼 오래 남는 자리가 잡힙니다.','배움과 문서가 들어와 자격·계약 같은 남는 자리가 생기는 해입니다.'],
 '비겁':['사람이 모이고, 함께하는 일에서 내 몫이 인정받는 자리가 열립니다.','동료·친구와의 일이 구체화되고, 내 이름이 불리는 자리가 생기는 해입니다.']
};
function pickV(a,y){ return a[Math.abs(Math.floor(y))%a.length]; }
var REL_PARENT={
 '육합':'아이의 띠와 나의 자리가 맞물려, 생활 리듬이 잘 붙는 사이입니다.',
 '삼합':'큰 어울림이 걸려 가족의 판이 하나로 묶입니다. 아이가 커갈수록 집안 분위기가 더 둥글어집니다.',
 '방합':'한쪽으로 모이는 결이라 가족이 같은 목표를 볼 때 힘이 커집니다.',
 '충':'나의 자리와 부딪히는 결이라 잠버릇·식사 시간·공부 시간에서 자주 부딪힐 수 있습니다. 규칙을 하나로 정해두면 편해집니다.',
 '형':'서로 예민해지는 결이라 작은 일로 얼굴이 굳기 쉽습니다. 말을 짧게 끊는 습관이 약이 됩니다.',
 '파':'끊기는 결이라 서운함이 생기면 말없이 거리를 두기 쉽습니다. 그날 안에 한 문장으로 풀어야 합니다.',
 '해':'마음은 가까운데 말이 자주 어긋나는 자리입니다. 같은 말도 다르게 들릴 수 있다는 점을 기억하세요.',
 '원진':'이유 없이 서운해지는 자리입니다. 아이가 조용해지면 먼저 물어봐 주세요.',
 '동일':'같은 글자가 겹쳐 부모와 아이가 많이 닮습니다. 잘 닮은 점은 살리고, 과한 점은 한 박자 늦추면 됩니다.',
 '무난':'크게 부딪히지도 얽히지도 않아 편안한 거리감이 유지됩니다.'
};
var GRP_PARENT={
 '식상':['부모가 아이에게 한없이 내어주는 자리입니다. 부모의 말과 표정을 아이가 가장 먼저 닮습니다. 다만 다 해주려 하면 아이가 자기 몫을 미뤄, “네가 해봐”를 한 마디 더 붙여야 합니다.','아이의 재능이 부모를 통해 밖으로 나가는 자리입니다. 부모가 아이 앞에서 무엇을 만들고 말하는지가 아이의 첫 언어가 됩니다.'],
 '재성':['아이가 부모에게 현실감을 불어넣습니다. 아이가 태어난 뒤 부모의 씀씀이와 생활 계획이 오히려 정돈됩니다. “이건 이렇게 하자”를 말로 정리해 주면 아이도 안정됩니다.','아이가 생활의 숫자를 부모에게 가르쳐 주는 자리입니다. 통장·일정·집안일의 기준이 아이를 맞으며 단단해집니다.'],
 '관성':['아이가 부모에게 규칙과 책임을 세워줍니다. 부모는 아이 앞에서 마음이 단단해지고, 흐트러졌던 생활의 자리가 잡힙니다. 다만 아이를 기준으로 재단하지 않게 조심하세요.','아이가 부모에게 이름과 책임을 주는 자리입니다. 부모의 하루가 규칙적으로 바뀌고, 사회적 자리도 함께 올라갑니다.'],
 '인성':['아이가 부모에게 위로와 배움을 줍니다. 부모가 지쳐 무너질 때 아이의 얼굴을 보고 다시 일어서는 자리입니다. 걱정이 많아지는 만큼 말을 줄이고 곁에 있어 주세요.','아이가 부모를 감싸고 채워 주는 자리입니다. 부모가 아이를 통해 배우고 쉬게 되며, 문서·계약운도 함께 열립니다.'],
 '비겁':['부모와 아이가 친구처럼 붙는 자리입니다. 서로 고집이 세어 큰아이와 부모가 자주 맞섭니다. 편을 가르지 않고 규칙만 말하면 오래 편합니다.','동료 같은 사이입니다. 부모가 아이에게 의지하는 만큼 아이도 부모를 닮아, 함께 결정하면 굳이 따라옵니다.']
};
var TREAT={
 '식상':['같이 놀아주고, 부모의 하루를 아이에게 말로 들려주세요. 이 아이는 부모의 표정을 거울처럼 따라합니다.','아이의 질문을 귀찮아하지 말고 끝까지 들어주세요. 말로 받아준 아이는 자기가 본 것을 먼저 말하게 됩니다.'],
 '재성':['약속한 것을 지키고, 용돈·시간 약속을 숫자로 정해 주세요. 이 아이는 현실감 있는 부모 곁에서 편안함을 느낍니다.','집안의 일을 함께 나눠 맡기세요. 작은 심부름을 끝까지 해냈을 때 이름을 불러 칭찬해 주면 좋습니다.'],
 '관성':['규칙은 셋 이내로 정하고, 지켰을 때 반드시 이름을 불러 칭찬해 주세요. 기준이 흔들리면 아이가 불안해집니다.','부모가 먼저 시간과 약속을 정확히 지키는 모습을 보여주세요. 아이는 그걸 보고 질서를 배웁니다.'],
 '인성':['아이의 말을 끝까지 듣고 “그랬구나”를 먼저 붙여 주세요. 설명보다 곁에 있어 주는 시간이 이 아이를 키웁니다.','조용히 곁에 앉아 책을 같이 보거나 이야기를 들려주세요. 이 아이는 보호받는 느낌에서 힘을 냅니다.'],
 '비겁':['편을 가리지 말고 규칙만 말해 주세요. 함께 해야 할 일을 하나 정해 같이 끝내면 의리가 깊어집니다.','또래와 어울릴 자리를 자주 만들어 주세요. 친구와의 약속을 가족이 같이 기억해 주면 좋습니다.']
};
var MAIN_HIDDEN=[9,5,0,1,4,2,3,5,6,7,4,8]; /* 子癸 丑己 寅甲 卯乙 辰戊 巳丙 午丁 未己 申庚 酉辛 戌戊 亥壬 */

function childYearInfo(y){
  var ix=S.mod(y-4,60), s=ix%10, b=ix%12;
  return {y:y, ix:ix, gz:gzP(s,b), stem:s, branch:b, sEl:S.STEM_EL[s], bEl:S.BR_EL[b],
    animal:S.BR_ANIMAL[b], anHan:S.BR_HAN[b], stemKo:S.STEM_KO[s], stemHan:S.STEM_HAN[s], brKo:S.BR_KO[b], brHan:S.BR_HAN[b]};
}
/* 자녀성(아이가 들어오는 문)이 서는 해 — 리포트 13장과 같은 기준(지나간 해 제외, 앞으로 6년) */
function childYearList(R,input){
  var grp=starOf(input), out=[], y0=minChildYear(R);
  for(var i=0;i<6;i++){
    var y=y0+i, r=S.yearRead(R,y);
    if(r.grp===grp) out.push({y:y, info:childYearInfo(y), read:r});
  }
  return out;
}
function kidNatureHTML(y){
  var x=childYearInfo(y);
  var h='<p>'+y+'년 '+x.gz+'생, <b>'+x.animal+'띠</b> — '+stTxt(x.stem)+' 위에 '+brTxt(x.branch)+'가 앉은 해입니다. 위 글자는 '+elK(x.sEl)+' 기운, 아래 글자는 '+elK(x.bEl)+' 기운이라 '+(x.sEl===x.bEl?'같은 기운이 두 겹으로 들어온 해':'서로 다른 기운이 겹쳐 쓰인 해')+'입니다.</p>';
  h+='<p>'+STEM_KID[x.stem]+' '+ANIMAL_KID[x.branch]+'</p>';
  h+='<p>'+ANIMAL_BEHAVIOR[x.branch]+'</p>';
  return h;
}
function kidShort(y){
  var x=childYearInfo(y);
  var t=x.bEl===1?'밝고 빠르게 표현하는':(x.bEl===2?'온순하고 정 많아 천천히 응답하는':(x.bEl===3?'정확하고 부지런하며 끝까지 해내는':(x.bEl===4?'생각이 깊고 조용히 파고드는':'새로 시작하고 오래 붙드는')));
  return x.animal+'띠 — '+t+' 기질';
}
/* 부모의 눈으로 본 아이 — 부모 일간과 아이 해의 위 글자·아래 글자·오행이 만나는 방식 */
function parentKidCompat(PR, y, salt){
  salt=salt||0;
  var x=childYearInfo(y);
  var g=S.tenGod(PR.dStem, x.stem), grp=S.GOD_GROUP[g];
  var rel=S.branchRel(PR.dBranch, x.branch);
  var h='<p>'+stTxt(PR.dStem)+'의 사주를 가진 부모에게 '+y+'년 '+x.gz+' 아이는 위 글자 '+stTxt(x.stem)+S.josaP(S.STEM_KO[x.stem],'이가')+' '+elK(x.sEl)+' 기운으로 <b>'+GRP_WORD[grp]+'</b> 자리에 들어옵니다. '+pickV(GRP_PARENT[grp],y+salt)+'</p>';
  h+='<p>아래 글자 '+brTxt(x.branch)+S.josaP(S.BR_KO[x.branch],'은는')+' '+elK(x.bEl)+' 기운이고, 부모의 나의 자리 '+brTxt(PR.dBranch)+S.josaP(S.BR_KO[PR.dBranch],'과와')+'는 <b>'+rel.k+'</b>입니다. '+(REL_PARENT[rel.k]||'')+'</p>';
  return h;
}
/* 아이의 해가 부모 사주에 들어와 열리는 운 — 십성·오행·조후·합충을 모두 계산 */
function luckReport(PR, y, salt){
  salt=salt||0;
  var x=childYearInfo(y), r=S.yearRead(PR,y);
  var v=Math.abs(y+salt)%2;
  var grp=r.grp;
  var bStem=MAIN_HIDDEN[x.branch], bg=S.tenGod(PR.dStem,bStem), bgrp=S.GOD_GROUP[bg];
  var rel=S.branchRel(PR.dBranch, x.branch);
  var winter=[10,11,0].indexOf(PR.mIdx%12)>=0, summer=[4,5,6].indexOf(PR.mIdx%12)>=0;
  var extras=[], warn=[];
  if(r.yong) extras.push(v? '<b>힘이 되는 기운</b>이 직접 들어와 막힌 일이 풀리는 <b>회복·안정운</b>이 함께 붙습니다':'<b>힘이 되는 기운</b>이 들어와 지친 몸과 마음이 다시 올라서는 <b>회복운</b>이 더해집니다');
  if(r.hee) extras.push(v?'도움 기운이 받쳐 주변의 제안과 후원이 매끄러워지는 <b>후원운</b>이 더해집니다':'도움 기운이 함께 들어와 사람을 통한 일이 부드러워지는 <b>인덕운</b>이 붙습니다');
  if(r.gi) warn.push(v?'<b>조심할 기운</b>이 함께 들어와 이 해에는 벌이기보다 지키는 쪽이 편합니다':'<b>조심할 기운</b>이 겹치는 해라 큰 확장은 한 해 미루는 편이 낫습니다');
  if(r.gu) warn.push(v?'해로운 기운이 겹쳐 마음이 흔들리기 쉽습니다. 중요한 결정은 하루 두고 내리세요':'해로운 기운이 함께 들어와 기대와 결과가 어긋나기 쉽습니다. 약속은 문서로 남기세요');
  if(x.sEl===PR.dayEl||x.bEl===PR.dayEl) extras.push(v?'아이의 해에 '+elK(PR.dayEl)+' 기운이 겹쳐 부모 본래의 힘이 살아나는 <b>자립운</b>이 붙습니다':'아이의 해가 부모의 기운과 같은 결로 들어와 자기 결정을 할 힘이 생기는 <b>자존운</b>이 붙습니다');
  if(x.sEl===S.deep(PR).c.leastI||x.bEl===S.deep(PR).c.leastI) extras.push(v?'평소 얇던 '+elK(S.deep(PR).c.leastI)+' 기운을 아이가 채워주는 해라, 아이 곁에서 부모가 자주 배우게 됩니다':'부모에게 얇은 '+elK(S.deep(PR).c.leastI)+' 기운이 아이를 통해 들어와, 아이가 부모의 빈자리를 채워주는 해가 됩니다');
  if(winter&&(x.sEl===1||x.bEl===1)) extras.push('겨울에 태어나 몸이 찬 사주라 불(火)이 들어온 이 해가 <b>한기를 데우는 온기운</b>으로 작용합니다');
  if(summer&&(x.sEl===4||x.sEl===3||x.bEl===4||x.bEl===3)) extras.push('여름에 태어나 열이 많은 사주라 금(金)·수(水)가 들어온 이 해가 <b>열을 식히는 서늘한 안정운</b>으로 작용합니다');
  if(rel.k==='육합'||rel.k==='삼합'||rel.k==='방합') extras.push(v?'집안이 하나로 묶여 <b>가정 화목운</b>이 살아나는 해입니다':'가족 사이가 다정해지고 집 안에 웃음이 늘어나는 <b>화목운</b>이 들어옵니다');
  if(rel.k==='충') extras.push(v?'생활의 판이 바뀌는 해라 이사·전학·자리 이동 같은 <b>변화운</b>이 함께 옵니다':'생활의 자리가 밀리는 해라 이사·이직처럼 큰 변화가 <b>변화운</b>으로 함께 옵니다');
  if(r.isGong) warn.push(v?'이 해의 글자가 공망이라 문서·약속이 늦어지기 쉬우니 말보다 기록으로 남기세요':'이 해에는 약속과 문서가 뒤로 밀리기 쉬워, 구두 약속은 글로 남겨야 합니다');
  if(r.tone==='open') extras.push(v?'한 해의 문이 열리는 해라 미뤄둔 일을 꺼내기 좋습니다':'문이 열려 있는 해라 미뤄둔 결정을 이 해 안에 끝내면 남습니다');
  if(r.tone==='hold') warn.push(v?'버티는 해라 새로 벌이기보다 기존 것을 다지는 쪽이 남습니다':'지키는 해라 새로운 시작은 다음 해로 미루고 기존 것을 다듬으세요');
  return {grp:grp, bgrp:bgrp, rel:rel, read:r, x:x,
    primary:FORTUNE_TITLE[grp], second:FORTUNE_TITLE[bgrp], extras:extras, warn:warn,
    score:luckScore(PR,y)};
}
function luckScore(PR,y,salt){ salt=salt||0;
  var r=S.yearRead(PR,y), x=childYearInfo(y), sc=0;
  sc+=({'재성':2,'관성':2,'식상':1.5,'인성':1.5,'비겁':1.2})[r.grp]||1;
  if(r.yong) sc+=2.2; if(r.hee) sc+=1; if(r.gi) sc-=1.5; if(r.gu) sc-=1;
  if(r.tone==='open') sc+=1; else if(r.tone==='hold') sc-=1;
  var rel=S.branchRel(PR.dBranch, x.branch).k;
  if(rel==='육합'||rel==='삼합') sc+=1.2; if(rel==='충') sc-=1;
  return sc;
}
function luckHTML(PR,y,who,label){
  var salt=who==='dad'?1:0;
  var L=luckReport(PR,y,salt), x=L.x, r=L.read;
  var pn=label||(who==='dad'?'아빠':'엄마');
  var h='<p>'+pn+'의 사주에서 '+y+'년 '+x.gz+' '+x.animal+'띠 아이는 위 글자 '+stTxt(x.stem)+S.josaP(S.STEM_KO[x.stem],'이가')+' '+elK(x.sEl)+' 기운으로 <b>'+GRP_WORD[L.grp]+'</b> 자리에 들어옵니다. '+pickV(FORTUNE_HOW[L.grp],y+salt)+'</p>';
  if(L.bgrp===L.grp) h+='<p>아래 글자 '+brTxt(x.branch)+'도 '+elK(x.bEl)+' 기운으로 같은 자리를 한 겹 더 받쳐, <b>'+L.primary+'</b>이 더 또렷하게 열립니다.</p>';
  else h+='<p>아래 글자 '+brTxt(x.branch)+'의 주된 기운은 '+elK(x.bEl)+' 기운이고, 부모의 중심 글자 '+stTxt(PR.dStem)+'에게는 <b>'+GRP_WORD[L.bgrp]+'</b>으로 작용해 <b>'+L.second+'</b>도 함께 열립니다.</p>';
  var all=L.extras.slice();
  function dotEnd(t){ return /[.!?]$/.test(t)?t:t+'.'; }
  var ex=all.map(dotEnd).join(' ');
  h+='<p>'+(all.length?('그래서 이 아이가 태어나는 '+y+'년에는 '+ex):'필요한 기운과 조심할 기운이 크게 겹치지 않아, 무엇을 심느냐가 그대로 남는 해입니다.')+(L.warn.length?' 다만 '+L.warn.map(dotEnd).join(' '):'')+'</p>';
  h+='<p>'+pn+'가 이 아이에게 해주면 좋은 것 — '+pickV(TREAT[L.grp],y+salt)+'</p>';
  return h;
}

/* ---------------- 임신운 ---------------- */
function pg1(R,c,input,name){
  var star=starOf(input), info=childStarYears(R,input), pc=partnerChart(input);
  var y0=minChildYear(R);
  var h=S.punchBox(R,'baby',input)+S.layerBlock(R)+C.facts(R);
  h+='<p>아이가 들어오는 문은 <b>'+starName(input)+'</b>이 한 해의 기운으로 서는 때입니다. '+(info.length
    ? '앞으로 6년 중 <b>'+info.map(function(o){return o.y+'년';}).join(', ')+'</b>이 그 문에 해당합니다.'
    : '앞으로 6년에는 자녀의 문이 뚜렷하게 서지 않습니다. 이때는 해보다 <b>몸과 생활의 조건</b>이 중요합니다.')+'</p>';
  h+='<p style="font-size:13px;color:#8F867A">참고 — 전통 명리에서 자녀의 기운은 <b>남성은 관성, 여성은 식상</b>으로 봅니다. 그래서 부부가 각자 사주를 넣으면 “아이가 들어오는 해”가 서로 다르게 나올 수 있습니다. 두 사람 중 한쪽의 문만 열려도 아이는 옵니다.</p>';
  var rl1=rolesOf(input);
  /* v99 · 5열 표는 좁은 화면에서 챕터 밖으로 넘치지 않게 압축 배치(.tbl-5c) */
  h+='<table class="tbl tbl-5c"><tr><th>해</th><th>띠 · 글자</th><th>'+rl1.me+'에게 열리는 운</th><th>'+rl1.other+'에게 열리는 운</th><th>문</th></tr>';
  for(var i=0;i<6;i++){
    var y=y0+i, x=childYearInfo(y), r=S.yearRead(R,y);
    var isStar=(r.grp===star);
    var mL=FORTUNE_TITLE[r.grp];
    var dTxt='—';
    if(pc){ var dr=S.yearRead(pc.R,y); dTxt=FORTUNE_TITLE[dr.grp]; }
    h+='<tr><td><b>'+y+'</b></td><td>'+x.animal+'띠 · '+x.gz+'</td><td style="font-size:12px">'+mL+'</td><td style="font-size:12px">'+dTxt+'</td><td style="font-size:12px">'+(isStar?'<b style="color:#1F3A5F">문이 열리는 해</b>':'준비의 해')+'</td></tr>';
  }
  h+='</table>';
  h+='<p>'+(info.length?info.map(function(o){var x=childYearInfo(o.y);return '<b>'+o.y+'년 '+x.gz+' '+x.animal+'띠</b>';}).join('과 ')+(info.length>1?' 중 어느 해에 아이가 들어오느냐에 따라 ':(info.length===1?'에 아이가 들어오면 ':''))+'<b>아이의 기질도, 부모와의 인연도, 부모에게 열리는 운도</b> 달라집니다. 그래서 아래에서 해마다 따로 풀어드립니다.':'이 사주는 해가 문을 열 때까지 몸과 생활의 기반을 먼저 세워두는 쪽이 맞습니다.')+'</p>';
  var ms12=starMonths(R,input,12);
  h+='<p>'+(ms12.length?('달까지 좁히면 앞으로 12개월 중 <b>'+ms12.map(function(o){return o.y+'.'+n2(o.m);}).join(', ')+'</b>이 '+starName(input)+'이 도는 달입니다. 이 달들은 몸의 컨디션을 가장 잘 만들어두면 좋습니다.'):'앞으로 12개월에는 자녀의 문이 도는 달이 뚜렷하지 않습니다. 이때는 달보다 몸의 주기를 먼저 안정시키세요.')+'</p>';
  h+='<p>아이를 맞는 시계로 보면 지금은 <b>'+R.daeun[R.curDaeun].from+'~'+R.daeun[R.curDaeun].to+'세 · '+S.tenGod(R.dStem,R.daeun[R.curDaeun].idx%10)+'</b> 구간입니다. '+(S.GOD_GROUP[S.tenGod(R.dStem,R.daeun[R.curDaeun].idx%10)]===star?'대운이 자녀성을 데리고 있는 10년이라 세운이 두드리는 해가 더 또렷합니다.':'대운에는 자녀성이 없어, 세운이 오는 해에 몸을 미리 세워두는 쪽이 효율적입니다.')+'</p>';
  return h+K('한 줄','시기는 <b>문</b>이고, 준비는 <b>몸</b>입니다. 문이 열리는 해에 몸이 준비되어 있어야 합니다.');
}
function pg2(R,c,input,name){
  var x=waterFire(R);
  var h='<p>'+wfText(R)+'</p>';
  h+='<div class="elbar"><i style="width:'+Math.max(8,x.fp)+'%;background:'+S.EL_COLOR[1]+'"></i><i style="width:'+Math.max(8,x.wp)+'%;background:'+S.EL_COLOR[4]+'"></i></div>';
  h+='<div class="el5"><span><i style="background:'+S.EL_COLOR[1]+'"></i>화(火) '+x.f+'</span><span><i style="background:'+S.EL_COLOR[4]+'"></i>수(水) '+x.w+'</span></div>';
  h+=H('몸에서 먼저 나타나는 신호')+'<p>가장 얇은 기운은 '+elB(c.leastI)+'입니다. 임신을 준비하는 동안에는 이 기운이 먼저 피로를 알립니다. 그 자리가 조이면 일정을 줄이라는 신호로 읽으세요.</p>';
  h+=H('이 사주의 계절')+'<p>'+S.SEASON_RHYTHM[c.leastI][0]+'에 몸이 먼저 반응하고, '+S.SEASON_RHYTHM[c.leastI][1]+' 아이를 맞는 준비는 <b>계절의 리듬</b>을 먼저 읽는 데서 시작됩니다. 몸이 이미 편한 계절에 무리를 몰아넣으면 아이의 문도 늦게 열립니다.</p>';
  return h+K('한 줄','물과 불의 균형은 <b>잠과 식사</b>에서 먼저 잡힙니다. 약보다 순서가 먼저입니다.');
}
function pg3(R,c,input,name){
  var pc=partnerChart(input),h='';
  if(pc){
    var x=waterFire(R), y=waterFire(pc.R);
    h+='<p>부부의 물·불 균형을 나란히 놓았습니다. 이 사주는 화 '+x.f+' · 수 '+x.w+', 상대는 화 '+y.f+' · 수 '+y.w+'입니다.</p>';
    h+='<p>'+(x.f>y.f?'이 사주가 상대보다 <b>열이 많은 쪽</b>입니다. 준비 기간에는 이 사주가 먼저 몸을 식히고, 상대가 생활의 리듬을 받쳐주는 쪽이 좋습니다.':(y.f>x.f?'상대가 이 사주보다 <b>열이 많은 쪽</b>입니다. 상대의 일정이 과열되면 두 사람 모두 지칩니다. 상대가 쉬는 시간을 먼저 확보하세요.':'두 사람의 열이 비슷합니다. 함께 과열되거나 함께 가라앉기 쉬우니, <b>한 사람이 리듬을 잡는 역할</b>을 정해두세요.'))+'</p>';
    h+=H('부부의 합')+'<p>두 사람의 일지 관계는 <b>'+S.branchRel(R.dBranch,pc.R.dBranch).k+'</b>입니다. '+S.branchRel(R.dBranch,pc.R.dBranch).t+'</p>';
    h+=H('역할을 나누는 법')+'<p>이 사주는 <b>'+c.topGrp+'</b>이 중심이라 준비 과정에서 혼자 다 감당하려는 습관이 나옵니다. 검사·일정·식사 중 하나는 상대에게 맡기세요. 맡기는 것이 이 사주에게는 가장 어려운 준비입니다.</p>';
  } else {
    h+='<p>상대의 생년월일을 넣으면 두 사람의 물·불 균형과 일지 관계까지 함께 볼 수 있습니다. 지금은 이 사주 혼자서 준비할 때의 결을 정리합니다.</p>';
    h+=H('이 사주가 준비 과정에서 무너지는 지점')+'<p>'+S.DM_DEEP[R.dStem].drain+' 그래서 준비 기간에는 <b>혼자 결정하지 않는 규칙</b>이 필요합니다.</p>';
    h+=H('파트너에게 부탁할 것')+UL(['검사 일정 함께 다니기','잠드는 시간 함께 맞추기','식사 한 끼는 함께 먹기']);
  }
  return h+K('한 줄','임신 준비는 <b>두 사람의 생활</b>을 먼저 맞추는 일입니다.');
}
function pg4(R,c,input,name){
  var h=H('비워두면 좋은 달')+'<p>'+risky(R,c,12,'birth')+'</p>';
  h+='<p>특히 이 사주는 '+elB(c.leastI)+'이 얇아, '+S.SEASON_RHYTHM[c.leastI][0]+'에 몸이 먼저 지칩니다. '+S.SEASON_RHYTHM[c.leastI][1]+' 이 시기에는 일정을 비워두세요.</p>';
  h+=H('그 달에 할 일')+UL(['큰 일정·이사·여행을 잡지 않기','잠과 식사를 먼저 고정하기','몸의 신호를 기록하기 — 이 사주는 참다가 한 번에 지칩니다']);
  h+=H('피하면 좋은 것')+'<p>일지와 충하는 달의 <b>무리한 일정</b>입니다. 충은 사건이 아니라 <b>변동</b>을 뜻합니다. 변동이 큰 달에 몸의 계획까지 겹치면 회복이 늦어집니다.</p>';
  return h+K('한 줄','몸의 달력은 <b>비워두는 것</b>으로 만들어집니다.');
}
function pg5(R,c,input,name){
  var dd=S.deep(R), y=c.yongEl;
  var h=H('아이에게 물려주는 것')+'<p>아이는 부모의 오행을 반씩 닮습니다. 이 사주는 <b>'+elK(dd.yong)+'</b>이 필요하고 <b>'+elK(c.mostI)+'</b>이 넘치는 부모라, 아이에게는 '+GRP_WORD[(function(){var d=dd.yong; return d===R.dayEl?'비겁':(d===starElOf(R,input)?'식상':(d===S.mod(R.dayEl+2,5)?'재성':(d===S.mod(R.dayEl+3,5)?'관성':'인성')));})()]+'이 아이 기질의 바탕으로 특히 또렷하게 나타날 수 있습니다.</p>';
  h+='<p>넘치는 쪽은 '+elK(c.mostI)+' — 이 기운이 아이에게 그대로 가면 아이가 부모처럼 같은 자리에서 먼저 지칩니다. 그래서 이 사주가 아이에게 가르칠 가장 좋은 것은 <b>스스로 멈추는 법</b>입니다. 부모인 이 사주가 먼저 멈추는 모습을 보여줄 때 아이가 그걸 배웁니다.</p>';
  h+=H('준비의 순서')+'<p>첫째, 아이가 들어오는 해(아래의 띠 풀이)를 가족이 같이 읽어둡니다. 둘째, 아이가 들어올 해의 <b>조심할 달</b>은 큰 일정을 비워둡니다. 셋째, 배우자와 <b>역할을 하나씩</b> 나눠 둡니다. 이 세 가지가 몸보다 먼저입니다.</p>';
  h+='<table class="tbl"><tr><th>단계</th><th>무엇을</th><th>왜</th></tr>'+
     '<tr><td>1</td><td>아이가 들어오는 해와 띠를 가족이 같이 확인</td><td>아이의 기질과 부모에게 열리는 운이 해마다 다릅니다</td></tr>'+
     '<tr><td>2</td><td>문이 열리는 달에 일정을 비우기</td><td>변동이 큰 달에 계획이 겹치면 회복이 늦어집니다</td></tr>'+
     '<tr><td>3</td><td>배우자와 역할 하나씩 맡기</td><td>이 사주는 혼자 감당하려는 습관이 가장 큰 걸림돌입니다</td></tr>'+
     '<tr><td>4</td><td>한 달에 한 번 가족이 모여 그달의 컨디션 나누기</td><td>이 사주는 생각이 쌓이면 몸이 먼저 굳습니다</td></tr></table>';
  h+=H('이 사주가 놓치는 것')+'<p>영양제와 검사는 잘 챙기면서 <b>배우자와의 대화와 쉼</b>은 뒤로 미룹니다. 순서를 바꾸면 같은 노력이 두 배로 남습니다.</p>';
  return h+K('한 줄','준비는 <b>한 달</b>이면 충분합니다. 대신 매일 같은 시간에 하세요.');
}
function pg6(R,c,input,name){
  var h=H('명리와 의학의 경계')+'<p>사주는 <b>몸의 리듬과 시기</b>를 보여줄 뿐, 임신 가능성이나 건강을 진단하지 않습니다. 실제 계획은 산부인과 상담과 검사 결과를 먼저 두세요.</p>';
  h+=H('사주가 도울 수 있는 것')+UL(['준비 기간의 생활 순서를 정하는 일','부부의 역할을 나누는 일','불안이 커지는 달을 미리 알고 일정을 비워두는 일']);
  h+=H('이 사주에게 특히')+'<p>이 사주는 <b>'+S.GOD_KEY[c.topGodInGrp]+'</b>이 강해 혼자 결론을 내리려는 경향이 있습니다. 검사 결과를 혼자 해석하지 말고, 반드시 의료진에게 확인하세요.</p>';
  return h+K('한 줄','사주는 <b>준비의 순서</b>를 알려주고, 의학은 <b>사실</b>을 알려줍니다.');
}
function pg7(R,c,input,name){
  return window.CM.block(R,'birth',12,'앞으로 12개월, 몸과 생활의 흐름입니다.')+
    K('한 줄','몸의 계획은 합의 달에, 결정은 충의 달을 피해서.');
}

/* ---------------- v91 · 아이가 들어오는 해의 띠 ---------------- */
function zc1(R,c,input,name){
  var list=childYearList(R,input);
  var h='<p>아이가 들어오는 해는 해마다 띠가 다릅니다. 같은 부모 밑에서도 <b>2026년은 말띠, 2027년은 양띠, 2028년은 원숭이띠</b>처럼 해의 글자가 아이의 타고난 기질을 정합니다. 여기서는 이 사주의 자녀성(아이가 들어오는 문)이 서는 해들의 띠를 하나씩 풀어봅니다.</p>';
  if(!list.length){
    h+='<p>앞으로 6년 안에는 자녀의 문이 뚜렷하게 서는 해가 없습니다. 이때 아이의 띠는 해보다 <b>부모의 대운</b>이 데려오는 결로 봅니다. 지금 대운은 '+S.tenGod(R.dStem,R.daeun[R.curDaeun].idx%10)+' — '+(S.GOD_GROUP[S.tenGod(R.dStem,R.daeun[R.curDaeun].idx%10)]==='식상'||S.GOD_GROUP[S.tenGod(R.dStem,R.daeun[R.curDaeun].idx%10)]==='관성'?'그 대운 안에서 세운이 받쳐주는 해가 실질적인 창입니다.':'세운이 문을 두드리는 해를 놓치지 않는 쪽이 맞습니다.')+'</p>';
    return h+K('한 줄','아이의 띠는 <b>해가 정하고</b>, 그 띠를 받아들이는 준비는 부모가 합니다.');
  }
  list.forEach(function(o,i){
    h+=H(o.y+'년 '+o.info.gz+' — '+o.info.animal+'띠');
    h+=kidNatureHTML(o.y);
    h+='<p>이 해가 이 사주에게 자녀의 문을 여는 이유 — '+stTxt(o.info.stem)+S.josaP(S.STEM_KO[o.info.stem],'은는')+' '+elK(o.info.sEl)+' 기운으로 “'+S.GOD_KEY[o.read.g]+'”이라는 결을 만들고, 그 결이 “'+S.GOD_KEY[c.topGodInGrp]+'”을 가진 부모의 사주 위에 내려앉기 때문입니다.</p>';
  });
  if(list.length>=2){
    var a=list[0], b=list[1];
    var xa=childYearInfo(a.y), xb=childYearInfo(b.y);
    h+=H('두 해를 견줘 보면 — '+xa.animal+'띠 vs '+xb.animal+'띠');
    h+='<p><b>'+a.y+'년 '+xa.gz+' '+xa.animal+'띠</b>는 '+STEM_KID_SHORT[xa.stem]+' 아이입니다. <b>'+b.y+'년 '+xb.gz+' '+xb.animal+'띠</b>는 '+STEM_KID_SHORT[xb.stem]+' 아이로, 두 해의 기질이 이렇게 갈립니다.</p>';
    h+='<p>그래서 '+a.y+'년생은 '+(xa.bEl===1?'감정 표현이 밝고 빠르게 밖으로 나오는 아이':'자기 속도를 지키며 차분하게 쌓아가는 아이')+', '+b.y+'년생은 '+(xb.bEl===2?'먹이고 챙기고 품는 반복을 좋아하는 아이':'생각을 오래 곱씹고 완성도를 좇는 아이')+'로 자라기 쉽습니다. 두 해 모두 이 사주에게 열린 문이지만, <b>아이를 대하는 방식</b>은 달라야 합니다.</p>';
  }
  return h+K('한 줄','같은 부모라도 해마다 아이의 <b>타고난 결</b>이 다릅니다. 그 결을 먼저 알아야 아이를 재단하지 않게 됩니다.');
}
function rolesOf(input){ var me=(input&&input.gender==='m')?'아빠':'엄마'; return {me:me, other:(me==='엄마'?'아빠':'엄마')}; }
function zc2(R,c,input,name){
  var rl=rolesOf(input), me=rl.me, list=childYearList(R,input);
  var h='<p>'+me+'의 중심 글자 '+stTxt(R.dStem)+S.josaP(S.STEM_KO[R.dStem],'과와')+' 나의 자리 '+brTxt(R.dBranch)+'를 기준으로, 아이가 들어오는 해의 띠가 <b>'+me+'와 어떤 인연</b>을 맺는지 봅니다. 같은 아이도 해의 글자에 따라 '+me+'에게 받는 느낌이 달라집니다.</p>';
  if(!list.length){ h+='<p>자녀의 문이 서는 해가 뚜렷하지 않아 이 장은 대운이 문을 여는 때에 다시 읽으세요. 지금은 '+me+'의 중심 글자 '+stTxt(R.dStem)+S.josaP(S.STEM_KO[R.dStem],'과와')+' 자녀성 '+elB(starElOf(R,input))+'의 관계부터 기억해 두면 됩니다.</p>'; return h+K('한 줄',me+'와 아이의 인연은 <b>해의 글자</b>가 들어올 때마다 다른 얼굴로 옵니다.'); }
  list.forEach(function(o){
    h+=H(o.y+'년 '+o.info.animal+'띠 — '+me+'와의 인연');
    h+=parentKidCompat(R,o.y);
  });
  return h+K('한 줄','해의 띠가 다르면 <b>'+me+'와 아이가 붙는 방식</b>도 달라집니다. 그 결을 알면 같은 아이도 다르게 대하게 됩니다.');
}
function zc3(R,c,input,name){
  var rl=rolesOf(input), me=rl.me, other=rl.other;
  var pc=partnerChart(input), list=childYearList(R,input);
  var h='<p>'+other+'의 중심 글자와 나의 자리를 기준으로, 아이가 들어오는 해의 띠가 <b>'+other+'와 어떤 인연</b>을 맺는지 봅니다. '+other+'의 반응 속도가 아이에게 오래 남습니다.</p>';
  if(!pc){ h+='<p>'+other+'의 생년월일을 넣으면 해마다 아이의 띠와 '+other+'의 사주가 만나는 자리까지 실제 글자로 계산합니다. 지금은 '+me+'의 사주로 보는 '+other+'의 자리부터 봅니다 — 이 사주에게 '+other+'는 <b>'+(c.grp['관성']>=3?'기준을 세우는 사람':(c.grp['재성']>=3?'생활을 책임지는 사람':'같이 놀아주는 사람'))+'</b>으로 기억되기 쉽습니다.</p>'; return h+K('한 줄',other+'의 궁합은 <b>같이 있는 시간의 밀도</b>로 결정됩니다.'); }
  if(!list.length){ h+='<p>자녀의 문이 서는 해가 뚜렷하지 않아 이 장은 대운이 문을 여는 때에 다시 읽으세요.</p>'; return h+K('한 줄',other+'의 궁합은 <b>같이 있는 시간의 밀도</b>로 결정됩니다.'); }
  list.forEach(function(o){
    h+=H(o.y+'년 '+o.info.animal+'띠 — '+other+'와의 인연');
    h+=parentKidCompat(pc.R,o.y,1);
  });
  return h+K('한 줄',other+'와 아이의 인연은 <b>해의 글자</b>가 들어올 때마다 다른 방식으로 열립니다.');
}
function zc4(R,c,input,name){
  var rl=rolesOf(input), me=rl.me, list=childYearList(R,input);
  var h='<p>아이가 태어나는 해에는 그 해의 글자가 '+me+'의 사주에 들어와 <b>특정 운을 먼저 열어 줍니다</b>. 같은 아이를 낳아도 해에 따라 '+me+'에게 열리는 운의 종류가 달라집니다. 아래는 재물·자산, 사업, 직장·승진·명예, 문서·집, 귀인·화목, 회복·안정까지 사주 계산으로 뽑은 결과입니다.</p>';
  if(!list.length){ h+='<p>자녀의 문이 서는 해가 뚜렷하지 않아 이 장은 대운이 문을 여는 때에 다시 읽으세요.</p>'; return h+K('한 줄','아이의 해는 '+me+'의 사주에 <b>새 운</b>을 데려오는 해입니다.'); }
  list.forEach(function(o){
    var L=luckReport(R,o.y);
    h+=H(o.y+'년 '+o.info.animal+'띠가 오면 — '+me+'에게 열리는 운');
    h+=luckHTML(R,o.y,'self',me);
    h+='<p>한 줄 정리 — 이 해에는 <b>'+L.primary+'</b>'+(L.second!==L.primary?'과 <b>'+L.second+'</b>':'')+'이 먼저 열립니다.</p>';
  });
  if(list.length>=2){
    var s=list.map(function(o){return {y:o.y, s:luckScore(R,o.y), L:luckReport(R,o.y)};}).sort(function(a,b){return b.s-a.s;});
    h+=H(me+'에게 어떤 해가 더 유리한가');
    var sameM=s[0].L.primary===s[1].L.primary;
    h+='<p>점수로 견주면 <b>'+s[0].y+'년 '+childYearInfo(s[0].y).animal+'띠</b>('+s[0].L.primary+')가 이 사주의 '+me+'에게 더 넓게 열립니다. '+(s[1]?(sameM?'두 해 모두 '+s[0].L.primary+'이 먼저 열리지만, '+s[1].y+'년에는 '+s[1].L.second+'이 함께 붙어 결이 한 겹 더 넓습니다.':'반면 <b>'+s[1].y+'년 '+childYearInfo(s[1].y).animal+'띠</b>는 '+s[1].L.primary+' 쪽으로 결이 다르니, 어느 해에 아이를 맞느냐에 따라 준비해야 할 것도 달라집니다.'):'')+'</p>';
  }
  return h+K('한 줄','아이의 해가 들어오면 '+me+'의 사주에서 <b>먼저 열리는 문</b>이 정해집니다.');
}
function zc5(R,c,input,name){
  var rl=rolesOf(input), me=rl.me, other=rl.other;
  var pc=partnerChart(input), list=childYearList(R,input);
  var h='<p>같은 해라도 '+other+'의 사주에는 다른 운이 열립니다. '+other+'의 중심 글자와 나의 자리를 기준으로, 아이가 들어오는 해마다 <b>'+other+'에게 열리는 운</b>을 봅니다.</p>';
  if(!pc){ h+='<p>'+other+'의 생년월일을 넣으면 해마다 '+other+'에게 열리는 운(재물·자산, 사업, 직장·승진, 문서·집, 귀인·화목, 회복·안정)을 실제 글자로 계산합니다. 지금은 '+me+'의 사주로 보는 '+other+'의 자리부터 봅니다.</p>'; return h+K('한 줄',other+'에게 열리는 운은 <b>'+other+'의 사주</b>로만 정확히 읽힙니다.'); }
  if(!list.length){ h+='<p>자녀의 문이 서는 해가 뚜렷하지 않아 이 장은 대운이 문을 여는 때에 다시 읽으세요.</p>'; return h+K('한 줄',other+'에게 열리는 운은 <b>'+other+'의 사주</b>로만 정확히 읽힙니다.'); }
  list.forEach(function(o){
    var L=luckReport(pc.R,o.y,1);
    h+=H(o.y+'년 '+o.info.animal+'띠가 오면 — '+other+'에게 열리는 운');
    h+=luckHTML(pc.R,o.y,'dad',other);
    h+='<p>한 줄 정리 — 이 해에는 <b>'+L.primary+'</b>'+(L.second!==L.primary?'과 <b>'+L.second+'</b>':'')+'이 먼저 열립니다.</p>';
  });
  if(list.length>=2){
    var s=list.map(function(o){return {y:o.y, s:luckScore(pc.R,o.y,1), L:luckReport(pc.R,o.y,1)};}).sort(function(a,b){return b.s-a.s;});
    h+=H(other+'에게 어떤 해가 더 유리한가');
    var sameD=s[0].L.primary===s[1].L.primary;
    h+='<p>점수로 견주면 <b>'+s[0].y+'년 '+childYearInfo(s[0].y).animal+'띠</b>('+s[0].L.primary+')가 '+other+'에게 더 넓게 열립니다. '+(s[1]?(sameD?'두 해 모두 '+s[0].L.primary+'이 먼저 열리지만, '+s[1].y+'년에는 '+s[1].L.second+'이 함께 붙어 결이 한 겹 더 넓습니다.':'<b>'+s[1].y+'년 '+childYearInfo(s[1].y).animal+'띠</b>는 '+s[1].L.primary+' 쪽으로 결이 다릅니다.'):'')+'</p>';
  }
  return h+K('한 줄','아이의 해가 들어오면 '+other+'의 사주에서 <b>먼저 열리는 문</b>이 정해집니다.');
}
function zc6(R,c,input,name){
  var rl=rolesOf(input), me=rl.me, other=rl.other;
  var list=childYearList(R,input), pc=partnerChart(input);
  var h='<p>아이가 들어오는 해가 둘 이상이면 가족은 고민이 생깁니다. “어느 해가 우리에게 더 맞을까.” 여기서는 해마다 '+me+'·'+other+'에게 열리는 운과 아이의 기질을 나란히 놓고 <b>준비할 것</b>을 정리합니다.</p>';
  if(!list.length){ h+='<p>자녀의 문이 서는 해가 뚜렷하지 않습니다. 이때는 해를 고르기보다 몸과 생활의 조건을 먼저 세우는 쪽이 맞습니다.</p>'; return h+K('한 줄','해는 고르는 것이 아니라 <b>맞이하는 것</b>입니다. 준비가 된 쪽으로 문이 열립니다.'); }
  h+='<table class="tbl"><tr><th>해</th><th>띠</th><th>아이 기질 한 줄</th><th>'+me+'에게</th><th>'+other+'에게</th></tr>';
  list.forEach(function(o){
    var Lm=luckReport(R,o.y), Ld=pc?luckReport(pc.R,o.y,1):null, x=o.info;
    h+='<tr><td><b>'+o.y+'</b></td><td>'+x.animal+'띠<br><span style="font-size:11px">'+x.gz+'</span></td><td style="font-size:12px">'+ANIMAL_KID[x.branch].replace(/^.*?띠는 /,'')+'</td><td style="font-size:12px">'+Lm.primary+'</td><td style="font-size:12px">'+(Ld?Ld.primary:'—')+'</td></tr>';
  });
  h+='</table>';
  list.forEach(function(o){
    var Lm=luckReport(R,o.y), Ld=pc?luckReport(pc.R,o.y,1):null;
    h+='<p><b>'+o.y+'년 '+o.info.animal+'띠</b> — '+me+'에게는 '+Lm.primary+(Lm.second!==Lm.primary?'·'+Lm.second:'')+(Ld?'이, '+other+'에게는 '+Ld.primary+(Ld.second!==Ld.primary?'·'+Ld.second:''):'이 열립니다')+'. '+(Lm.extras.length?me+' 쪽에서 '+Lm.extras[0].replace(/<[^>]+>/g,'')+'.':'')+(Lm.warn.length?' 다만 '+Lm.warn[0].replace(/<[^>]+>/g,'')+'.':'')+'</p>';
  });
  return h+K('한 줄','어느 해든 <b>부모가 아이에게 무엇을 해줄 수 있는지</b>가 먼저입니다. 해보다 준비가 아이를 맞이합니다.');
}

/* ---------------- 태교 · 출산 ---------------- */
function tg1(R,c,input,name){
  var sik=starElOf(R,input);
  var list=childYearList(R,input);
  var h=H('배 속 아이의 결')+'<p>이 사주에서 아이의 자리는 '+elB(sik)+'입니다. 배 속에서 먼저 받는 기운이 <b>'+S.elTxt(sik)+'</b>이라, 태어난 뒤 그 결이 아이의 첫 성격이 됩니다.</p>';
  h+=H('태교의 방향')+'<p>이 사주는 <b>'+S.elTxt(sik)+'</b>의 결을 배 속에서 먼저 받습니다. 그래서 태교도 그 결에 맞는 <b>말과 분위기</b>가 재료가 됩니다 — '+EL_TEACH[sik]+'</p>';
  if(list.length) h+='<p>아이가 들어오는 해의 띠를 미리 알고 태교에 넣어보세요. '+list.map(function(o){return '<b>'+o.y+'년 '+o.info.animal+'띠</b>';}).join('과 ')+' — 해의 글자가 달라 아이가 받는 기운도 달라집니다.</p>';
  if(input&&input.gender==='m'){
    h+=H('아빠의 마음')+'<p>준비하는 동안 가장 얇은 기운인 '+elB(c.leastI)+'이 먼저 지칩니다. 그 기운이 조이면 일정을 줄이라는 신호로 읽으세요. 아빠 사주는 배우자가 몸을 먼저 데울 수 있도록 <b>집안 일정을 하나 비워주는 쪽</b>이 맞습니다.</p>';
    return h+K('한 줄','태교는 <b>부부의 리듬</b>입니다. 함께 같은 시간에 같은 것을 반복하세요.');
  }
  h+=H('엄마의 마음')+'<p>준비하는 동안 가장 얇은 기운인 '+elB(c.leastI)+'이 먼저 지칩니다. 그 기운이 조이면 일정을 줄이라는 신호로 읽으세요. 이 사주는 결정을 미루고 몸을 먼저 데우세요.</p>';
  return h+K('한 줄','태교는 <b>엄마의 리듬</b>입니다. 완벽한 것보다 같은 시간에 같은 것을 반복하세요.');
}
var EL_TEACH=[
 '나무(木)의 결은 자라남입니다. 같은 이야기를 반복해 읽어주고, 초록색이 보이는 산책을 함께하는 것이 태교가 됩니다.',
 '불(火)의 결은 드러냄입니다. 엄마가 웃는 소리를 자주 들려주고, 따뜻한 노래를 불러주는 것이 태교가 됩니다.',
 '흙(土)의 결은 품음입니다. 규칙적인 식사와 잠, 그리고 배를 쓰다듬는 반복된 인사가 태교가 됩니다.',
 '쇠(金)의 결은 맺음입니다. 정돈된 공간과 분명한 말투, 하루 끝을 조용히 정리하는 습관이 태교가 됩니다.',
 '물(水)의 결은 스며듦입니다. 조용한 음악과 느린 호흡, 엄마가 혼자 쉬는 시간을 지키는 것이 태교가 됩니다.'
];
function tg2(R,c,input,name){
  var isDad=(input&&input.gender==='m');
  var sm=starMonths(R,input,12);
  var h=H(isDad?'함께 비워둘 달':'몸이 문을 여는 달')+'<p>출산 시기는 아이의 사주가 정합니다. '+(isDad?'아빠 사주에서는 자녀의 기운(관성)이 도는 달을 <b>함께 비워둘 달</b>로 봅니다. 배우자(엄마) 사주의 출산 달은 배우자 리포트에서 정확히 나옵니다. ':'엄마 사주에서는 <b>몸이 문을 여는 달</b>을 봅니다. ')+(sm.length?('앞으로 12개월 중 <b>'+sm.map(function(o){return o.y+'.'+n2(o.m);}).join(', ')+'</b>이 그 문에 가깝습니다.'):'앞으로 12개월에는 그 문이 뚜렷하지 않아, 아이의 사주와 병원 일정을 먼저 보세요.')+'</p>';
  h+=H(isDad?'출산 때 아빠가 챙길 것':'이 사주가 출산에서 조심할 것')+'<p>이 사주는 <b>'+S.elTxt(c.leastI)+'</b>이 얇아 회복이 느린 쪽입니다. 그 기운이 먼저 피로를 알립니다. '+(isDad?'출산 전에 산후 한 달의 <b>회복 계획</b>을 배우자와 함께 세우고, 아빠가 맡을 일을 미리 적어두세요.':'출산 전에 <b>회복 계획</b>을 먼저 세우세요.')+'</p>';
  h+=H('준비물보다 중요한 것')+UL(['조리된 식사 한 끼를 도와줄 사람','산후 2주 동안의 수면 확보','아이와 엄마의 일정을 대신 기억해줄 사람']);
  return h+K('한 줄','출산은 <b>한나절</b>이지만 회복은 <b>한 달</b>입니다.');
}
function tg3(R,c,input,name){
  var isDad=(input&&input.gender==='m');
  if(isDad){
    var h=H('산후 회복 — 아빠가 도울 것')+'<p>산후에는 배우자 몸에서 '+elB(c.leastI)+'이 더 얇아집니다. 이 기운은 타고난 것이 아니라 <b>재료가 적게 들어온 것</b>이라, 곁에서 일부러 채워주면 회복이 빨라집니다. 아빠 사주는 <b>쉬게 하는 쪽</b>을 맡을 때 가장 큰 도움이 됩니다.</p>';
    h+=H('곁에서 돕는 순서')+UL(['<b>1~2주</b> — 밤 수유와 집안 일을 먼저 가져가고, 배우자는 몸을 데우고 움직임을 최소로 하게 합니다.','<b>3~4주</b> — 짧은 산책을 같이 하도록 시간을 내주세요.','<b>2개월</b> — 배우자의 잠의 리듬을 되찾을 수 있게 주말 한나절을 통으로 비워두세요.']);
    h+=H('마음의 회복')+'<p>이 사주는 <b>'+S.GOD_KEY[c.topGodInGrp]+'</b>이 강해 혼자 다 챙기려 합니다. “내가 할게”를 먼저 말하는 연습이 배우자의 회복을 돕습니다.</p>';
    return h+K('한 줄','산후 회복은 <b>잠</b>과 <b>온기</b>에서 옵니다. 아빠의 몫은 배우자가 쉬게 만드는 것입니다.');
  }
  var h=H('산후 회복의 결')+'<p>산후에는 '+elB(c.leastI)+'이 더 얇아집니다. 이 기운은 타고난 것이 아니라 <b>재료가 적게 들어온 것</b>이라, 일부러 채워주면 회복이 빨라집니다.</p>';
  h+=H('회복의 순서')+UL(['<b>1~2주</b> — 몸을 데우고 움직임을 최소로. 도움을 받는 것부터 시작하세요.','<b>3~4주</b> — 짧은 산책부터. 이 사주는 리듬이 생기면 빨리 회복됩니다.','<b>2개월</b> — 잠의 리듬을 되찾기. 이 사주는 수면이 회복의 핵심입니다.']);
  h+=H('마음의 회복')+'<p>이 사주는 <b>'+S.GOD_KEY[c.topGodInGrp]+'</b>이 강해 혼자 감당하려 합니다. “도와주세요”를 말하는 연습이 회복의 절반입니다.</p>';
  return h+K('한 줄','산후 회복은 <b>잠</b>과 <b>온기</b>에서 옵니다.');
}
function tg4(R,c,input,name){
  var h=H('다시 짜이는 분담')+'<p>아이가 오면 집안의 역할이 다시 짜입니다. 이 사주는 <b>'+c.topGrp+'</b>이 중심이라 '+window.CQ.gn(c.topGrp)+' 쪽 역할을 맡기 쉽습니다.</p>';
  h+=H('나눠야 하는 것')+UL(['밤 수유와 낮 돌봄을 나누기','집안일의 기준을 하나로 정하기','양가의 도움을 받을 범위를 정하기']);
  h+=H('이 사주가 놓치는 것')+'<p>배우자와의 대화가 아이 이야기로만 채워집니다. 한 주에 한 번은 <b>아이가 아닌 이야기</b>로 30분을 쓰세요.</p>';
  return h+K('한 줄','역할은 <b>반</b>으로, 마음은 <b>두 배</b>로.');
}
function tg5(R,c,input,name){
  var h=H('이름과 기운')+'<p>이름은 사주를 보완하는 오래된 방법 중 하나입니다. 이 사주에게 필요한 기운은 '+elB(c.yongEl)+'이고, 아이에게는 '+elB(starElOf(R,input))+'이 자리입니다.</p>';
  h+=H('참고할 것')+UL(['발음보다 <b>뜻</b>이 오래 남습니다','부모 두 사람이 부를 때 어색하지 않은 이름','한자보다 아이가 스스로 쓸 때의 모양']);
  h+=H('이 사주에게')+'<p>이름을 정할 때 조언이 많아집니다. 이 사주는 <b>기준을 정해두면</b> 흔들리지 않습니다. “우리는 이 세 가지만 본다”를 먼저 정하세요.</p>';
  return h+K('한 줄','좋은 이름은 <b>부모가 부를 때 편한 이름</b>입니다.');
}
function tg6(R,c,input,name){
  return window.CM.block(R,'birth6',6,'앞으로 6개월, 가족의 흐름입니다.')+
    K('한 줄','충의 달에는 큰 일정을 피하고, 합의 달에 가족 행사를 잡으세요.');
}

/* ---------------- 자녀 사주 ---------------- */
function chChart(input){ return S.childChart(input); }
function needsHelp(i){
  return [
   '새로 시작하고 오래 붙드는 힘. 부모가 “끝까지 해내는” 장면을 보여주면 아이가 그걸 배웁니다.',
   '드러내고 데우는 힘. 부모가 아이의 좋은 점을 말로 짚어주면 아이의 표정이 먼저 밝아집니다.',
   '담고 품는 힘. 규칙적인 식사와 잠의 리듬을 만들어주는 것이 가장 큰 도움이 됩니다.',
   '끊고 맺는 힘. 작은 규칙 셋을 정하고 끝까지 지켜 함께 확인해 주세요.',
   '스며들고 모으는 힘. 각자 조용히 쉬는 시간과 장소를 만들어 주세요.'
  ][i];
}
function ch1(R,c,input,name){
  var cc=chChart(input),h='';
  if(cc){
    h+='<p>아이의 사주는 <b>'+C.gzP(cc.R.dStem,cc.R.dBranch)+'일주</b>입니다. 일간은 '+stemB(cc.R.dStem)+', 가장 두터운 기운은 '+elB(cc.c.mostI)+'입니다.</p>';
    h+='<p>'+S.CHILD_NATURE_EL[cc.R.dayEl]+'</p>';
    h+=H('아이의 중심 별')+'<p><b>'+cc.c.topGodInGrp+'</b> — '+S.GOD_DEEP[cc.c.topGodInGrp]+'</p>';
    h+=H('아이의 속도')+'<p>'+S.STRENGTH_TXT[cc.R.strength].out+' '+S.STRENGTH_TXT[cc.R.strength].adv+'</p>';
  } else {
    var el=starElOf(R,input);
    h+='<p>아이의 생년월일이 비어 있어, 이 사주의 자녀성 '+elB(el)+'으로 아이의 결을 읽습니다. 생년월일을 넣으면 그 아이의 원국으로 정확히 풀어드립니다.</p>';
    h+='<p>'+S.CHILD_NATURE_EL[el]+'</p>';
    h+=H('부모가 먼저 알 것')+'<p>이 사주는 아이에게 <b>'+S.EL_PERSON[el]+'</b> 같은 인상을 줍니다. 그래서 아이가 먼저 말을 걸어올 때, 하던 일을 멈추고 눈을 맞추는 것이 이 아이에게 가장 큰 신호가 됩니다.</p>';
  }
  return h+K('한 줄','아이는 부모의 방식으로 빚어지는 존재가 아니라, 자기 결을 가지고 오는 존재입니다.');
}
function ch2(R,c,input,name){
  var cc=chChart(input),h='';
  var el=cc?cc.R.dayEl:starElOf(R,input);
  h+=H('재능의 방향')+'<p>'+S.CHILD_TALENT_EL[el]+'</p>';
  h+=H('힘이 나는 상황')+'<p>'+S.ENV_BY_EL[el]+' — 이 아이는 이 환경에서 가장 오래 집중합니다.</p>';
  h+=H('재능을 키우는 법')+UL(['잘하는 것을 먼저 알아봐 주기','결과보다 <b>과정</b>을 말로 인정하기','한 가지를 오래 하도록 기다리기']);
  h+=H('부모가 조심할 것')+'<p>이 사주는 아이의 재능을 <b>부모의 기준</b>으로 재려는 순간이 있습니다. 아이가 좋아하는 것과 잘하는 것이 다를 수 있습니다.</p>';
  return h+K('한 줄','재능은 <b>반복해서 즐거운 것</b>에서 자랍니다.');
}
function ch3(R,c,input,name){
  var cc=chChart(input);
  var god=cc?cc.c.topGodInGrp:c.topGodInGrp;
  var h=H('공부의 방식')+'<p>'+S.CHILD_STUDY_GOD[god]+'</p>';
  h+=H('집중이 오래 가는 조건')+UL(['앉는 자리와 시간을 고정하기','한 번에 25분, 쉬는 시간을 확실히','설명하게 하기 — 이 아이는 말로 정리할 때 이해가 굳습니다']);
  h+=H('부모가 조심할 것')+'<p>이 사주는 <b>'+S.GOD_KEY[c.topGodInGrp]+'</b>이 강해 아이를 가르치려는 마음이 앞섭니다. 가르침이 길어지면 아이는 닫힙니다. <b>질문 하나</b>로 끝내세요.</p>';
  return h+K('한 줄','공부는 <b>방식</b>이 맞으면 시간이 줄어듭니다.');
}
function ch4(R,c,input,name){
  var cc=chChart(input);
  var br=cc?cc.R.dBranch:R.dBranch;
  var h=H('사회성의 결')+'<p>'+S.CHILD_SOCIAL_BR[br]+'</p>';
  h+=H('친구 관계')+'<p>이 아이는 '+S.BR_INNER[br].split('.')[0]+' 쪽이라, 친구를 많이 사귀기보다 <b>한두 명과 깊게</b> 지내는 편이 편합니다.</p>';
  h+=H('사춘기의 신호')+UL(['말수가 갑자기 줄어들 때','방문을 닫고 혼자 있는 시간이 길어질 때','친구 이야기를 하지 않을 때']);
  h+=H('부모가 할 일')+'<p>이 시기에는 조언보다 <b>같은 자리에 있어주는 것</b>이 힘이 됩니다. 질문은 하루에 하나로 줄이세요.</p>';
  return h+K('한 줄','사춘기는 <b>문을 닫는 것</b>이 아니라 <b>자기 방을 만드는 것</b>입니다.');
}
function ch5(R,c,input,name){
  var cc=chChart(input),h='';
  if(cc){
    var Rc=cc.R, key;
    if(Rc.dayEl===R.dayEl) key='me';
    else if(S.generates(R.dayEl,Rc.dayEl)) key='give';
    else if(S.generates(Rc.dayEl,R.dayEl)) key='take';
    else if(S.controls(R.dayEl,Rc.dayEl)) key='push';
    else key='pull';
    h+='<p>부모인 '+name+' 님은 '+stemB(R.dStem)+', 아이는 '+stemB(Rc.dStem)+'로 만납니다. 두 사람의 일간이 만드는 관계는 <b>'+key+'</b>의 결입니다. 이 결이 아이가 어릴 때의 공기를 정합니다.</p>';
    var rel=S.branchRel(R.dBranch,Rc.dBranch);
    h+='<p>일지끼리는 <b>'+rel.k+'</b> — '+rel.t+'</p>';
    h+='<p>아이에게 가장 얇은 기운은 '+elB(cc.c.leastI)+'입니다. 이 결은 '+needsHelp(cc.c.leastI)+'</p>';
  } else {
    h+='<p>아이의 생년월일을 넣으면 부모와 아이의 궁합을 실제 글자로 계산합니다. 지금은 이 사주가 아이와 만나는 자리부터 봅니다.</p>';
    h+='<p>자녀성은 '+elB(starElOf(R,input))+'이고, 이 사주는 아이에게 <b>'+S.EL_PERSON[starElOf(R,input)]+'</b> 같은 인상을 줍니다. 부모의 기운이 아이를 살리는 구조라, 아이는 이 사람의 표정에서 안정을 읽습니다.</p>';
  }
  h+=H('부모-아이 사이의 규칙')+UL(['아이의 말을 <b>끝까지</b> 듣고 조언은 한 번만','하루 15분은 아이가 정하는 시간','아이의 기질을 고치려는 말 대신 그 기질이 살아날 자리 만들기']);
  return h+K('한 줄','아이에게 가장 좋은 것은 <b>부모의 일관된 태도</b>입니다.');
}
function ch6(R,c,input,name){
  var h=H('양육의 원칙')+'<p>이 사주는 <b>'+c.topGrp+'</b>이 중심이라 양육에서도 그 방식이 나옵니다. 아이에게도 같은 방식으로 다가가게 됩니다.</p>';
  h+=H('규칙은 셋 이내')+'<p>규칙이 많아지면 아이는 지키는 데 에너지를 다 씁니다. 이 사주는 규칙을 <b>정확하게</b> 만드는 편이라, 아이에게는 셋이면 충분합니다.</p>';
  h+=H('칭찬의 방식')+'<p>결과가 아니라 <b>과정</b>을 칭찬하세요. 이 사주가 “잘했어”만 말하면 아이는 결과가 없을 때 시도하지 않습니다. “오늘 끝까지 해봤네.”</p>';
  h+=H('혼내는 방식')+'<p>이 사주는 화가 나면 말이 날카로워집니다. 아이에게는 <b>한 문장</b>이면 충분합니다. 길어지면 아이는 내용이 아니라 표정을 기억합니다.</p>';
  return h+K('한 줄','양육은 <b>기다림</b>입니다. 이 사주에게 가장 어려운 일이자 가장 큰 선물입니다.');
}
function ch7(R,c,input,name){
  return window.CM.block(R,'child',12,'앞으로 12개월, 아이의 흐름입니다.')+
    K('한 줄','아이의 일정은 합의 달에, 큰 결정은 충의 달을 피해서.');
}
function ch8(R,c,input,name){
  var sik=c.grp['식상'], kidEl=starElOf(R,input);
  var years=[]; for(var i=0;i<R.seun.length;i++){ var r=S.yearRead(R,R.seun[i].year); if(r.grp==='식상') years.push(r); }
  var h='<p>아이의 자리는 <b>표현의 기운</b>과 태어난 시간 자리에서 함께 읽습니다. 이 사주는 그 기운이 <b>'+sik+'개</b>라, 아이와의 인연이 '+(sik>=3?'여러 갈래로 넓게 이어지는 구조':(sik>=1?'한 갈래로 깊게 이어지는 구조':(S.hid(R,'식상')>0?'겉으로 드러난 것은 0개지만 품고 있는 기운에 '+S.hid(R,'식상')+'개('+S.hidWhere(R,'식상')+')이 숨어 있어, 늦게가 아니라 조용히 안쪽에서 먼저 이어지는 구조':'겉에도 품고 있는 기운에도 없어, 늦게 그러나 오래 이어지는 구조')))+'입니다.</p>';
  h+=H('형제를 두면 달라지는 것')+'<p>이 사주는 '+(sik>=2?'아이를 둘 두면 서로를 돌보는 힘이 생겨, 부모의 손이 오히려 가벼워집니다. 다만 첫째에게 “잘 참는 역할”을 맡기지 마세요.':'한 아이에게 집중하는 쪽이 이 사주에 맞습니다. 둘째를 생각한다면 <b>몸과 일정</b>이 먼저 안정된 뒤가 좋습니다.')+'</p>';
  h+=H('아이의 기운과 겹치는 자리')+'<p>아이에게 필요한 기운은 대개 부모의 <b>가장 얇은 기운</b>과 겹칩니다. 이 사주에서 얇은 쪽은 '+elB(c.leastI)+'입니다. 아이가 이 기운을 타고나면, 부모는 아이에게서 배우는 쪽이 됩니다. 그때 “나와 다른 아이”로 받아들이면 관계가 편해집니다.</p>';
  h+=H('둘째를 맞는 시기')+'<p>'+(years.length?years.slice(0,3).map(function(r){return '<b>'+r.y+'년 '+r.gz+'</b>';}).join(', ')+'이 표현의 기운이 도는 해입니다. 이 해에 둘째 이야기가 자연스럽게 나옵니다.':'앞으로 다섯 해에는 그 기운이 뚜렷하게 돌지 않습니다. 이 시기는 첫째와의 시간을 채우는 쪽이 맞습니다.')+'</p>';
  h+=H('형제 사이를 지키는 규칙')+UL([
    '물건보다 <b>시간</b>을 똑같이 나누기 — 이 사주는 공평함에 예민합니다',
    '다툼에 편을 들지 않고 <b>규칙</b>만 말하기',
    '한 달에 한 번은 아이마다 <b>따로</b> 하루를 갖기'
  ]);
  return h+K('한 줄','이 사주의 아이 사랑은 <b>공평함</b>으로 표현됩니다. 마음보다 순서를 먼저 맞춰주세요.');
}

/* ---------------- 부모·자녀 궁합 (엄마·아빠·아이 세 사람) ---------------- */
function pairKey(A,B){
  if(!A||!B) return null;
  if(A.dayEl===B.dayEl) return 'me';
  if(S.generates(A.dayEl,B.dayEl)) return 'give';
  if(S.generates(B.dayEl,A.dayEl)) return 'take';
  if(S.controls(A.dayEl,B.dayEl)) return 'push';
  return 'pull';
}
function paChartTable(R,c,pc,cc,rl){
  var me=(rl&&rl.me)||'엄마', other=(rl&&rl.other)||'아빠';
  var h='<table class="tbl"><tr><th>자리</th><th>일주</th><th>중심 기운</th><th>이 사람의 결</th></tr>';
  h+='<tr><td><b>'+me+'</b></td><td>'+C.gzP(R.dStem,R.dBranch)+'</td><td>'+c.topGrp+'</td><td style="font-size:13px">'+S.ILJU[R.dIdx][0]+'</td></tr>';
  if(pc) h+='<tr><td><b>'+other+'</b></td><td>'+C.gzP(pc.R.dStem,pc.R.dBranch)+'</td><td>'+pc.c.topGrp+'</td><td style="font-size:13px">'+S.ILJU[pc.R.dIdx][0]+'</td></tr>';
  if(cc) h+='<tr><td><b>아이</b></td><td>'+C.gzP(cc.R.dStem,cc.R.dBranch)+'</td><td>'+cc.c.topGrp+'</td><td style="font-size:13px">'+S.ILJU[cc.R.dIdx][0]+'</td></tr>';
  h+='</table>';
  return h;
}
function pa1(R,c,input,name){
  var pc=partnerChart(input), cc=chChart(input), rl=rolesOf(input), me=rl.me, other=rl.other;
  var h='<p>부모·자녀 궁합은 부부 궁합과 다릅니다. 부부는 <b>같이 사는 관계</b>지만, 부모와 아이는 <b>한쪽이 기르고 한쪽이 자라는 관계</b>입니다. 그래서 세 사람의 사주를 나란히 놓고 <b>누가 무엇을 채워주고, 어디서 부딪히는지</b>를 봅니다.</p>';
  h+=paChartTable(R,c,pc,cc,rl);
  h+='<p>이 사주('+me+')는 <b>'+c.topGrp+'</b>이 중심이라 '+window.CQ.gn(c.topGrp)+' 역할을 맡기 쉽습니다.</p>';
  if(pc) h+='<p>'+other+'는 <b>'+pc.c.topGrp+'</b>이 중심입니다. '+(pc.c.topGrp===c.topGrp?'두 사람이 같은 결이라 양육의 방향을 정하기는 쉬운 대신, <b>같은 약점이 같이 드러납니다.</b>':'두 사람의 중심이 달라서, 같은 아이를 보면서도 <b>중요하게 여기는 것</b>이 다릅니다. 이 차이가 양육 갈등의 대부분입니다.')+'</p>';
  else h+='<p>'+other+'의 생년월일을 넣으면 두 사람의 결과 아이의 자리까지 함께 놓고 볼 수 있습니다. 지금은 '+me+'와 아이의 자리부터 읽습니다.</p>';
  if(cc) h+='<p>아이는 <b>'+cc.c.topGrp+'</b>이 중심입니다. 부모의 결과 다른 이 별이, 아이가 <b>혼자서도 서는 힘</b>입니다.</p>';
  else h+='<p>아이의 생년월일을 넣으면 아이의 원국을 세 번째로 놓고 함께 읽습니다. 지금은 부모 두 사람의 결이 아이에게 닿는 방식부터 봅니다.</p>';
  h+=H('세 사람을 읽는 순서');
  h+='<p>먼저 <b>부모 두 사람의 결</b>을 봅니다. 그다음 <b>'+me+'와 아이</b>, <b>'+other+'와 아이</b>를 따로 봅니다. 마지막으로 세 사람이 함께 있을 때 <b>누가 무엇을 맡아야 하는지</b>를 정합니다. 순서를 바꾸면 결론이 흔들립니다.</p>';
  return h+K('한 줄','세 사람이 모두 같은 방향을 볼 필요는 없습니다. <b>역할이 다르면 같은 편</b>이 됩니다.');
}
function pa2(R,c,input,name){
  var cc=chChart(input), rl=rolesOf(input), me=rl.me;
  var h=H(me+'와 아이 — 여덟 글자로 보는 사이');
  if(cc){
    var Rc=cc.R, key=pairKey(R,Rc);
    h+='<p>'+me+'는 '+stemB(R.dStem)+', 아이는 '+stemB(Rc.dStem)+'로 만납니다. 두 사람 사이는 <b>'+key+'</b>의 결이라, 아이가 어릴 때 '+me+'의 말투가 아이의 기준이 됩니다.</p>';
    var rel=S.branchRel(R.dBranch,Rc.dBranch);
    h+='<p>생활의 자리(일지)끼리는 <b>'+rel.k+'</b> — '+rel.t+' 이 관계는 말보다 <b>하루의 리듬</b>에서 드러납니다. 같이 밥을 먹고, 같이 잠드는 시간에서 갈리거나 붙습니다.</p>';
    h+='<p>아이에게 가장 얇은 기운은 '+elB(cc.c.leastI)+'입니다. 이 결은 '+needsHelp(cc.c.leastI)+'</p>';
    h+=H('이 아이에게 '+me+'가 하는 말');
    h+='<p>'+S.elTxt(cc.R.dayEl)+'의 결을 가진 아이에게는 <b>'+S.EL_PERSON[cc.R.dayEl]+'</b> 같은 인상이 남습니다. 그래서 같은 말도 <b>어떤 톤으로</b> 하느냐가 오래 남습니다. 이 아이는 '+S.CHILD_NATURE_EL[cc.R.dayEl].split('.')[0]+' 쪽이라, 지적보다 <b>인정하는 한 문장</b>이 오래 갑니다.</p>';
  } else {
    var el=starElOf(R,input);
    h+='<p>아이의 생년월일을 넣으면 '+me+'와 아이의 일간·일지까지 실제 글자로 계산합니다. 지금은 이 사주의 자녀성 '+elB(el)+'으로 아이의 결을 읽습니다.</p>';
    h+='<p>자녀성이 가리키는 결은 <b>'+S.elTxt(el)+'</b>입니다. 이 사주는 아이에게 <b>'+S.EL_PERSON[el]+'</b> 같은 인상을 줍니다.</p>';
  }
  h+=H(me+'가 놓치기 쉬운 것');
  h+='<p>이 사주는 <b>'+S.GOD_KEY[c.topGodInGrp]+'</b>이 강해 '+window.CQ.gn(c.topGrp)+' 쪽으로 먼저 나섭니다. 그래서 아이가 <b>조용히 다른 방향</b>을 택할 때 알아채기 늦습니다. 하루에 한 번, 아이가 정한 것을 그대로 따라가 보세요.</p>';
  return h+K('한 줄',me+'와 아이의 궁합은 <b>설명보다 반복</b>으로 만들어집니다.');
}
function pa3(R,c,input,name){
  var pc=partnerChart(input), cc=chChart(input), rl=rolesOf(input), other=rl.other, me=rl.me;
  var h=H(other+'와 아이 — 여덟 글자로 보는 사이');
  if(pc&&cc){
    var key=pairKey(pc.R,cc.R), rel=S.branchRel(pc.R.dBranch,cc.R.dBranch);
    h+='<p>'+other+'는 '+stemB(pc.R.dStem)+', 아이는 '+stemB(cc.R.dStem)+'로 만납니다. 두 사람 사이는 <b>'+key+'</b>의 결이라, '+other+'의 반응 속도가 아이에게 오래 남습니다.</p>';
    h+='<p>일지끼리는 <b>'+rel.k+'</b> — '+rel.t+'</p>';
    h+='<p>'+other+'의 중심 기운은 <b>'+pc.c.topGrp+'</b>, 아이의 중심은 <b>'+cc.c.topGrp+'</b>입니다. '+(pc.c.topGrp===cc.c.topGrp?'같은 결이라 통하는 대화가 빠르고, 대신 <b>둘만 있으면 같은 방식으로 막히기도</b> 합니다.':'다른 결이라 '+other+'가 당연하게 여기는 것을 아이는 낯설어할 수 있습니다. '+other+'가 <b>설명을 한 번 더</b> 붙이면 아이가 훨씬 편해집니다.')+'</p>';
    h+=H(other+'가 힘을 실어주는 자리');
    h+='<p>아이에게 가장 얇은 기운은 '+elB(cc.c.leastI)+'입니다. '+other+'의 강한 기운이 '+elB(pc.c.mostI)+'이라면, 아이는 그 기운을 <b>가끔은 버겁게</b> 느낍니다. 같이 있는 시간에 '+other+'가 아이 쪽 결의 행동을 먼저 해보세요 — '+needsHelp(cc.c.leastI)+'</p>';
  } else if(pc){
    h+='<p>아이의 생년월일을 넣으면 '+other+'와 아이의 일간·일지까지 실제 글자로 계산합니다. 지금은 '+other+'의 결이 아이에게 닿을 자리부터 봅니다. '+other+'의 중심은 <b>'+pc.c.topGrp+'</b>입니다.</p>';
  } else {
    h+='<p>'+other+'의 생년월일을 넣으면 '+other+'와 아이의 궁합을 계산합니다. 지금은 '+me+'의 사주로 보는 '+other+'의 자리입니다. 이 사주에게 '+other+'는 <b>'+(c.grp['관성']>=3?'기준을 세우는 사람':(c.grp['재성']>=3?'생활을 책임지는 사람':'같이 놀아주는 사람'))+'</b>으로 기억되기 쉽습니다.</p>';
  }
  h+=H(other+'와 아이 사이의 규칙')+UL([
    '아이 앞에서 '+me+'의 방식을 평가하지 않기 — 아이는 두 사람을 다르게 보지 않습니다',
    '하루 15분은 아이가 정하는 시간으로 — 무엇을 할지 아이가 고르게',
    other+'가 정한 규칙은 셋을 넘기지 않기 — 넘으면 아이는 규칙이 아니라 표정을 기억합니다'
  ]);
  return h+K('한 줄',other+'와 아이의 궁합은 <b>같이 있는 시간의 밀도</b>로 결정됩니다.');
}
function pa4(R,c,input,name){
  var pc=partnerChart(input), rl=rolesOf(input), me=rl.me, other=rl.other;
  var h=H('부모 두 사람 사이의 결');
  if(pc){
    var key=pairKey(R,pc.R), rel=S.branchRel(R.dBranch,pc.R.dBranch);
    h+='<p>'+me+' '+stemB(R.dStem)+', '+other+' '+stemB(pc.R.dStem)+' — '+ (key==='me'?'같은 오행이라 설명하지 않아도 통합니다. 대신 <b>같은 약점</b>이 같이 올라옵니다.':(key==='give'?me+'의 기운이 '+other+'를 살리는 구조입니다. '+me+'가 챙기는 만큼 '+other+'가 안정됩니다.':(key==='take'?other+'의 기운이 '+me+'를 살리는 구조입니다. '+other+' 곁에서 '+me+'가 회복됩니다.':(key==='push'?me+'의 기운이 '+other+'를 누르는 구조입니다. '+me+'가 방향을 정하기 쉽고, '+other+'는 말수가 줄어듭니다.':other+'의 기운이 '+me+'를 누르는 구조입니다. '+me+'가 맞추는 쪽이 되기 쉽습니다.'))))+'</p>';
    h+='<p>일지끼리는 <b>'+rel.k+'</b> — '+rel.t+' 부부의 일지 관계는 아이 앞에서 드러나는 <b>분위기</b>를 만듭니다. 아이는 내용을 이해하지 못해도 이 분위기를 먼저 기억합니다.</p>';
  } else {
    h+='<p>'+other+'의 생년월일을 넣으면 두 사람의 궁합을 실제 글자로 계산합니다. 지금은 이 사주가 배우자에게 기대는 방식부터 봅니다.</p>';
  }
  h+=H('아이 앞에서의 다툼');
  h+='<p>이 사주는 화가 나면 말이 날카로워집니다('+S.CONFLICT_BY_EL[R.dayEl].split('.')[0]+'). 아이 앞에서의 다툼은 <b>내용보다 분위기</b>가 오래 남습니다. 싸움이 길어질 것 같으면 자리를 옮기세요. 아이는 “'+me+' '+other+'가 싸웠다”가 아니라 <b>“우리 집이 불안하다”</b>로 기억합니다.</p>';
  h+=H('같은 편이 되는 법')+UL([
    '<b>결론 전에 말하기</b> — 이 사주는 혼자 정리한 뒤에 말하는 편이라, 배우자는 늘 뒤늦게 압니다',
    '아이 앞에서 “다시 이야기해볼게”라고 말하기 — 이 한 문장이 아이를 안심시킵니다',
    '한 달에 한 번, 아이가 아닌 이야기로 30분'
  ]);
  return h+K('한 줄','아이는 부모가 <b>서로를 대하는 방식</b>을 배웁니다.');
}
var EL_FAMILY=[
 '나무(木)의 결은 자라남입니다. 집안에 “다음에 뭐 해볼까”를 묻는 대화가 늘면 세 사람이 같이 채워집니다.',
 '불(火)의 결은 드러냄입니다. 식탁에서 그날 있었던 일을 말로 풀어내는 저녁이 이 가족의 온도를 올립니다.',
 '흙(土)의 결은 품음입니다. 일정과 역할을 눈에 보이는 곳에 적어두고, 가족이 같이 밥을 먹는 시간을 고정하면 채워집니다.',
 '쇠(金)의 결은 맺음입니다. 집안 규칙을 셋으로 줄이고, 정리하는 날을 정해 같이 버리면 채워집니다.',
 '물(水)의 결은 스며듦입니다. 서두르지 않는 침묵의 시간, 각자 조용히 쉬는 방을 만들어 주면 채워집니다.'
];
function pa5(R,c,input,name){
  var pc=partnerChart(input), cc=chChart(input), rl=rolesOf(input);
  var h=H('아이에게 필요한 기운 — 세 사람을 겹쳐서');
  var need=[];
  if(cc) need.push({who:'아이', el:cc.c.leastI, cnt:cc.R.count[cc.c.leastI]});
  if(pc) need.push({who:rl.other, el:pc.c.leastI, cnt:pc.R.count[pc.c.leastI]});
  need.push({who:rl.me, el:c.leastI, cnt:R.count[c.leastI]});
  h+='<p>부모·자녀 궁합에서 가장 쓸모 있는 계산은 <b>세 사람의 얇은 기운</b>을 겹쳐 보는 것입니다. 가족 안에서 한 기운이 비면, 그 자리는 대개 <b>누군가의 소모</b>로 채워집니다.</p>';
  h+='<table class="tbl"><tr><th>자리</th><th>얇은 기운</th><th>가족 안에서</th></tr>';
  need.forEach(function(n){
    var elShort=EL_FAMILY[n.el].split('.')[1]||'';
    h+='<tr><td><b>'+n.who+'</b></td><td>'+elB(n.el)+'</td><td style="font-size:13px">'+S.elTxt(n.el)+'이 얇아'+elShort+'</td></tr>';
  });
  h+='</table>';
  var same=need.length>1&&need.every(function(n){return n.el===need[0].el;});
  h+='<p>'+(same?'세 사람의 얇은 기운이 <b>같은 '+S.elTxt(need[0].el)+'</b>입니다. 이 가족은 한 사람이 채워주는 대신 <b>집의 분위기</b>로 같이 채워야 오래 갑니다. ':'얇은 기운이 서로 다릅니다. 그래서 한 사람이 다른 사람의 빈자리를 대신 채우기 쉽습니다. <b>대신 채우는 것은 오래 가지 못합니다.</b> ')+EL_FAMILY[need[0].el]+'</p>';
  h+=H('집 안에서 바로 바꿀 수 있는 것')+UL([
    '가족이 같이 밥을 먹는 시간을 하루 한 번 고정하기',
    '그날 있었던 일을 한 사람이 먼저 말로 풀어내기',
    '각자 조용히 쉬는 시간을 하루 20분은 보장하기'
  ]);
  return h+K('한 줄','가족의 빈 기운은 <b>한 사람의 희생</b>이 아니라 <b>집의 환경</b>으로 채우세요.');
}
function pa6(R,c,input,name){
  var pc=partnerChart(input), cc=chChart(input), rl=rolesOf(input), me=rl.me, other=rl.other;
  var h=H('역할을 나누는 법 — 누가 무엇을 맡으면 좋은가');
  var rows=[];
  function pick(label, fn){ rows.push({label:label, who:fn()}); }
  var momStrong=(c.grp['관성']+c.grp['인성']+S.hid(R,'관성')+S.hid(R,'인성'))>=2;
  pick('생활·규칙', function(){ return momStrong?me:other; });
  pick('공부·대화', function(){ return (c.grp['식상']>=c.grp['인성'])?me:other; });
  pick('놀이·감정', function(){ if(cc) return (S.generates(cc.R.dayEl,R.dayEl)?me:(S.generates(cc.R.dayEl,pc?pc.R.dayEl:R.dayEl)?other:'아이의 속도를 기다릴 수 있는 쪽')); return '아이의 속도를 기다릴 수 있는 쪽'; });
  pick('큰 결정', function(){ return '두 사람이 함께, 하루 쉬고'; });
  h+='<table class="tbl"><tr><th>역할</th><th>맡기면 좋은 쪽</th></tr>';
  rows.forEach(function(r){ h+='<tr><td><b>'+r.label+'</b></td><td>'+r.who+'</td></tr>'; });
  h+='</table>';
  h+='<p>이 표는 <b>잘하는 쪽</b>을 적은 것이지, <b>못하는 쪽</b>을 뺀 것이 아닙니다. 이 사주는 '+window.CQ.gn(topGrpOf(c))+' 역할을 계속 맡는 편이라, 반대 역할을 <b>한 달에 한 번</b> 바꿔보면 아이가 두 사람을 다르게 보지 않습니다.</p>';
  if(pc&&cc){
    var gap=Math.abs((pc.c.grp['관성']+S.hid(pc.R,'관성'))-(c.grp['관성']+S.hid(R,'관성')));
    h+='<p>두 사람의 관성 차이는 <b>'+gap+'</b>입니다(겉과 품고 있는 기운을 합쳐 센 수). '+(gap>=2?'한쪽이 기준을 세우고 다른 쪽이 풀어주는 구조가 자연스럽습니다. 다만 <b>기준이 한 사람에게만 몰리면</b> 그 사람이 먼저 지칩니다.':'관성 차이가 작아 규칙을 만드는 힘이 비슷합니다. 규칙을 만드는 일은 <b>한 사람이 정해서 알려주는</b> 쪽이 낫습니다.')+'</p>';
  }
  h+='<p>역할을 정할 때는 <b>“무엇을 맡을지”보다 “언제 쉴지”</b>를 같이 정하세요. 이 가족은 쉬는 날을 정해두지 않으면 한 사람이 계속 서 있게 됩니다.</p>';
  return h+K('한 줄','역할은 고정하지 말고 <b>돌아가며</b> 맡으세요. 아이는 그걸 보고 배웁니다.');
}
function topGrpOf(c){ return c.topGrp; }
function pa7(R,c,input,name){
  return window.CM.block(R,'parent',6,'앞으로 6개월, 이 가족의 리듬입니다.')+
    K('한 줄','가족 행사는 합의 달에, 아이의 큰 일정은 충의 달을 피하세요.');
}

/* 리포트 13장과 같은 계산을 쓰도록 공유 */
window.SJ_CHILD={
  starOf:starOf, starName:starName, list:childYearList, info:childYearInfo,
  kidNatureHTML:kidNatureHTML, parentKidCompat:parentKidCompat, luckReport:luckReport,
  luckHTML:luckHTML, luckScore:luckScore, fortuneTitle:FORTUNE_TITLE, kidShort:kidShort
};

window.CTP.baby={
  birth:[
    {title:'임신이 열리는 해',sub:'자녀성이 들어오는 때',lead:'아이는 계획대로 오지 않습니다. 다만 몸과 생활이 준비된 해에 더 자연스럽게 옵니다.',body:pg1},
    {title:'아이가 들어오는 해의 띠 — 타고난 기질',sub:'해마다 다른 아이의 결',lead:'같은 부모 밑에서도 해의 글자가 아이의 타고난 기질을 정합니다. 들어오는 해의 띠를 하나씩 풀어봅니다.',body:zc1},
    {title:function(inp){return rolesOf(inp).me+'와 그 아이 — 띠 궁합';},sub:function(inp){return rolesOf(inp).me+'의 중심 글자와 나의 자리로';},lead:function(inp){var m=rolesOf(inp).me;return '아이가 들어오는 해의 띠가 '+m+'와 어떤 인연을 맺는지 봅니다.';},body:zc2},
    {title:function(inp){return rolesOf(inp).other+'와 그 아이 — 띠 궁합';},sub:function(inp){return rolesOf(inp).other+'의 사주로 보는 인연';},lead:function(inp){var o=rolesOf(inp).other;return '같은 아이도 '+o+'에게는 다른 결로 다가옵니다. '+o+'의 글자로 인연을 봅니다.';},body:zc3},
    {title:function(inp){return '그 아이가 오면 — '+rolesOf(inp).me+'에게 열리는 운';},sub:'재물·사업·직장·문서·귀인·회복',lead:function(inp){var m=rolesOf(inp).me;return '아이가 태어나는 해의 글자가 '+m+'의 사주에 들어와 어떤 운을 먼저 여는지 계산합니다.';},body:zc4},
    {title:function(inp){return '그 아이가 오면 — '+rolesOf(inp).other+'에게 열리는 운';},sub:function(inp){return rolesOf(inp).other+'의 사주에 열리는 문';},lead:function(inp){var o=rolesOf(inp).other;return '같은 해라도 '+o+'의 사주에는 다른 운이 열립니다.';},body:zc5},
    {title:'두 해를 견주면 — 어느 띠가 우리에게',sub:'해마다 다른 기질과 운',lead:'아이가 들어오는 해가 둘 이상이면 어느 해가 가족에게 어떤 결인지 나란히 놓고 봅니다.',body:zc6},
    {title:'물과 불의 균형',sub:'몸이 먼저 알리는 신호',lead:'몸은 온도로 말합니다. 이 사주가 차가운 쪽인지 뜨거운 쪽인지 먼저 알아야 합니다.',body:pg2},
    {title:'부부의 합',sub:'준비는 두 사람의 생활',lead:'임신은 한 사람의 일이 아닙니다. 두 사람의 생활이 먼저 맞아야 몸도 따라옵니다.',body:pg3},
    {title:'조심할 달',sub:'비워두어야 하는 시기',lead:'비워두어야 하는 달이 있습니다. 그 달에 무리하면 몸이 먼저 신호를 보냅니다.',body:pg4},
    {title:'아이에게 물려주는 것',sub:'준비의 순서',lead:'아이는 부모의 오행을 반씩 닮습니다. 무엇을 물려주고 무엇을 멈춰야 하는지 봅니다.',body:pg5},
    {title:'태교의 결',sub:'배 속 아이의 기운',lead:function(inp){return '태교는 음악을 듣는 일이 아니라, '+(inp&&inp.gender==='m'?'부부':'엄마')+'의 하루를 정돈하는 일입니다.';},body:tg1},
    {title:'출산의 흐름',sub:'문이 열리는 달',lead:'출산의 달은 아이가 정한다고들 합니다. 그래도 흐름을 알면 마음이 덜 급해집니다.',body:tg2},
    {title:'산후 회복',sub:'잠과 온기',lead:'산후 100일은 회복이 아니라 재건입니다. 이 사주가 먼저 지치는 부위가 정해져 있습니다.',body:tg3},
    {title:'가족의 역할',sub:'다시 짜이는 분담',lead:'아이가 오면 가족의 역할이 다시 짜입니다. 미리 말해두지 않으면 서운함으로 쌓입니다.',body:tg4},
    {title:'12개월의 몸',sub:'달별 흐름',lead:'올해 몸이 흔들리는 달과 회복되는 달을 한눈에.',body:pg7}
  ],
  child:[
    {title:'아이의 기질',sub:'타고난 결',lead:'아이는 부모의 복사본이 아닙니다. 태어난 날의 여덟 글자가 그 아이만의 속도를 정합니다.',body:ch1},
    {title:'재능의 방향',sub:'힘이 나는 상황',lead:'재능은 잘하는 것이 아니라, 지치지 않고 오래 하는 것입니다.',body:ch2},
    {title:'공부의 방식',sub:'집중이 오래 가는 조건',lead:'같은 1시간이라도 어떤 아이는 앉아서, 어떤 아이는 움직이며 배웁니다.',body:ch3},
    {title:'사회성과 사춘기',sub:'친구와 방문',lead:'사춘기는 반항이 아니라 자기 자리를 찾는 과정입니다.',body:ch4},
    {title:'부모와의 합',sub:'두 사람이 만나는 자리',lead:'부모와 아이의 사주가 만나는 자리를 보면, 어디서 부딪히는지 미리 알 수 있습니다.',body:ch5},
    {title:'양육의 원칙',sub:'규칙 셋, 칭찬은 과정',lead:'규칙 셋, 칭찬은 과정. 이 두 가지만 지켜도 아이는 흔들리지 않습니다.',body:ch6},
    {title:'12개월의 아이',sub:'달별 흐름',lead:'올해 아이가 유난히 예민해지는 달, 마음이 열리는 달.',body:ch7},
    {title:'둘째와 형제의 자리',sub:'형제를 두면 달라지는 것',lead:'한 아이와 두 아이는 사랑의 방식이 다릅니다. 이 사주가 감당할 수 있는 몫부터 봅니다.',body:ch8}
  ],
  parent:[
    {title:'세 사람의 여덟 글자',sub:'부모·아이가 만나는 자리',lead:'부모와 아이는 세 개의 사주가 한 지붕에서 만나는 일입니다.',body:pa1},
    {title:function(inp){return rolesOf(inp).me+'와 아이';},sub:'일간·일지로 보는 사이',lead:function(inp){var m=rolesOf(inp).me;return m+'와 아이의 사주가 만나는 자리가 관계의 온도를 정합니다.';},body:pa2},
    {title:function(inp){return rolesOf(inp).other+'와 아이';},sub:'힘을 실어주는 자리',lead:function(inp){var o=rolesOf(inp).other;return o+'가 힘을 실어주는 자리와, '+o+'가 조심해야 할 자리가 따로 있습니다.';},body:pa3},
    {title:'부모 두 사람 사이',sub:'아이 앞에서의 분위기',lead:'아이는 두 사람 사이의 공기를 그대로 마십니다.',body:pa4},
    {title:'아이에게 필요한 기운',sub:'세 사람을 겹쳐서',lead:'세 사람의 사주를 겹쳐보면 아이에게 모자란 기운이 보입니다.',body:pa5},
    {title:'역할을 나누는 법',sub:'고정하지 말고 돌아가며',lead:'역할은 고정하지 말고 돌아가며 맡는 편이 오래 갑니다.',body:pa6},
    {title:'6개월의 가족',sub:'달별 흐름',lead:'지금부터 6개월, 가족의 공기가 바뀌는 달.',body:pa7}
  ]
};
})();
