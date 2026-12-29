/* =====================================================================
   사주봄 — 정밀 해석 코어 (v31)
   · 네 기둥 사이의 합·충·형·파·해·원진·공망을 실제 글자로 찾아 문장화
   · 지장간 · 십이운성 · 신살(도화·역마·화개·천을·문창·금여·양인·백호·괴강·홍염)
   · 신강·신약의 근거(득령·득지·득세·통근), 용신·희신·기신·구신
   · 문서운·부동산 취득운(인성·재성·관성·토의 구조, 해·월 타이밍)
   기존 KASI 만세력 계산(engine.js)은 건드리지 않고, 그 결과 위에 얹습니다.
   ===================================================================== */
(function(){
'use strict';
var S=window.SJ;
if(!S) return;
var mod=S.mod;

/* ---------------------------------------------------------------- 기본 표 */
/* engine.js 안의 옛 헬퍼(tagEl 등)가 참조하는 elColor — 없으면 보정 */
try{ if(typeof window.elColor!=='function') window.elColor=function(i){ return S.EL_COLOR[i]; }; }catch(e){}
var STEM_HAN=S.STEM_HAN, STEM_KO=S.STEM_KO, BR_HAN=S.BR_HAN, BR_KO=S.BR_KO;
var STEM_EL=S.STEM_EL, BR_EL=S.BR_EL, EL_KO=S.EL_KO, EL_HAN=S.EL_HAN;
var GOD_GROUP=S.GOD_GROUP, tenGod=S.tenGod;

/* v93 · 지장간 표는 engine.js의 HIDDEN_STEMS 하나만 쓴다(중복 제거) */
var HIDDEN=S.HIDDEN_STEMS||[[9],[5,9,7],[0,2,4],[1],[4,1,9],[2,4,6],[3,5],[5,3,1],[6,8,4],[7],[4,7,3],[8,0]];
var HIDDEN_LABEL=S.HIDDEN_LABELS||['본기','중기','여기'];
function hid(R,grp){ return (S.hid&&R)?S.hid(R,grp):0; }
function hidWhere(R,grp){ return (S.hidWhere&&R)?S.hidWhere(R,grp):''; }

var STAGE12=['장생','목욕','관대','임관','제왕','쇠','병','사','묘','절','태','양'];
/* v103 · 을(乙) 일간의 장생 자리는 오(午) — 배열 인덱스 6. 전에는 5(사)로 잘못 잡혀 을 일간 12운성이 한 칸씩 밀렸다.
   갑해 · 을오 · 병인 · 정유 · 무인 · 기유 · 경사 · 신자 · 임신 · 계묘 (음간은 역행) */
var STAGE_START=[11,6,2,9,2,9,5,0,8,3];
var STAGE_MEAN={
 '장생':'새로 시작하는 자리. 배우고 자라는 힘이 있어 처음엔 느리지만 오래 갑니다.',
 '목욕':'물에 몸을 담근 자리. 감정의 기복이 크고 인연이 잦습니다.',
 '관대':'예복을 갖춰 입은 자리. 사람 앞에 서는 힘과 사회성이 살아납니다.',
 '임관':'자리를 맡은 자리. 책임과 권한이 함께 오고 조직에서 평가받습니다.',
 '제왕':'기운이 정점인 자리. 밀어붙이는 힘이 세고 고집도 함께 옵니다.',
 '쇠':'한 번 꺾인 자리. 경험으로 사람을 살피는 눈이 생깁니다.',
 '병':'기운이 얇은 자리. 예민해지고 배려가 깊어집니다.',
 '사':'끝을 정리하는 자리. 결단이 빠르고 미련이 적습니다.',
 '묘':'창고에 넣어둔 자리. 생각이 깊고 혼자 있는 시간이 필요합니다.',
 '절':'끊어진 자리. 변화가 잦고 새 판을 여는 힘이 있습니다.',
 '태':'씨앗의 자리. 아직 드러나지 않았지만 가능성이 큽니다.',
 '양':'기르는 자리. 받아들이고 돌보는 힘이 있습니다.'
};

/* 지지 관계 */
var YUK={0:1,1:0,2:11,11:2,3:10,10:3,4:9,9:4,5:8,8:5,6:7,7:6};
var CHUNG={0:6,6:0,1:7,7:1,2:8,8:2,3:9,9:3,4:10,10:4,5:11,11:5};
var SAMHAP=[[8,0,4],[11,3,7],[2,6,10],[5,9,1]];
var SAMHAP_EL=[4,0,1,3];          /* 신자진=수, 해묘미=목, 인오술=화, 사유축=금 */
var BANGHAP=[[2,3,4],[5,6,7],[8,9,10],[11,0,1]];
var BANGHAP_EL=[0,1,3,4];
var HYUNG=[[2,5],[5,8],[8,2],[1,7],[7,10],[10,1],[0,3],[3,0]];
var JA_HYUNG=[4,6,9,11];
var PA=[[0,9],[9,0],[3,6],[6,3],[4,1],[1,4],[7,10],[10,7],[2,11],[11,2],[5,8],[8,5]];
var HAE=[[0,7],[7,0],[1,6],[6,1],[2,5],[5,2],[3,4],[4,3],[8,11],[11,8],[9,10],[10,9]];
var WONJIN=[[0,7],[7,0],[1,6],[6,1],[2,9],[9,2],[3,8],[8,3],[4,11],[11,4],[5,10],[10,5]];
var STEM_HAP=[[0,5,2],[1,6,3],[2,7,4],[3,8,0],[4,9,1]];  /* [a,b,합화 오행] */
var STEM_CHUNG=[[0,6],[1,7],[2,8],[3,9]];

var REL_MEAN={
 '육합':'서로 묶여 생활의 리듬이 붙는 자리',
 '삼합':'같은 방향을 볼 때 힘이 커지는 자리',
 '방합':'계절이 겹쳐 한쪽 기운이 커지는 자리',
 '충':'정면으로 부딪혀 판이 흔들리는 자리',
 '형':'일이 얽히고 서류가 꼬이는 자리',
 '파':'묶여 있던 것이 끊기는 자리',
 '해':'말이 오해로 번지는 자리',
 '원진':'이유 없이 서운해지는 자리',
 '동일':'같은 기운이 겹쳐 장단점이 함께 커지는 자리'
};

/* 신살 표 */
var SAL={
 dohwa:{name:'도화',han:'桃花',by:'일지 삼합',val:{0:9,1:6,2:3,3:0},
   txt:'사람의 눈을 끄는 힘. 말하지 않아도 분위기로 먼저 기억됩니다. 인연이 잦은 대신 호감과 인연을 구분해야 합니다.'},
 yeokma:{name:'역마',han:'驛馬',by:'일지 삼합',val:{0:2,1:11,2:8,3:5},
   txt:'움직이는 힘. 이사·여행·이직이 잦고 한자리에 머무는 것이 오히려 어색합니다.'},
 hwagae:{name:'화개',han:'華蓋',by:'일지 삼합',val:{0:4,1:1,2:10,3:7},
   txt:'혼자 깊어지는 힘. 사람들 사이에 있어도 한 걸음 물러나 있는 시간이 필요하고, 그 시간에 만든 것이 자산이 됩니다.'},
 geumyeo:{name:'금여',han:'金輿',by:'일간',val:[4,5,7,8,7,8,10,11,1,2],
   txt:'재물과 문서가 따라오는 자리. 집·차·보증금처럼 형태가 남는 재산과 인연이 깊습니다.'},
 yangin:{name:'양인',han:'羊刃',by:'일간',val:[3,4,6,7,6,7,9,10,0,1],
   txt:'밀어붙이는 힘. 돈과 자산을 크게 움직이지만, 계약에서 강하게 나가면 다툼이 남습니다.'},
 munchang:{name:'문창',han:'文昌',by:'일간',val:[5,6,8,9,8,9,11,0,2,3],
   txt:'배움과 글의 재능. 기록·설명·자격에서 힘이 납니다. 문서를 직접 쓰는 일이 유리합니다.'},
 hongyeom:{name:'홍염',han:'紅艶',by:'일간',val:[6,8,2,7,4,4,10,9,0,8],
   txt:'분위기로 사람을 끄는 힘. 관계의 온도가 높아 감정 소모도 함께 큽니다.'}
};
var CHEONUL={0:[1,7],4:[1,7],6:[1,7],1:[0,8],5:[0,8],2:[11,9],3:[11,9],8:[3,5],9:[3,5],7:[2,6]};
var BAEKHO=[[0,4],[1,7],[2,10],[3,1],[4,4],[8,10],[9,1]];
var GOEGANG=[[6,4],[6,10],[8,4],[8,10],[4,10]];

/* ---------------------------------------------------------------- 도구 */
function idxOf(stem,branch){
  for(var i=0;i<60;i++) if(i%10===stem&&i%12===branch) return i;
  return null;
}
function stT(s){ return STEM_KO[s]+'('+STEM_HAN[s]+')'; }
function brT(b){ return BR_KO[b]+'('+BR_HAN[b]+')'; }
function ganzhiOf(ix){ return STEM_KO[ix%10]+BR_KO[ix%12]+'('+STEM_HAN[ix%10]+BR_HAN[ix%12]+')'; }
function j(s,pair){ return S.josaP(String(s),pair); }
function elTxt(i){ return EL_KO[i]+'('+EL_HAN[i]+')'; }
function stage12(stem,branch){
  var st=STAGE_START[stem];
  var idx=(stem%2===0)?mod(branch-st,12):mod(st-branch,12);
  return STAGE12[idx];
}
function hasPair(tbl,a,b){
  for(var i=0;i<tbl.length;i++){
    if(tbl[i].length===2&&tbl[i][0]===a&&tbl[i][1]===b) return true;
    if(tbl[i].length===3&&tbl[i].indexOf(a)>=0&&tbl[i].indexOf(b)>=0) return true;
  }
  return false;
}
/* 세 글자가 모여야 성립하는 삼합·방합 — 두 글자만으로는 '반합'이라 단정하지 않는다 */
function tripleWith(live,b){
  var hits=[];
  [['삼합',SAMHAP],['방합',BANGHAP]].forEach(function(g){
    g[1].forEach(function(set){
      if(set.indexOf(b)<0) return;
      var have=[];
      live.forEach(function(p){ if(p.branch!==b&&set.indexOf(p.branch)>=0) have.push(p.pos); });
      if(have.length>=2) hits.push({type:g[0],pos:have.join('·'),pair:set.map(function(x){return BR_HAN[x];}).join('')});
    });
  });
  return hits;
}
/* 두 지지의 관계 — 강한 것부터 하나만 */
function relType(a,b){
  if(YUK[a]===b) return '육합';
  if(CHUNG[a]===b) return '충';
  if(a===b&&JA_HYUNG.indexOf(a)>=0) return '형';
  if(hasPair(HYUNG,a,b)) return '형';
  if(hasPair(PA,a,b)) return '파';
  if(hasPair(HAE,a,b)) return '해';
  if(hasPair(WONJIN,a,b)) return '원진';
  if(a===b) return '동일';
  return '';
}
function relWeight(t){
  return t==='충'?-2.2:t==='형'?-1.4:t==='파'?-1.2:t==='해'?-0.8:t==='원진'?-0.6:
         (t==='육합'?1.6:t==='삼합'?1.8:t==='방합'?1.2:0);
}
/* 공망 — 일주(그리고 년주) 기준 旬空 두 글자 */
function gongmangBranches(ix){
  var xun=Math.floor(ix/10);
  return [mod(10+xun*10,12),mod(11+xun*10,12)];
}

/* v98 · 공망(비어 있는 두 글자)을 생활의 말로 — 신(申)은 원숭이·가을(8월), 유(酉)는 닭·가을(9월) */
var GM_ANIMAL=['쥐','소','호랑이','토끼','용','뱀','말','양','원숭이','닭','개','돼지'];
var GM_MONTH=[12,1,2,3,4,5,6,7,8,9,10,11];
var GM_EL_MEAN=['성장과 시작(목)','표현과 열정(화)','중심과 안정(토)','마무리와 결단(금)','지혜와 휴식(수)'];
var GM_SHORT=['봄 시작·성장 기운','여름 표현·열정 기운','늦여름 중심·안정 기운','가을 결실·마무리 기운','겨울 지혜·휴식 기운'];
function gmPairWords(gm){ return gm.map(function(b){ return BR_KO[b]+'('+BR_HAN[b]+'·'+GM_ANIMAL[b]+')'; }).join('·'); }
function gmPairExplain(gm){
  var e0=BR_EL[gm[0]], e1=BR_EL[gm[1]], m1=GM_MONTH[gm[0]], m2=GM_MONTH[gm[1]];
  var ms='양력 '+m1+'~'+m2+'월';
  if(m1===2&&m2===3) ms='양력 2~3월(초봄)';
  else if(m1===4&&m2===5) ms='양력 4~5월(늦봄)';
  else if(m1===6&&m2===7) ms='양력 6~7월(한여름)';
  else if(m1===8&&m2===9) ms='양력 8~9월(초가을)';
  else if(m1===10&&m2===11) ms='양력 10~11월(늦가을)';
  else if(m1===12&&m2===1) ms='양력 12~1월(한겨울)';
  if(e0===e1) return ms+'의 '+GM_EL_MEAN[e0]+' 기운';
  return ms+'의 '+GM_EL_MEAN[e0]+' 기운과 '+GM_EL_MEAN[e1]+' 기운';
}
function gmPairShort(gm){
  var e0=BR_EL[gm[0]], e1=BR_EL[gm[1]];
  return e0===e1?GM_SHORT[e0]:(GM_SHORT[e0]+'과 '+GM_SHORT[e1]);
}

/* ---------------------------------------------------------------- 기둥 목록 */
function pillarsOf(R){
  var out=[];
  var defs=[
    ['년주','year',R.yIdx,'0~15세 · 뿌리','조상과 태어난 환경'],
    ['월주','month',R.mIdx,'16~30세 · 사회 초년','부모와 직업의 재료'],
    ['일주','day',R.dIdx,'31~45세 · 나와 배우자','나와 배우자궁'],
    ['시주','hour',R.hIdxP,'46세 이후 · 결실','자녀와 말년']
  ];
  for(var i=0;i<defs.length;i++){
    var d=defs[i];
    if(d[2]==null){ out.push({pos:d[0],key:d[1],ix:null,range:d[3],role:d[4]}); continue; }
    var s=d[2]%10,b=d[2]%12;
    out.push({
      pos:d[0],key:d[1],ix:d[2],range:d[3],role:d[4],
      stem:s,branch:b,gz:ganzhiOf(d[2]),
      sGod:S.tenGod(R.dStem,s), bGod:S.tenGod(R.dStem,(S.BR_MAIN?S.BR_MAIN[b]:[9,5,0,1,4,2,3,5,6,7,4,8][b])),
      sEl:STEM_EL[s], bEl:BR_EL[b],
      stage:stage12(R.dStem,b),
      hidden:HIDDEN[b].map(function(h,hi){ return {stem:h,god:S.tenGod(R.dStem,h),label:HIDDEN_LABEL[hi]||''}; })
    });
  }
  return out;
}

/* ---------------------------------------------------------------- 정밀 객체 */
function buildDeep(R){
  var c=S.chartCtx(R);
  var ps=pillarsOf(R);
  var live=ps.filter(function(p){ return p.ix!=null; });

  /* 1. 기둥 사이 관계 */
  var branchRels=[], stemRels=[];
  for(var i=0;i<live.length;i++) for(var k=i+1;k<live.length;k++){
    var A=live[i],B=live[k];
    var t=relType(A.branch,B.branch);
    if(t) branchRels.push({a:A.pos,b:B.pos,aBr:A.branch,bBr:B.branch,type:t,
      pair:BR_HAN[A.branch]+BR_HAN[B.branch],mean:REL_MEAN[t],w:relWeight(t)});
    if(A.stem===B.stem&&A.key!=='day'&&B.key!=='day')
      stemRels.push({a:A.pos,b:B.pos,type:'동일',pair:STEM_HAN[A.stem],mean:'같은 글자가 두 자리에 나란히 서 있습니다. 비슷한 일이 두 곳에서 겹치거나, 같은 성향이 두 번 드러나는 자리입니다.'});
    for(var h=0;h<STEM_HAP.length;h++){
      if((A.stem===STEM_HAP[h][0]&&B.stem===STEM_HAP[h][1])||(A.stem===STEM_HAP[h][1]&&B.stem===STEM_HAP[h][0])){
        var he=STEM_HAP[h][2];
        stemRels.push({a:A.pos,b:B.pos,type:'천간합',pair:STEM_HAN[A.stem]+STEM_HAN[B.stem]+'합',
          el:he,mean:'천간이 합해 '+elTxt(he)+'으로 묶입니다. 두 자리의 일이 한 덩어리로 움직이고, 그 기운이 생활의 재료가 됩니다.'});
      }
    }
    for(var q=0;q<STEM_CHUNG.length;q++){
      if((A.stem===STEM_CHUNG[q][0]&&B.stem===STEM_CHUNG[q][1])||(A.stem===STEM_CHUNG[q][1]&&B.stem===STEM_CHUNG[q][0]))
        stemRels.push({a:A.pos,b:B.pos,type:'천간충',pair:STEM_HAN[A.stem]+STEM_HAN[B.stem]+'충',
          mean:'천간이 부딪힙니다. 겉으로 드러나는 태도와 속의 계산이 어긋나 보이는 자리입니다.'});
    }
  }

  /* 1-2. 세 글자가 모인 삼합·방합 */
  [['삼합',SAMHAP],['방합',BANGHAP]].forEach(function(g){
    g[1].forEach(function(set){
      var hits=live.filter(function(p){ return set.indexOf(p.branch)>=0; });
      var seen={}, uniq=[];
      hits.forEach(function(p){ if(!seen[p.branch]){ seen[p.branch]=1; uniq.push(p); } });
      if(uniq.length>=3){
        branchRels.push({a:uniq[0].pos,b:uniq[1].pos,aBr:uniq[0].branch,bBr:uniq[1].branch,
          type:g[0],pair:set.map(function(x){return BR_HAN[x];}).join(''),
          mean:(g[0]==='삼합'?'세 글자가 모여 한 방향의 힘이 완성됐습니다. 그 기운이 생활의 중심축이 됩니다.':'세 글자가 같은 계절로 모여 그 오행이 크게 자랍니다. 한쪽으로 기울기 쉬운 대신 추진력이 큽니다.'),
          w:g[0]==='삼합'?2.4:2.0});
      }
    });
  });

  /* 2. 공망 (일주 기준 · 년주 기준) */
  var gmDay=gongmangBranches(R.dIdx), gmYear=gongmangBranches(R.yIdx);
  var gmHits=[];
  live.forEach(function(p){
    if(gmDay.indexOf(p.branch)>=0) gmHits.push({pos:p.pos,br:p.branch,from:'일주'});
    if(p.key!=='year'&&gmYear.indexOf(p.branch)>=0) gmHits.push({pos:p.pos,br:p.branch,from:'년주'});
  });
  var gmGods=live.filter(function(p){ return gmDay.indexOf(p.branch)>=0; })
                 .map(function(p){ return {pos:p.pos,god:p.bGod,grp:GOD_GROUP[p.bGod]}; });

  /* 3. 신살 */
  var sals=[];
  var base=0, brs=[R.yIdx%12,R.mIdx%12,R.dBranch];
  if(R.hIdxP!=null) brs.push(R.hIdxP%12);
  /* v101 · 삼합 기준 자리 — 예전에는 한자(申子辰)를 한글 '신자진'과 비교해 늘 3(해묘미)이 되어
     일지가 신자진·사유축·인오술인 사주는 도화·역마·화개가 통째로 어긋났다. 한글 지지로 비교한다. */
  var samBase=(function(b){
    var h=BR_KO[b];
    if('신자진'.indexOf(h)>=0) return 0;
    if('사유축'.indexOf(h)>=0) return 1;
    if('인오술'.indexOf(h)>=0) return 2;
    return 3;
  })(R.dBranch);
  var posName={};
  posName[0]='년지'; posName[1]='월지'; posName[2]='일지'; if(brs[3]!=null) posName[3]='시지';
  for(var bi=0;bi<brs.length;bi++){
    var br=brs[bi], pn=posName[bi];
    ['dohwa','yeokma','hwagae'].forEach(function(k){
      if(SAL[k].val[samBase]===br) sals.push({key:k,name:SAL[k].name,han:SAL[k].han,pos:pn,br:br,txt:SAL[k].txt,strong:(pn==='일지'||pn==='월지')});
    });
  }
  ['geumyeo','yangin','munchang','hongyeom'].forEach(function(k){
    for(var b2=0;b2<brs.length;b2++){
      if(SAL[k].val[R.dStem]===brs[b2]){
        var ok=true;
        for(var z=0;z<sals.length;z++) if(sals[z].key===k&&sals[z].br===brs[b2]) ok=false;
        if(ok) sals.push({key:k,name:SAL[k].name,han:SAL[k].han,pos:posName[b2],br:brs[b2],txt:SAL[k].txt,strong:(posName[b2]==='일지'||posName[b2]==='월지')});
      }
    }
  });
  (CHEONUL[R.dStem]||[]).forEach(function(cb){
    for(var b3=0;b3<brs.length;b3++){
      if(brs[b3]===cb&&!sals.some(function(x){return x.key==='cheonul';}))
        sals.push({key:'cheonul',name:'천을귀인',han:'天乙貴人',pos:posName[b3],br:cb,
          txt:'막힐 때 사람이 나타나는 자리. 결정적인 순간에 예상하지 못한 사람이 손을 내밉니다.',strong:true});
    }
  });
  BAEKHO.forEach(function(p){ if(R.dStem===p[0]&&R.dBranch===p[1])
    sals.push({key:'baekho',name:'백호',han:'白虎',pos:'일주',br:R.dBranch,
      txt:'강하게 부딪히는 힘. 몸을 쓰는 일·의료·현장에서 재능이 나지만, 사고와 수술을 조심해야 합니다.',strong:true}); });
  GOEGANG.forEach(function(p){ if(R.dStem===p[0]&&R.dBranch===p[1])
    sals.push({key:'goegang',name:'괴강',han:'魁罡',pos:'일주',br:R.dBranch,
      txt:'판을 뒤집는 힘. 남이 못 하는 일을 해내지만, 관계에서 강하게 밀면 사람을 잃습니다.',strong:true}); });

  /* 4. 신강·신약 근거 */
  var resEl=mod(R.dayEl+4,5);
  var mEl=BR_EL[R.mIdx%12];
  var deukRyeong=(mEl===R.dayEl||mEl===resEl);
  var dBEl=BR_EL[R.dBranch];
  var deukJi=(dBEl===R.dayEl||dBEl===resEl);
  var supportStems=0;
  live.forEach(function(p){ if(p.key==='day') return;
    if(p.sEl===R.dayEl||p.sEl===resEl) supportStems++; });
  var deukSe=supportStems>=2;
  var roots=[];
  live.forEach(function(p){
    HIDDEN[p.branch].forEach(function(h){
      if(STEM_EL[h]===STEM_EL[R.dStem]&&roots.indexOf(p.pos)<0) roots.push(p.pos);
    });
  });
  var drain=0; /* 일간을 빼앗는 글자 수 */
  live.forEach(function(p){
    if(p.sEl!==R.dayEl&&p.sEl!==resEl) drain+=1;
    if(p.bEl!==R.dayEl&&p.bEl!==resEl) drain+=1;
  });

  /* 5. 용신 계열 */
  var yong=c.yongEl;
  var heesin=mod(yong+4,5), gisin=mod(yong+3,5), gusin=mod(yong+2,5);

  /* 6. 문서 · 부동산 — deepOf에서 deep이 R에 붙은 뒤 계산합니다(해·달 읽기가 deep을 다시 참조하므로) */
  var docu=null;

  return {c:c,pillars:ps,live:live,branchRels:branchRels,stemRels:stemRels,
    gmDay:gmDay,gmYear:gmYear,gmHits:gmHits,gmGods:gmGods,sals:sals,
    deukRyeong:deukRyeong,deukJi:deukJi,deukSe:deukSe,supportStems:supportStems,
    roots:roots,drain:drain,yong:yong,heesin:heesin,gisin:gisin,gusin:gusin,docu:docu};
}
function deepOf(R){
  if(!R) return null;
  if(R.__deep) return R.__deep;
  var d=buildDeep(R);
  R.__deep=d;
  d.docu=buildDocu(R,d.c,{ps:d.live,gmDay:d.gmDay,gmHits:d.gmHits,sals:d.sals,branchRels:d.branchRels});
  return d;
}

/* ---------------------------------------------------------------- 문장 조각 */
function lineup(R){
  var d=deepOf(R);
  return d.live.map(function(p){
    return p.pos+' '+p.gz+' · '+p.sGod+'·'+p.bGod;
  }).join(' · ');
}
function interList(R){
  var d=deepOf(R), out=[];
  d.branchRels.forEach(function(r){
    out.push(r.a+' '+brT(r.aBr)+j(BR_KO[r.aBr],'와과')+' '+r.b+' '+brT(r.bBr)+' — '+r.type+'('+r.pair+'), '+r.mean+'.');
  });
  d.stemRels.forEach(function(r){
    out.push(r.a+' · '+r.b+' 천간 — '+r.type+'('+r.pair+'), '+r.mean+'.');
  });
  return out;
}
function interHTML(R,brief){
  var d=deepOf(R);
  if(!d.branchRels.length&&!d.stemRels.length)
    return '<p>네 기둥 사이에 서로 <b>어울리거나 부딪히는 자리</b>가 없습니다. 이 사주의 글자들은 서로 간섭하지 않고 <b>각자 제 몫</b>을 합니다. 그래서 운의 변화는 기둥 사이보다 <b>그해·그 10년의 기운이 어느 자리에 들어오는지</b>로 읽습니다.</p>';
  var RW={'육합':'어울림','삼합':'큰 어울림','방합':'한쪽으로 모임','충':'부딪힘','형':'얽힘','파':'끊김','해':'어긋남','원진':'서운함','동일':'같은 글자'};
  var h='<ul>';
  d.branchRels.slice().sort(function(a,b){ return Math.abs(b.w)-Math.abs(a.w); }).forEach(function(r){
    h+='<li>'+r.a+' '+brT(r.aBr)+j(BR_KO[r.aBr],'와과')+' '+r.b+' '+brT(r.bBr)+' — <b>'+(RW[r.type]||r.type)+'</b>'+(brief?'':'. '+r.mean)+'.</li>';
  });
  d.stemRels.forEach(function(r){
    h+='<li>'+r.a+' · '+r.b+'의 글자 — <b>'+(RW[r.type]||r.type)+'</b>. '+r.mean+'</li>';
  });
  return h+'</ul>';
}
function gongmangText(R,mode){
  var d=deepOf(R), gm=d.gmDay;
  var pairTxt='<b>'+gmPairWords(gm)+'</b>';
  var explain=gmPairExplain(gm);
  var shortP=gmPairShort(gm);
  var sinNote=(mode==='docu'&&gm.indexOf(8)>=0)?' 참고로 이 페이지의 신(辛)은 보석·쇠를 뜻하는 하늘 글자(천간)이고, 공망에 걸린 신(申)은 원숭이 자리를 뜻하는 땅 글자(지지)입니다 — 같은 ‘신’이지만 서로 다른 글자입니다.':'';
  /* 일주를 기준으로 본 공망만 문장에 쓴다(년주 기준과 섞이면 앞뒤가 어긋난다) */
  var hits=d.gmHits.filter(function(x){ return x.from==='일주'; });
  /* v102 · 공망(기대보다 비기 쉬운 자리) — 모호한 ‘비어 있는 자리’를 쓰지 않고, 처음 나올 때 괄호로 바로 풀어 준다 */
  var G='공망(기대보다 비기 쉬운 자리)';
  function GP(){ return '공망(기대보다 비기 쉬운 자리 — '+pairTxt+')'; }
  if(!hits.length){
    if(mode==='docu') return '계약의 눈으로 보면, 이 사주는 '+GP()+'에 해당합니다. 이 자리는 기대한 만큼 채워지기보다 늦게 채워지거나 흐려지기 쉬우니, 등기·특약·확인일자는 서류로 남겨 확인하세요.'+sinNote;
    if(mode==='sals') return '이 사주의 공망은 '+shortP+' — '+pairTxt+' 자리입니다. 표시가 강하게 걸린 자리보다 이 공망 자리에서 일이 늦게 정리되는 편이라, 그 자리의 일은 한 박자 여유를 두고 확인하세요.';
    if(mode==='ny') return '2027년에 이 사주가 공망을 맞는 자리는 '+shortP+' — '+pairTxt+' 자리입니다. 이 자리의 일은 그해에 서두를수록 늦게 정리되니, 순서를 하나씩 밟는 쪽이 빠릅니다.';
    if(mode==='love') return '관계로 보면 이 사주는 '+GP()+'입니다. 이 자리의 약속은 말로만 두면 흐려지니, 만난 그 자리에서 다음 약속을 정해두세요.';
    if(mode==='marry2') return '혼인 준비로 보면 이 사주는 '+GP()+'입니다. 두 사람이 정한 것은 그날 저녁에 서로 문자로 남겨 확인하세요.';
    if(mode==='marry') return '혼인으로 보면 이 사주는 '+GP()+'입니다. 예식과 서류는 말이 아니라 종이로 남길 때 흔들리지 않습니다.';
    if(mode==='divor') return '지금의 갈등도 '+GP()+'에서 옵니다. 확인하지 않은 것을 확인하려 할수록 말만 길어집니다.';
    if(mode==='sseom') return '썸으로 보면 이 사주는 '+GP()+'입니다. 상대의 마음을 짐작으로 채우지 말고, 한 번은 직접 물어보세요.';
    if(mode==='money') return '돈으로 보면 이 사주는 '+GP()+'입니다. 이 자리로 들어온 돈은 장부에 적지 않으면 남지 않습니다.';
    return '이 사주에서 '+G+'은 '+pairTxt+' — '+explain+'이 공망에 해당합니다. 공망은 “없다”가 아니라 기대보다 비기 쉬운 자리입니다. 다른 글자가 대신 채우는 자리라, 그 자리의 일은 늦게 채워지거나 마음처럼 남지 않기 쉬울 뿐입니다.'+sinNote;
  }
  var POSN={'년주':'태어난 해','월주':'태어난 달','일주':'나의 자리','시주':'태어난 시간'};
  var t=hits.map(function(x){ return (POSN[x.pos]||x.pos)+' '+BR_KO[x.br]+'('+BR_HAN[x.br]+')'; }).join(', ');
  var gods=d.gmGods.map(function(g){ return g.god; });
  if(mode==='docu'){
    var d2='계약의 눈으로 보면, '+shortP+'이 '+GP()+'이고 그 기운이 '+t+'에 걸려 있습니다 — 서류로 남기지 않은 약속은 그 자리에서 먼저 사라집니다.';
    if(gods.indexOf('정인')>=0||gods.indexOf('편인')>=0) d2+=' 특히 배움·문서의 기운이 공망에 걸려 있어 등기부·특약·확인일자를 직접 눈으로 확인해야 합니다.';
    if(gods.indexOf('정재')>=0||gods.indexOf('편재')>=0) d2+=' 돈의 기운도 함께 공망이라 잔금·보증금은 그 자리에서 영수증으로 확정하세요.';
    return d2+sinNote;
  }
  if(mode==='sals'){
    return '타고난 표시와 함께 보면, 이 사주의 공망은 '+shortP+' — '+pairTxt+' 자리이고 그 기운이 '+t+'에 걸려 있습니다. 표시가 강한 자리보다 이 공망 자리에서 일이 늦게 채워지는 편이라, '+t+'에 해당하는 일은 한 박자 여유를 두고 확인하세요.';
  }
  var mean='공망은 “없다”가 아니라 <b>기대보다 비기 쉬운 자리</b> — 그 자리의 일이 늦게 채워지거나 마음처럼 남지 않는 자리입니다.';
  if(gods.indexOf('정인')>=0||gods.indexOf('편인')>=0)
    mean+=' 특히 배움·문서의 기운이 공망이라 <b>서류·계약·등기</b>에서 한 번 더 확인해야 합니다. 구두 약속이 문서로 남지 않으면 나중에 증명하기 어렵습니다.';
  if(gods.indexOf('정재')>=0||gods.indexOf('편재')>=0)
    mean+=' 돈의 기운이 공망이라 <b>들어온 돈이 손에 오래 남지 않습니다</b>. 받을 것은 그 자리에서 확정하세요.';
  return '이 사주에서 '+G+'은 '+pairTxt+' — '+explain+'이 공망이고, 그 기운이 <b>'+t+'</b>에 걸려 있습니다. '+mean;
}
function sinsalHTML(R){
  var d=deepOf(R);
  if(!d.sals.length) return '<p>대표적인 신살이 뚜렷하게 걸리지 않았습니다. 신살이 없다는 것은 흠이 아니라, 삶의 결이 <b>사주 본연의 구조</b>로 더 또렷하게 드러난다는 뜻입니다.</p>';
  var order=['cheonul','geumyeo','munchang','dohwa','yeokma','hwagae','yangin','hongyeom','baekho','goegang'];
  var out=d.sals.slice().sort(function(a,b){ return order.indexOf(a.key)-order.indexOf(b.key); });
  var h='<ul>';
  out.forEach(function(s){
    h+='<li><b>'+s.name+'('+s.han+')</b> · '+s.pos+' '+BR_KO[s.br]+'('+BR_HAN[s.br]+') — '+s.txt+'</li>';
  });
  return h+'</ul>';
}
/* 여덟 글자를 통째로 읽어 준다 — “여덟 글자는 OO일주”라고 하면 두 글자만 말하게 된다 */
function eightChars(R){
  function one(ix){ return ix==null?'시주 모름':STEM_KO[ix%10]+BR_KO[ix%12]+'('+STEM_HAN[ix%10]+BR_HAN[ix%12]+')'; }
  return [one(R.yIdx),one(R.mIdx),one(R.dIdx),one(R.hIdxP)].join(' · ');
}
function strengthText(R){
  var d=deepOf(R);
  var yn=(R.strength==='강'?'강한 편':(R.strength==='약'?'약한 편':'고른 편'));
  var parts=[];
  parts.push('태어난 달이 '+brT(R.mIdx%12)+' — '+elTxt(BR_EL[R.mIdx%12])+'의 계절이라, '+(d.deukRyeong?'중심 글자가 힘을 받는 때에 태어났습니다':'중심 글자를 도와주는 계절은 아닙니다'));
  parts.push('태어난 날의 자리는 '+(d.deukJi?'중심 글자를 받쳐주는 자리입니다':'중심 글자를 쓰게 하는 자리입니다'));
  /* v103 · ‘도와주는 글자가 없다’와 ‘뿌리가 든든하다’가 바로 뒤에 붙어 모순처럼 읽히던 자리 — 두 문장을 이어서 말한다 */
  if(d.supportStems&&d.roots.length){ parts.push('주위에서 나를 돕는 글자가 '+d.supportStems+'개 있고, 뿌리도 '+d.roots.join('·')+'에 내려 있어 든든합니다'); }
  else if(d.supportStems){ parts.push('주위에서 나를 돕는 글자가 '+d.supportStems+'개 있습니다'); parts.push('다만 뿌리가 얕아 기운이 흔들리기 쉬우니, 받쳐주는 환경을 오래 두는 편이 좋습니다'); }
  else if(d.roots.length){ parts.push('겉에서 나를 직접 돕는 글자는 거의 없지만, 품고 있는 기운의 뿌리가 '+d.roots.join('·')+'에 내려 있어 혼자 서는 힘은 있습니다'); }
  else { parts.push('주위에서 나를 돕는 글자가 거의 없고 뿌리도 얕아, 환경을 받쳐주는 쪽이 중요합니다'); }
  return '이 사주의 중심 글자는 <b>'+yn+'</b>입니다. '+parts.join('. ')+'. 그래서 '+S.STRENGTH_TXT[R.strength].adv;
}
function yongText(R){
  var d=deepOf(R), c=d.c;
  var why=(R.strength==='약')
    ? '중심 글자가 얇아서, 나를 낳아주는 <b>'+elTxt(d.yong)+'</b>의 기운이 뿌리를 세워줍니다.'
    : (R.strength==='강'
      ? '중심 글자가 넉넉해서, 넘치는 힘을 밖으로 내보내는 <b>'+elTxt(d.yong)+'</b>의 기운이 약이 됩니다.'
      : '크게 기울지 않아서, 가장 적은 <b>'+elTxt(d.yong)+'</b>의 기운을 채우는 것이 가장 효율적입니다.');
  return why+' 함께 채우면 좋은 기운은 <b>'+elTxt(d.heesin)+'</b>, 조심할 기운은 <b>'+elTxt(d.gisin)+'</b>, 애써도 남지 않기 쉬운 기운은 <b>'+elTxt(d.gusin)+'</b>입니다. 조심할 기운이 해나 달로 들어오는 때에는 같은 노력도 결과가 늦게 오니, 계약과 큰 지출을 그 시기에 몰지 마세요.';
}

/* ---------------------------------------------------------------- 해·달 읽기 */
function yearRead(R,y){
  var d=deepOf(R), c=d.c;
  var ix=mod(y-4,60), s=ix%10, b=ix%12;
  var g=tenGod(R.dStem,s), grp=GOD_GROUP[g];
  var sel=STEM_EL[s], bel=BR_EL[b];
  var rels=[];
  d.live.forEach(function(p){
    var t=relType(p.branch,b);
    if(t&&t!=='동일') rels.push({pos:p.pos,type:t});
  });
  tripleWith(d.live,b).forEach(function(h){ rels.push({pos:h.pos,type:h.type}); });
  var isGong=(d.gmDay.indexOf(b)>=0);
  var yong=(sel===d.yong||bel===d.yong), hee=(sel===d.heesin||bel===d.heesin),
      gi=(sel===d.gisin||bel===d.gisin), gu=(sel===d.gusin||bel===d.gusin);
  var score=0;
  if(grp==='재성') score+=2; if(grp==='관성') score+=1.5; if(grp==='식상') score+=1.5;
  if(grp==='인성') score+=1; if(grp==='비겁') score+=(R.strength==='강'?-1:0.5);
  if(yong) score+=2; if(hee) score+=1.5; if(gi) score-=2; if(gu) score-=0.5;
  rels.forEach(function(r){ score+=relWeight(r.type); });
  if(isGong) score-=1.2;
  var tone=score>=3?'open':(score<=-1.5?'hold':'mixed');
  var bits=[];
  bits.push(y+'년 '+ganzhiOf(ix)+' — '+stT(s)+j(STEM_KO[s],'은는')+' '+elTxt(sel)+'의 기운으로 <b>'+g+'</b>, '+brT(b)+j(BR_KO[b],'은는')+' '+elTxt(bel)+'의 기운으로 <b>'+S.tenGod(R.dStem,(S.BR_MAIN?S.BR_MAIN[b]:[9,5,0,1,4,2,3,5,6,7,4,8][b]))+'</b>입니다.');
  if(rels.length){ var POSN={'년주':'태어난 해','월주':'태어난 달','일주':'나','시주':'태어난 시간'};
    var RWY={'육합':'어울림','삼합':'큰 어울림','방합':'한쪽으로 모임','충':'부딪힘','형':'얽힘','파':'끊김','해':'어긋남','원진':'서운함','동일':'같은 글자'};
    var relTxt=rels.map(function(r){ var pn=POSN[r.pos]||'다른'; return pn+(pn==='나'?'':' 자리')+'와 '+(RWY[r.type]||r.type); }).join(', ');
    bits.push('내 사주에서는 '+S.josaRo(relTxt)+' 만납니다.'); }
  else bits.push('내 사주 안에서 크게 부딪히는 자리는 없습니다.');
  bits.push(yong?'용신 '+EL_KO[d.yong]+j(EL_KO[d.yong],'이가')+' 직접 들어와 막힌 것이 풀리는 해입니다.':(hee?'희신 '+EL_KO[d.heesin]+j(EL_KO[d.heesin],'이가')+' 들어와 용신을 받쳐줍니다.':(gi?'기신 '+EL_KO[d.gisin]+j(EL_KO[d.gisin],'이가')+' 들어오는 해라 벌인 일이 늦게 정리됩니다.':(gu?'구신 '+EL_KO[d.gusin]+j(EL_KO[d.gusin],'이가')+' 들어와 애쓴 만큼 남지 않기 쉬운 해입니다.':'용신도 기신도 직접 들어오지 않아 평소의 구조가 그대로 이어집니다.'))));
  if(isGong) bits.push('이 해의 '+brT(b)+j(BR_KO[b],'은는')+' 공망이라 약속이 미뤄지거나 문서가 늦어질 수 있습니다.');
  return {y:y,ix:ix,gz:ganzhiOf(ix),stem:s,branch:b,g:g,grp:grp,sEl:sel,bEl:bel,
    rels:rels,isGong:isGong,yong:yong,hee:hee,gi:gi,gu:gu,score:score,tone:tone,
    why:bits.join(' '),
    short:(tone==='open'?'문이 열리는 해':(tone==='hold'?'버티는 해':'오르내리는 해'))};
}
function monthRead(R,y,m){
  var d=deepOf(R);
  var mp=S.monthPillarOf(y,m), s=mp.stem, b=mp.branch;
  var g=tenGod(R.dStem,s), grp=GOD_GROUP[g];
  var sel=STEM_EL[s], bel=BR_EL[b];
  var rels=[];
  d.live.forEach(function(p){ var t=relType(p.branch,b); if(t&&t!=='동일') rels.push({pos:p.pos,type:t}); });
  tripleWith(d.live,b).forEach(function(h){ rels.push({pos:h.pos,type:h.type}); });
  var sco=0;
  if(grp==='재성') sco+=1.5; if(grp==='관성') sco+=1; if(grp==='식상') sco+=1; if(grp==='인성') sco+=0.8;
  if(sel===d.yong||bel===d.yong) sco+=1.5;
  if(sel===d.heesin||bel===d.heesin) sco+=1;
  if(sel===d.gisin||bel===d.gisin) sco-=1.5;
  rels.forEach(function(r){ sco+=relWeight(r.type); });
  return {y:y,m:m,stem:s,branch:b,gz:ganzhiOf(mp.idx),g:g,grp:grp,rels:rels,score:sco,
    tone:sco>=2?'open':(sco<=-1?'hold':'mixed'),isGong:(d.gmDay.indexOf(b)>=0)};
}
function monthWhy(R,y,m){
  var r=monthRead(R,y,m);
  var bits=[y+'.'+(m<10?'0'+m:m)+' '+r.gz+' · '+r.g];
  if(r.rels.length) bits.push(r.rels.map(function(x){ return x.pos+'와 '+x.type; }).join('·'));
  return bits.join(' · ');
}

/* ---------------------------------------------------------------- 문서 · 부동산 */
function buildDocu(R,c,ctx){
  var ps=ctx.ps;
  var inCnt=c.grp['인성'], jaeCnt=c.grp['재성'], gwanCnt=c.grp['관성'], sikCnt=c.grp['식상'], biCnt=c.grp['비겁'];
  var hidIn=hid(R,'인성'), hidGwan=hid(R,'관성'), hidJae=hid(R,'재성'); /* v93 · 품은 기운(지장간) 중기·여기 */
  var jeong=c.gc['정인'], pyeon=c.gc['편인'], jeongjae=c.gc['정재'], pyeonjae=c.gc['편재'];
  var toCnt=R.count[2];
  var gmIn=ps.filter(function(p){ return ctx.gmDay.indexOf(p.branch)>=0&&GOD_GROUP[p.bGod]==='인성'; });
  var gmJae=ps.filter(function(p){ return ctx.gmDay.indexOf(p.branch)>=0&&GOD_GROUP[p.bGod]==='재성'; });
  var gongHits=ctx.gmHits||[];

  var inPos=[], jaePos=[], gwanPos=[];
  ps.forEach(function(p){
    if(GOD_GROUP[p.bGod]==='인성') inPos.push(p.pos+' '+BR_HAN[p.branch]);
    if(GOD_GROUP[p.bGod]==='재성') jaePos.push(p.pos+' '+BR_HAN[p.branch]);
    if(GOD_GROUP[p.bGod]==='관성') gwanPos.push(p.pos+' '+BR_HAN[p.branch]);
  });

  var score=50;
  /* v93 · 겉이 0개라도 품고 있는 기운에 숨어 있으면 그 뿌리만큼 감점을 덜한다 */
  score+= (inCnt===0?-14+(hidIn>0?Math.min(8,hidIn*4):0):(inCnt<=2?12:inCnt===3?4:-4));
  score+= (gwanCnt===0?-10+(hidGwan>0?Math.min(8,hidGwan*3):0):(gwanCnt<=2?10:4));
  score+= (jaeCnt===0?-12+(hidJae>0?Math.min(8,hidJae*4):0):(jaeCnt<=2?10:jaeCnt===3?4:-2));
  score+= (toCnt>=2?8:(toCnt===1?3:-2));
  score+= (R.strength==='강'?4:(R.strength==='약'?-4:2));
  var relW=0, relTxt=[];
  (ctx.branchRels||[]).forEach(function(r){ relW+=r.w; });
  score+=Math.max(-10,Math.min(10,relW*1.4));
  if(gmIn.length) score-=8;
  if(gmJae.length) score-=5;
  if(ctx.sals.some(function(s){return s.key==='geumyeo';})) score+=10;
  if(ctx.sals.some(function(s){return s.key==='yangin';})) score+=3;
  if(jeong>=2) score+=4;
  if(pyeonjae>=2&&R.strength==='약') score-=6;
  score=Math.max(8,Math.min(96,Math.round(score)));

  var grade=score>=72?'강한 편':(score>=58?'위험 없이 진행 가능한 편':(score>=44?'조건을 갖추면 가능한 편':'구조를 먼저 세워야 하는 편'));

  /* 유형별 적합도 */
  var types=[
    {k:'live',label:'실거주 매수',why:'',s:0},
    {k:'cheong',label:'청약·분양',why:'',s:0},
    {k:'rent',label:'수익형·임대',why:'',s:0},
    {k:'jeonse',label:'전세·보증금 계약',why:'',s:0}
  ];
  function setType(k,s,why){ types.forEach(function(t){ if(t.k===k){ t.s=Math.max(0,Math.min(99,Math.round(s))); t.why=why; } }); }
  setType('live', 40+ (jaeCnt*6)+(gwanCnt*5)+(inCnt*4)+(toCnt*4)+(R.strength==='약'?-10:4)+(gmIn.length?-8:0)
      +(gwanCnt===0&&hidGwan>0?Math.min(6,hidGwan*2):0)+(inCnt===0&&hidIn>0?Math.min(6,hidIn*3):0)+(jaeCnt===0&&hidJae>0?Math.min(6,hidJae*3):0),
    (jaeCnt&&gwanCnt&&inCnt?'재성(실물)·관성(명의)·인성(등기)이 모두 있어 <b>사서 명의를 넘기는 순서</b>가 자연스럽습니다.'
      :(jaeCnt&&inCnt&&gwanCnt===0&&hidGwan>0?'실물(재성)·등기(인성)는 있는데 관성은 겉에 없고 '+hidWhere(R,'관성')+'에 숨어 있습니다. 매수는 되지만 <b>명의를 넘기는 순서</b>는 직접 챙겨야 합니다.'
      :'세 요소 중 하나가 비어 있어, 매수는 가능하나 명의·자금 순서를 따로 챙겨야 합니다.')));
  setType('cheong', 40+(gwanCnt*7)+(inCnt*5)+(jeong*3)+(R.strength==='약'?-6:3)+(pyeonjae>=2?-6:0)+(gwanCnt===0&&hidGwan>0?Math.min(6,hidGwan*2):0),
    (gwanCnt>=1?'관성이 있어 <b>공적 절차(청약·심사·자격)</b>에서 유리합니다. 서류를 직접 챙기는 인성도 힘이 됩니다.'
      :(hidGwan>0?'겉으로 드러난 관성은 없지만 '+hidWhere(R,'관성')+'에 숨어 있어, <b>공적 절차(청약·심사·자격)</b>에 조용히 버티는 힘은 있습니다. 서류를 직접 챙기면 더 안전합니다.'
      :'관성이 얇아 청약·심사 같은 절차에서 서류 누락이 생기기 쉬운 구조입니다.')));
  setType('rent', 40+(pyeonjae*6)+(sikCnt*5)+(biCnt*3)+(R.strength==='강'?8:-6)+(inCnt?4:0),
    (pyeonjae>=1?'편재가 있어 <b>돌아가는 현금(월세·임대)</b>을 다루는 감각이 있습니다.':'편재가 얇아 임대·수익형은 관리 부담이 먼저 커집니다.'));
  setType('jeonse', 40+(inCnt*6)+(gwanCnt*4)+(jeong*4)-(gongHits.length*6)-(gmIn.length*10)+(ctx.branchRels.some(function(r){return r.type==='충';})?-8:0)+(gwanCnt===0&&hidGwan>0?Math.min(4,hidGwan*2):0),
    (gmIn.length?'인성이 공망이라 <b>보증금·계약서</b>에서 확인이 한 번 더 필요합니다.'
      :(gwanCnt===0&&hidGwan>0?'관성은 겉에 없지만 '+hidWhere(R,'관성')+'에 숨어 있습니다. <b>등기·확정일자 확인</b>은 직접 하면 보증금 사고를 막을 수 있습니다.'
      :(gwanCnt===0?'관성이 없어 <b>등기·확정일자 확인</b>을 남에게 맡기면 위험합니다. 보증금 계약은 직접 확인하는 쪽이 맞습니다.'
      :'인성과 관성이 받쳐줘 계약서와 등기 확인만 지키면 보증금 사고는 적은 구조입니다.'))));
  types.sort(function(a,b){ return b.s-a.s; });

  /* 해·달 타이밍 */
  var years=[];
  for(var yy=(R.seun&&R.seun[0])?R.seun[0].year:new Date().getFullYear(); yy<((R.seun&&R.seun[0])?R.seun[0].year:new Date().getFullYear())+6; yy++){
    var rd=yearRead(R,yy);
    var dscore=0, why=[];
    if(rd.grp==='인성'){ dscore+=3; why.push('인성(문서·등기)이 세운으로 들어옵니다'); }
    if(rd.grp==='재성'){ dscore+=2.5; why.push('재성(실물·자금)이 들어옵니다'); }
    if(rd.grp==='관성'){ dscore+=1.5; why.push('관성(명의·관청)이 함께 옵니다'); }
    if(rd.bEl===2||rd.sEl===2){ dscore+=1.5; why.push('토(土)의 기운이 들어와 부동산과 맞닿습니다'); }
    if(rd.yong){ dscore+=2; why.push('용신이 들어옵니다'); }
    if(rd.gi){ dscore-=2; why.push('기신이 들어와 서류가 늦어집니다'); }
    rd.rels.forEach(function(r){
      if(r.type==='합'||r.type==='육합'||r.type==='삼합'){ dscore+=1.4; why.push(r.pos+'와 '+r.type); }
      if(r.type==='충'){ dscore-=2.2; why.push(r.pos+'와 충'); }
      if(r.type==='형'||r.type==='파'){ dscore-=1; why.push(r.pos+'와 '+r.type); }
    });
    if(rd.isGong){ dscore-=1.5; why.push('지지가 공망'); }
    years.push({y:yy,gz:rd.gz,g:rd.g,score:dscore,why:why});
  }
  years.sort(function(a,b){ return b.score-a.score; });
  var clean=years.filter(function(y){ return !y.why.some(function(w){ return w.indexOf('기신')>=0||w.indexOf('공망')>=0; }); });
  var bestClean=clean.length?clean[0]:null;
  /* v94 · (6) 시기와 함정 — 올해를 뺀 다음 다섯 해를 연도순 그대로 담는다(2027→2031).
     기존 years(점수 내림차순 6개)는 다른 장의 첫 창·매매운이 그대로 쓰므로 순서·길이를 바꾸지 않는다. */
  var cyNext=new Date().getFullYear();
  var next5=years.filter(function(y){ return y.y>cyNext; }).sort(function(a,b){ return a.y-b.y; });
  if(next5.length<5) next5=years.slice().sort(function(a,b){ return a.y-b.y; }).slice(-5);
  var ranked5=next5.slice().sort(function(a,b){ return b.score-a.score; });
  var clean5=ranked5.filter(function(y){ return !y.why.some(function(w){ return w.indexOf('기신')>=0||w.indexOf('공망')>=0; }); });
  var winFirst=clean5[0]||null, winSecond=clean5[1]||null;
  next5.forEach(function(y){
    y.clean=!y.why.some(function(w){ return w.indexOf('기신')>=0||w.indexOf('공망')>=0; });
    y.top=(ranked5[0]&&y.y===ranked5[0].y);
    y.win=(winFirst&&y.y===winFirst.y)?1:((winSecond&&y.y===winSecond.y)?2:0);
  });

  var months=[];
  var now=new Date(), y0=now.getFullYear(), m0=now.getMonth()+1;
  for(var i=0;i<14;i++){
    var mr=monthRead(R,y0,m0);
    var ms=0, mw=[];
    if(mr.grp==='인성'){ ms+=3; mw.push('인성'); }
    if(mr.grp==='재성'){ ms+=2; mw.push('재성'); }
    if(mr.grp==='관성'){ ms+=1; mw.push('관성'); }
    if(mr.bEl===2||mr.sEl===2){ ms+=1; mw.push('토'); }
    mr.rels.forEach(function(r){
      if(r.type==='육합'||r.type==='합'||r.type==='삼합'){ ms+=1.2; mw.push(r.pos+' 합'); }
      if(r.type==='충'){ ms-=2; mw.push(r.pos+' 충'); }
      if(r.type==='형'||r.type==='파'||r.type==='해'){ ms-=0.8; mw.push(r.pos+' '+r.type); }
    });
    if(mr.isGong){ ms-=1; mw.push('공망'); }
    months.push({y:y0,m:m0,gz:mr.gz,g:mr.g,score:ms,why:mw});
    m0++; if(m0>12){ m0=1; y0++; }
  }
  var goodMonths=months.slice().sort(function(a,b){ return b.score-a.score; }).slice(0,3);
  var badMonths=months.slice().sort(function(a,b){ return a.score-b.score; }).slice(0,2);

  /* 조심할 것 */
  var traps=[];
  if(gmIn.length) traps.push('인성이 공망('+gmIn.map(function(p){return p.pos;}).join('·')+') — 계약서·등기·특약을 <b>내 눈으로</b> 확인하지 않으면 나중에 증명할 것이 남지 않습니다.');
  if(ctx.branchRels.some(function(r){return r.type==='형';})) traps.push('원국에 형(刑)이 있어 서류가 꼬이기 쉽습니다. 잔금일·등기 접수일을 한 사람에게만 맡기지 마세요.');
  if(pyeonjae>=2&&R.strength==='약') traps.push('편재가 많고 일간이 약해 <b>대출로 판을 키우는 방식</b>이 가장 위험합니다. 상환액이 월 소득의 30%를 넘으면 그 매수는 이 사주에 맞지 않습니다.');
  if(inCnt===0) traps.push(hidIn>0?'인성은 겉에 없지만 '+hidWhere(R,'인성')+'에 숨어 있습니다. 그래도 문서를 “나중에” 보는 습관이 생기기 쉬우니, 계약 전 확인 목록 세 가지(등기부·건축물대장·선순위 보증금)를 종이에 적고 가세요.':'인성이 없어 문서를 “나중에” 보는 습관이 생깁니다. 계약 전 확인 목록 세 가지(등기부·건축물대장·선순위 보증금)를 종이에 적고 가세요.');
  if(inCnt>=4) traps.push('인성이 많아 문서를 오래 검토하다 <b>타이밍</b>을 놓칩니다. 검토 기한을 3일로 정해두세요.');
  if(!traps.length) traps.push('원국 구조가 문서와 자산에 유리하게 짜여 있습니다. 다만 계약 당일 <b>구두 약속</b>을 특약에 넣는 습관은 그대로 두세요.');

  return {score:score,grade:grade,bestClean:bestClean,inCnt:inCnt,jaeCnt:jaeCnt,gwanCnt:gwanCnt,sikCnt:sikCnt,biCnt:biCnt,
    hidIn:hidIn,hidGwan:hidGwan,hidJae:hidJae,
    jeong:jeong,pyeon:pyeon,jeongjae:jeongjae,pyeonjae:pyeonjae,toCnt:toCnt,
    inPos:inPos,jaePos:jaePos,gwanPos:gwanPos,gmIn:gmIn,gmJae:gmJae,gongHits:gongHits,
    types:types,years:years,next5:next5,winFirst:winFirst,winSecond:winSecond,top5:ranked5[0]||null,
    goodMonths:goodMonths,badMonths:badMonths,traps:traps,
    best:years[0],second:years[1],worst:years[years.length-1]};
}

/* ---------------------------------------------------------------- 2026 직업 · 사업 지도 */
var CAREER26={
 '비겁':{
  '비견':['1인 에이전시(브랜드·마케팅·디자인 외주)','프리랜서 전문가(개발·번역·영상편집·사진)','전문직 개인사무소(세무·노무·법무·행정사)','버티컬 커뮤니티·멤버십 운영','B2B 아웃소싱 파트너사','독립 컨설턴트(조직·교육·브랜딩)','1인 출판·전자책 제작','핸드메이드·공방 브랜드','스튜디오형 제작사(2인 이하)','개인 병의원·상담실'],
  '겁재':['파트너십 공동 창업(2~3인 스튜디오)','구독형 멤버십·클럽 비즈니스','영업 대행·총판·지사 운영','공동구매·공동 브랜드 런칭','스포츠·레저·취미 클래스 사업','프랜차이즈 다점포 운영','중개·매칭 플랫폼 사업','이벤트·행사 기획사','동업형 요식·카페 사업','지식 공유 커뮤니티 플랫폼'],
  'default':['1인 사업(전문성 기반)','프리랜서·외주 파트너','커뮤니티·네트워크 사업','독립 컨설턴트','소규모 제작 스튜디오']
 },
 '식상':{
  '식신':['지식콘텐츠 크리에이터(블로그·뉴스레터·유튜브)','온라인 클래스 제작·퍼블리싱','리빙·푸드 콘텐츠 커머스','핸드메이드·굿즈 브랜드','교육 콘텐츠 커리큘럼 설계','요리·베이킹·반찬 사업','원예·반려동물 콘텐츠','독립서점·북큐레이션','푸드 스타일리스트·푸드디렉터','여행·숙박 콘텐츠 기획'],
  '상관':['콘텐츠·영상 기획·연출','브랜드 스토리텔링·크리에이티브 디렉팅','퍼포먼스 마케팅 AE','강의·웨비나·팟캐스트 진행','브랜드 커머스·라이브커머스 기획','카피라이터·콘텐츠 에디터','영상 크리에이터·모션그래픽','웹툰·일러스트 작가','공연·뮤지컬 기획','스피치·보이스 코치'],
  'default':['콘텐츠 제작·퍼블리싱','크리에이터·강연','브랜드 커머스 기획','교육·기획','디자인·영상']
 },
 '재성':{
  '정재':['스마트스토어·브랜드 유통 운영','리테일 MD·상품기획','자산관리·부동산 중개·투자 분석','B2B 영업·거래처 관리','구독·정기결제 커머스','회계·세무·경리 실무','물류·재고 관리','프랜차이즈 매장 운영','보험·금융 설계','구매·소싱 담당'],
  '편재':['공동구매·셀렉트숍 운영','글로벌 셀링(아마존·쇼피·라쿠텐)','B2B 납품·도매 유통','라이브커머스·커머스 MD','부동산 임대·수익형 자산 운영','무점포 브랜드·팝업 커머스','수입·유통·무역 에이전트','경매·공매 투자','식자재·농산물 유통','여행·항공 예약 대행'],
  'default':['커머스·유통·영업','자산 운용·중개','B2B 거래 기획','재무·회계','구매·물류']
 },
 '관성':{
  '정관':['공무원·공공기관','대기업 전략기획·PM','인사조직·노무 관리','법률·컴플라이언스·감사','품질·인증·규제 대응','공공사업·정책 용역 PM','학교·교육행정','병원 행정·보험심사','회계법인·감정평가','비영리단체·협회 운영'],
  '편관':['제복직·보안·치안(경찰·소방·교정)','안전·리스크 관리(산업안전·재난)','시설·현장 안전관리','재난·안전 컨설팅','프로젝트 총괄(PMO)·위기관리','생산·물류 운영 관리','건설·현장 관리','품질보증(QA) 총괄','프랜차이즈 본사 운영·슈퍼바이저','스타트업 COO·운영총괄'],
  'default':['조직 관리·기획','자격·인증 기반 전문직','운영 시스템 총괄','공공·행정','품질·안전']
 },
 '인성':{
  '정인':['교육 플랫폼 커리큘럼 운영','에듀테크 콘텐츠 기획·운영','데이터·GIS 분석','출판·전자책·IP 라이선싱','자격·연수 프로그램 운영','리서치·데이터 분석','도서관·기록물 관리','평생교육·HRD 담당','심리상담·코칭','박물관·문화재 해설'],
  '편인':['AI 자동화·프롬프트 컨설팅','전문 자문(세무·노무·특허·감정)','번역·감수·교정·에디팅','온라인 강의 런칭·운영','데이터 라벨링·콘텐츠 검수','연구원·랩 매니저','의료·약학 연구 지원','UX 리서치','아카이브·정보 설계','명상·요가·웰니스 지도'],
  'default':['교육·연구·자문','콘텐츠 기획·출판','데이터·리서치','상담·코칭','번역·편집']
 }
};
var BIZ26={
 'sik_jae':['숏폼·블로그로 유입 → 스마트스토어·공동구매로 전환','온라인 클래스 → 전자책 → 1:1 코칭으로 이어지는 지식 퍼널','콘텐츠 IP를 브랜드 협찬·라이선싱으로 확장'],
 'in_gwan':['기업·공공 교육 위탁(HRD·평생교육) 수주','자격·인증 과정 운영(민간자격 등록)','정책·연구 용역과 보고서 사업'],
 'jae_only':['B2B 납품·도매로 회전을 만드는 유통','리테일 MD·PB 상품 기획','수익형 부동산·임대 운영'],
 'bi_sik':['1인 브랜드(강의·전자책·굿즈)','2~3인 크리에이터 스튜디오','커뮤니티 멤버십 + 오프라인 모임'],
 'gwan_only':['프랜차이즈 본사·가맹 운영 대행','기업 운영 대행(백오피스·인사·총무)','인증·심사·컨설팅'],
 'in_only':['전자책·강의자료 퍼블리싱','자격·교육 콘텐츠 제작 대행','리서치·리포트 구독 서비스'],
 'default':['작은 검증 후 확장하는 부업','플랫폼에 얹는 형태의 판매']
};
var ELE_DOMAIN26=[
 '기획·출판·교육·콘텐츠','미디어·마케팅·뷰티·F&B','부동산·유통·행정·커머스 운영','금융·법률·IT·엔지니어링','데이터·연구·물류·심리상담'
];
/* ================================================================
   v97 · 세 겹 입체 분석 — 겉(원국) · 속(지장간) · 시기(대운·세운)
   ================================================================ */
var GRPS=['비겁','식상','재성','관성','인성'];
var GRP_PLAIN={'비겁':'나·동료의 기운','식상':'표현의 기운','재성':'돈의 기운','관성':'자리의 기운','인성':'배움의 기운'};
var GRP_SHORT={'비겁':'내 힘','식상':'표현','재성':'돈','관성':'자리','인성':'배움'};
var GRP_PUNCH={'비겁':'내 힘','식상':'표현','재성':'돈','관성':'조직과 자리','인성':'배움과 문서'};
var GRP_FLOW={'비겁':'내 힘의 흐름','식상':'표현의 흐름','재성':'돈의 흐름','관성':'자리의 흐름','인성':'배움의 흐름'};
var GRP_PERSON={'비겁':'내 이름을 걸고 판을 여는 사람','식상':'자유롭게 내 일을 벌이는 사람','재성':'돈과 기회를 현실로 바꾸는 사람','관성':'규칙과 자리 안에서 신뢰를 쌓는 사람','인성':'배우고 정리해 남에게 건네는 사람'};
var GRP_HIDDEN_WHY={
 '관성':'겉의 인상은 자유로워 보여도, 안에는 기준·책임·조직의 운이 숨어 있습니다. 공적인 자리·자격·조직의 절차가 인생의 숨은 축을 이루고, 직함은 늦게 따라와도 한 번 자리를 잡으면 오래 버팁니다.',
 '재성':'겉으로는 돈을 앞세우지 않는 사람 같지만, 안에 돈을 쥐는 감각과 현실감이 숨어 있습니다. 수입의 두 번째 줄이 이 숨은 기운에서 열립니다.',
 '인성':'겉으로는 배움을 앞세우지 않지만, 안에 자격·문서·배움의 뿌리가 숨어 있습니다. 공부·자격·계약이 당신을 지켜주는 숨은 방패입니다.',
 '식상':'겉으로 표현이 앞서지 않아도, 안에 만들고 알리는 재능이 숨어 있습니다. 결과물을 꺼내는 순간 사람들이 알아봅니다.',
 '비겁':'겉으로는 남에게 기대는 사람 같지만, 안에 내 힘으로 서려는 뿌리가 숨어 있습니다. 결정의 순간에 혼자 버티는 힘이 나옵니다.'
};
var GRP_OPEN_FIELD={'관성':'조직·자격·절차가 문서로 남는 자리','재성':'돈의 규모가 숫자로 보이는 자리','식상':'만든 결과물이 밖에서 평가받는 자리','인성':'자격·학위·교육처럼 배움이 문서로 남는 자리','비겁':'내 이름을 걸고 직접 책임지는 자리'};
var GRP_OPEN_SENT={
 '관성':'자리가 실제로 열리는 구간입니다.',
 '재성':'돈의 크기가 바뀌는 구간입니다.',
 '식상':'만든 것이 밖으로 나오는 구간입니다.',
 '인성':'배우고 자격을 쌓는 구간입니다.',
 '비겁':'내 이름으로 판을 여는 구간입니다.'
};
var GRP_NONE_SOLVE={
 '관성':'자리의 기운은 겉에도 속에도 없습니다. 타고난 조직운이 아니라, 자격·규칙·절차를 스스로 만들고 그 기운이 들어오는 해에 결정을 몰아넣는 방식으로 채워 쓰는 사주입니다.',
 '재성':'돈의 기운은 겉에도 속에도 없습니다. 큰 돈을 좇기보다 사람·실력·평판이 재산이 되고, 돈의 기운이 들어오는 해에 수입 구조를 정리하는 방식으로 채우는 사주입니다.',
 '인성':'배움의 기운은 겉에도 속에도 없습니다. 학교·자격보다 현장 경험으로 배우고, 문서·계약은 한 박자 더 확인하는 습관으로 채워 쓰는 사주입니다.',
 '식상':'표현의 기운은 겉에도 속에도 없습니다. 말과 재주보다 결과물과 기록으로 보여주는 방식, 그리고 표현의 기운이 들어오는 해에 공개하는 방식으로 채워 쓰는 사주입니다.',
 '비겁':'나·동료의 기운은 겉에도 속에도 없습니다. 혼자 밀어붙이기보다 좋은 시스템·동료·환경에 얹히고, 그 기운이 들어오는 해에 내 이름을 거는 방식으로 채워 쓰는 사주입니다.'
};
/* 받침에 맞춰 조사를 고른다 — 값이 괄호·따옴표로 끝나도 마지막 한글 음절로 판단 */
function hasJongStr(s){ for(var i=s.length-1;i>=0;i--){ var c=s.charCodeAt(i); if(c>=0xAC00&&c<=0xD7A3) return ((c-0xAC00)%28)!==0; } return false; }
function jp(s, pair){ return hasJongStr(s)?pair[0]:pair[1]; }
function qs(s, pair){ return "'"+s+"'"+jp(s,pair); }
function qro(s){ return "'"+s+"'"+jp(s,['으로','로']); }
function sub(s){ return s+jp(s,['이','가']); }
function ji(s){ return s+jp(s,['이지만','지만']); }

function daeunList(R){
  var out=[], cur=R.curDaeun;
  for(var i=0;i<R.daeun.length;i++){
    var dn=R.daeun[i], s=dn.idx%10, b=dn.idx%12, god=tenGod(R.dStem,s);
    out.push({i:i, idx:dn.idx, gz:ganzhiOf(dn.idx), stem:s, branch:b, god:god, grp:GOD_GROUP[god],
      from:dn.from, to:dn.to, cur:i===cur, next:i===cur+1, past:dn.to<R.age});
  }
  return out;
}
function runLen(dns, from, grp){
  var n=0;
  for(var i=from;i<dns.length&&dns[i];i++){ if(dns[i].grp!==grp) break; n++; }
  return n;
}
/* 겉·속·시기를 한 덩어리로 — 모든 테마가 같은 기준으로 읽는다 */
function hiddenLayers(R){
  if(R.__layers) return R.__layers;
  var c=S.chartCtx(R), hd=c.hid||{grp:{},gc:{},items:[],byGrp:{}};
  var dns=daeunList(R), cur=dns[R.curDaeun]||null, next=dns[R.curDaeun+1]||null;
  var yrd=yearRead(R, new Date().getFullYear());
  var out={outer:{grp:c.grp,gc:c.gc,topGrp:c.topGrp,topGod:c.topGodInGrp},
    inner:{grp:hd.grp,gc:hd.gc,items:hd.items||[]}, daeun:dns, cur:cur, next:next, year:yrd, grp:{}};
  GRPS.forEach(function(g){
    var o=c.grp[g]||0, h=(hd.grp&&hd.grp[g])||0, items=(hd.byGrp&&hd.byGrp[g])||[];
    var state=(o>0&&h>0)?'both':(o>0?'outer':(h>0?'hidden':'none'));
    out.grp[g]={grp:g, outer:o, hidden:h, items:items, where:hidWhere(R,g), state:state,
      curOn:!!(cur&&cur.grp===g), nextOn:!!(next&&next.grp===g),
      daeunRun:(cur&&cur.grp===g)?runLen(dns,R.curDaeun,g):0,
      yearOn:(yrd.grp===g)};
  });
  R.__layers=out;
  return out;
}
/* 지금 읽어야 할 숨은 기운 — 겉에 없는데 속에 뚜렷하게 숨어 있는 쪽 */
function hiddenFocus(R){
  var L=hiddenLayers(R), best=null;
  GRPS.forEach(function(g){
    var s=L.grp[g]; if(!s.hidden) return;
    var sc=s.hidden*2-s.outer+(s.outer===0?3:0)+(s.curOn||s.nextOn?1:0);
    if(!best||sc>best.sc) best={g:g, sc:sc, outer:s.outer, hidden:s.hidden};
  });
  if(!best) return null;
  if(best.outer===0||best.hidden>=best.outer) return L.grp[best.g];
  return null;
}
function topHiddenGods(R, grp){
  var ho=S.hiddenOf?S.hiddenOf(R):null, out=[], cnt={};
  if(!ho||!ho.items) return out;
  for(var i=0;i<ho.items.length;i++){ var it=ho.items[i]; if(it.grp!==grp) continue;
    if(!cnt[it.god]){ cnt[it.god]=0; out.push(it.god); } cnt[it.god]++; }
  out.sort(function(a,b){ return cnt[b]-cnt[a]; });
  return out;
}
function mergeRoles(grp, gods, n){
  var out=[], cap=n||4, lists=[];
  (gods||[]).forEach(function(g){ if(CAREER26[grp]&&CAREER26[grp][g]) lists.push(CAREER26[grp][g]); });
  for(var k=0;k<12&&out.length<cap;k++){
    for(var i=0;i<lists.length&&out.length<cap;i++){ var v=lists[i][k]; if(v&&out.indexOf(v)<0) out.push(v); }
  }
  if(!out.length){ var d=(CAREER26[grp]&&CAREER26[grp]['default'])||[]; out=d.slice(0,cap); }
  return out;
}
/* 겉 0개 + 속 >=1개 — 숨은 직무 블록 */
function hiddenCareerParts(R){
  var L=hiddenLayers(R), out=[];
  GRPS.forEach(function(g){
    var s=L.grp[g];
    if(s.hidden>0&&s.outer===0){
      var gods=topHiddenGods(R,g);
      out.push({grp:g, hidden:s.hidden, where:s.where, items:s.items, gods:gods,
        roles:mergeRoles(g,gods,6)});
    }
  });
  out.sort(function(a,b){ return b.hidden-a.hidden || GRPS.indexOf(a.grp)-GRPS.indexOf(b.grp); });
  return out;
}
/* 합격운·시험운·승진운 판별 — 관성(직장·명예)·인성(배움)이 속·대운·세운에 걸리는지 */
function passLuck(R){
  if(R.__passluck) return R.__passluck;
  var L=hiddenLayers(R);
  var gw=L.grp['관성'], inC=L.grp['인성'], sik=L.grp['식상'], jae=L.grp['재성'];
  var yrs=[];
  for(var i=0;i<R.seun.length;i++){
    var r=yearRead(R,R.seun[i].year);
    if(r.grp==='관성'||r.grp==='인성') yrs.push({y:r.y, gz:r.gz, g:r.g, grp:r.grp});
  }
  var score=0;
  if(gw.outer>0) score+=1.2;
  if(gw.hidden>0) score+=1.4;
  if(gw.curOn) score+=2.2;
  if(gw.nextOn) score+=1.2;
  if(inC.outer>0) score+=0.8;
  if(inC.hidden>0) score+=0.8;
  if(yrs.length) score+=Math.min(1.2,0.4*yrs.length);
  var runY=L.cur?L.grp[L.cur.grp].daeunRun*10:0;
  var out={score:score, open:score>=2.5, years:yrs, gw:gw, inC:inC, sik:sik, jae:jae, runY:runY,
    curSame:!!(L.cur&&L.cur.grp==='관성'), nextSame:!!(L.next&&L.next.grp==='관성'),
    combo:((sik.outer+sik.hidden)>=2||(jae.outer+jae.hidden)>=2)};
  R.__passluck=out;
  return out;
}
function passLuckBlock(R){
  var L=hiddenLayers(R), p=passLuck(R), gw=p.gw, inC=p.inC, cur=L.cur, next=L.next;
  var runShort='';
  if(cur&&cur.grp==='관성'){
    runShort='지금 '+cur.from+'~'+cur.to+'세 '+cur.gz+' '+cur.god;
    if(next&&next.grp==='관성') runShort+=' → 다음 '+next.from+'~'+next.to+'세 '+next.gz+' '+next.god+'까지 '+p.runY+'년 연속으로 자리의 기운이 들어옵니다';
    else runShort+=' 구간이 자리의 문을 열어 둡니다';
  } else if(next&&next.grp==='관성'){
    runShort='다음 '+next.from+'~'+next.to+'세 '+next.gz+' '+next.god+' 흐름이 자리를 열어 둡니다';
  } else if(next&&next.grp==='인성'){
    runShort='다음 '+next.from+'~'+next.to+'세 '+next.gz+' '+next.god+' 흐름이 배움의 문을 열어 둡니다';
  }
  var yearsTxt=(p.years.length?('한 해로 보면 '+p.years.map(function(r){return r.y+'년 '+r.gz+' — '+r.g;}).join(', ')+'이 문이 열리는 해입니다.'):'앞으로 다섯 해에는 자리·배움의 기운이 한 해로 뚜렷하게 서지 않으니, 지금의 흐름 안에서 서류를 먼저 준비하세요.');
  var h='<div class="ch-key lyr-pass"><b>합격운·자리운 — '+(p.open?'열려 있는 구간':'준비가 필요한 구간')+'</b><span>';
  if(p.open){
    h+='자리의 기운은 겉에 없어도 품은 기운에 <b>'+gw.hidden+'개</b>가 숨어 있습니다. ';
    if(runShort) h+=runShort+'. ';
    if(p.combo) h+='여기에 표현·돈의 기운이 함께 받쳐 주니 <mark class="hl-key">시험·자격증·공채·승진 서류를 이 구간에 몰아넣으세요</mark> — 자격·기술·경력으로 공적 자리에 들어가는 운입니다. ';
    else h+='<mark class="hl-key">자격·공채·승진처럼 절차와 서류가 있는 자리에 지원하기 좋은 구간입니다</mark>. ';
    h+=yearsTxt;
  } else {
    h+='자리의 기운은 겉 '+gw.outer+'개'+(gw.hidden?'·숨은 '+gw.hidden+'개':'')+(inC.outer+inC.hidden>0?' · 배움의 기운 '+inC.outer+'개(숨은 '+inC.hidden+'개)':'')+'입니다. 지금 흐름이 자리를 직접 열어 주지는 않으니, 합격운은 <mark class="hl-key">자격·경력·기록으로 만드는 사주</mark>입니다 — 자리의 기운이 들어오는 해에 서류가 준비돼 있게 쌓아 두세요.';
  }
  h+='</span></div>';
  return h;
}
/* 같은 판정을 한 문장으로 — 취업·합격운 장에서 카드와 겹치지 않게 다른 문장으로 */
function passLuckLine(R){
  var p=passLuck(R), L=hiddenLayers(R), gw=p.gw;
  var s;
  if(p.open){
    s='취업·합격의 문은 <b>열려 있는 구간</b>입니다';
    if(L.cur&&L.cur.grp==='관성') s+=' — '+L.cur.from+'~'+L.cur.to+'세 '+L.cur.gz+' '+L.cur.god+(L.next&&L.next.grp==='관성'?(' → '+L.next.from+'~'+L.next.to+'세 '+L.next.gz+' '+L.next.god+' ('+p.runY+'년 연속)'):'');
    else if(L.cur&&L.cur.grp==='인성') s+=' — '+L.cur.from+'~'+L.cur.to+'세 '+L.cur.gz+' '+L.cur.god+' 흐름이 배움의 문을 열어 둡니다';
    s+=(p.combo?'. 표현·돈의 기운이 함께 받쳐 <b>자격·기술·경력으로 공적 자리에 들어가는 운</b>입니다.':'. 절차와 서류가 있는 자리에 지원하기 좋은 구간입니다.');
    if(p.years.length) s+=' 자리의 기운이 한 해로 서는 해는 '+p.years.map(function(r){return r.y+'년 '+r.gz+' — '+r.g;}).join(', ')+'입니다.';
  } else {
    s='취업·합격의 문은 <b>준비가 필요한 구간</b>입니다 — 자격·경력·기록으로 만드는 사주라, 자리의 기운이 한 해로 들어오는 때 서류가 준비돼 있게 쌓아 두세요.';
  }
  return '<p>'+s+'</p>';
}
function layerBlock(R, opt){
  var L=hiddenLayers(R), c=L.outer;
  var outer=GRPS.filter(function(g){return L.grp[g].outer>0;}).sort(function(a,b){return L.grp[b].outer-L.grp[a].outer;});
  var inner=GRPS.filter(function(g){return L.grp[g].hidden>0;}).sort(function(a,b){return L.grp[b].hidden-L.grp[a].hidden;});
  var none=GRPS.filter(function(g){return L.grp[g].state==='none';});
  var outerTxt=outer.map(function(g){return GRP_SHORT[g]+' '+L.grp[g].outer+'개';}).join(' · ');
  var innerTxt=inner.map(function(g){
    if(L.grp[g].outer>0) return '';
    var its=L.grp[g].items.map(function(it){return it.brHan+' 속 '+it.stHan+' '+it.god;}).join(' · ');
    return GRP_SHORT[g]+' '+L.grp[g].hidden+'개<em>('+its+')</em>';
  }).filter(function(x){return !!x;}).join(' · ');
  var restIn=inner.filter(function(g){return L.grp[g].outer>0;});
  var restTxt=restIn.length?('그 밖에 '+restIn.map(function(g){return GRP_SHORT[g]+' '+L.grp[g].hidden;}).join(' · ')+'도 겉을 받쳐 줍니다.'):'';
  var zeroOuter=inner.filter(function(g){return L.grp[g].outer===0;});
  var innerNote=zeroOuter.length
    ? ('겉에 없던 '+zeroOuter.map(function(g){return GRP_SHORT[g]+' '+L.grp[g].hidden+'개';}).join(' · ')+'가 안쪽에 숨어 있습니다.'+(restTxt?' '+restTxt:''))
    : (restTxt||'품은 기운이 겉을 받쳐 줍니다.');
  var cur=L.cur, next=L.next, runY=cur?L.grp[cur.grp].daeunRun*10:0;
  var tParts=[];
  if(cur) tParts.push(cur.from+'~'+cur.to+'세 '+cur.gz+' '+cur.god);
  if(next) tParts.push(next.from+'~'+next.to+'세 '+next.gz+' '+next.god);
  var badges=[];
  if(cur&&runY>=20) badges.push(runY+'년 연속 '+GRP_PLAIN[cur.grp]);
  else if(cur) badges.push(GRP_FLOW[cur.grp]);
  var timeNote=(cur&&GRP_OPEN_SENT[cur.grp])?GRP_OPEN_SENT[cur.grp]:'';
  /* v103 · ‘2026년 병오 상관 — 배우고 자격을 쌓는 구간’처럼 해의 십성과 대운 설명이 붙어 있던 자리 —
     “배우고 자격을 쌓는 구간”은 10년 흐름(대운)의 설명임을 앞에 두어 분명히 한다 */
  var flowBadge=cur?(badges.join(' · ')+(timeNote?' — <b>'+timeNote+'</b>':'')):'';
  var yearBadge=L.year.y+'년 '+L.year.gz+' '+L.year.g;
  var h='<div class="lyr">';
  h+='<div class="lyr-h">세 겹으로 읽는 이 사주</div>';
  h+='<div class="lyr-r"><span class="k">겉 · 보이는 나</span><span class="v">'+outerTxt+' — <b>'+(GRP_PERSON[c.topGrp]||'')+'</b></span></div>';
  h+='<div class="lyr-r"><span class="k">속 · 품은 기운</span><span class="v">'+(innerTxt||'—')+'<br>'+innerNote+'</span></div>';
  h+='<div class="lyr-r"><span class="k">시기 · 지금 흐름</span><span class="v">'+(tParts.join(' → ')||'—')+'<br>'+(flowBadge?flowBadge+' · ':'')+yearBadge+'</span></div>';
  if(none.length) h+='<div class="lyr-miss"><b>겉에도 속에도 없어 흐름으로 채워 쓰는 기운</b> — '+none.map(function(g){return GRP_SHORT[g];}).join(' · ')+'. '+GRP_NONE_SOLVE[none[0]]+'</div>';
  return h+'</div>';
}
/* 가슴에 탁 — 영역마다 다른 한 줄 */
function punchline(R, theme, input){
  var L=hiddenLayers(R), hf=hiddenFocus(R);
  var O=L.outer.topGrp, cur=L.cur, next=L.next;
  var person=GRP_PERSON[O]||('내 '+GRP_SHORT[O]+'으로 사는 사람');
  var hp=hf?GRP_PUNCH[hf.grp]:'', plain=hf?GRP_PLAIN[hf.grp]:'';
  var curSame=!!(hf&&cur&&cur.grp===hf.grp), nextSame=!!(hf&&next&&next.grp===hf.grp);
  var runY=cur?L.grp[cur.grp].daeunRun*10:0;
  var curFlow=cur?(cur.from+'~'+cur.to+'세 '+cur.gz+' '+GRP_FLOW[cur.grp]):'';
  var nextFlow=next?(next.from+'세부터 '+next.gz+' '+GRP_FLOW[next.grp]):'';
  var star=(input&&input.gender==='m')?'재성':'관성';
  var kidStar=(input&&input.gender==='m')?'관성':'식상';
  switch(theme){
    case 'career':
      if(hf&&curSame&&nextSame) return '겉으로는 '+person+' 같지만, 품고 있는 기운과 지금부터 '+runY+'년 이어지는 '+GRP_FLOW[cur.grp]+'이 겹쳐, 단단한 '+qro(hp)+' 당신을 이끕니다.';
      if(hf&&curSame) return '겉으론 '+person+' 같지만, 땅속에 숨은 '+plain+'이 '+curFlow+'으로 열려 있습니다 — '+qs(hp,'이가')+' 당신의 두 번째 명함입니다.';
      if(hf&&nextSame) return '겉으론 '+person+' 같지만, '+nextFlow+'과 땅속에 숨은 '+plain+'이 함께 '+qs(hp,'을를')+' 엽니다.';
      if(hf) return '겉으론 '+person+' 같지만, 땅속에 숨은 '+qs(hp,'이가')+' 당신의 두 번째 명함입니다 — 그 기운이 들어오는 해에 자리가 바뀝니다.';
      return '겉에 드러난 '+sub(GRP_SHORT[O])+' 직업의 중심이고, '+GRP_PLAIN[cur?cur.grp:O]+'이 흐름으로 들어오는 때에 자리가 하나 더해집니다.';
    case 'wealth':
      if(hf&&hf.grp==='재성'&&hf.outer===0) return '겉으론 돈의 기운이 보이지 않지만, 땅속에 숨은 돈의 기운이 '+hf.hidden+'개 — 돈은 겉이 아니라 당신이 오래 버틴 자리에서 따라옵니다.';
      if(hf&&curSame) return '통장을 채우는 힘은 겉의 '+sub(GRP_SHORT[O])+' 아니라, 땅속에 숨은 '+plain+'과 지금부터 '+runY+'년 이어지는 '+GRP_FLOW[cur.grp]+'에서 나옵니다 — '+sub(GRP_SHORT[cur.grp])+' 돈으로 바뀌는 구간입니다.';
      if(hf) return '돈은 겉의 '+sub(GRP_SHORT[O])+' 아니라, 땅속에 숨은 '+plain+'에서 나옵니다 — 그 기운이 해로 들어오는 때 수입의 문이 열립니다.';
      return '돈은 겉의 '+GRP_SHORT[O]+'에서 들어오고, '+GRP_FLOW[cur?cur.grp:O]+'이 들어오는 때 그릇이 커집니다.';
    case 'love':
      if(hf&&hf.grp===star) return hf.outer===0
        ? '좋아하는 마음은 먼저 드러나는 사람 같지만, 땅속에 숨은 '+plain+'이 '+hf.hidden+'개 — 한번 마음을 주면 책임으로 오래 가는 쪽입니다.'
        : '겉의 '+plain+'도, 땅속에 숨은 '+plain+'도 있습니다 — 마음이 두 번 깊어지는 사주라 첫 설렘보다 두 번째 만남에서 오래 갑니다.';
      if(hf) return '연애의 무대는 겉의 '+ji(GRP_SHORT[O])+', 오래 가는 인연은 땅속에 숨은 '+plain+' 쪽에서 옵니다.';
      return '인연은 '+GRP_PLAIN[star]+'이 들어오는 해에 문을 엽니다.';
    case 'marriage':
      if(hf&&hf.grp===star) return '결혼은 겉의 설렘이 아니라, 땅속에 숨은 '+plain+'이 흐름으로 드러날 때 성사됩니다 — '+sub(hp)+' 배우자 자리를 받칩니다.';
      if(hf) return '결혼의 문은 겉의 '+sub(GRP_SHORT[O])+' 아니라, 땅속에 숨은 '+plain+' 쪽에서 열립니다.';
      return '결혼의 문은 '+GRP_PLAIN[star]+'이 흐름으로 들어오는 때에 열립니다.';
    case 'baby':
      if(hf&&hf.grp===kidStar) return '아이는 겉의 조건이 아니라, 땅속에 숨은 '+plain+'이 '+GRP_FLOW[kidStar]+'으로 들어오는 해에 찾아옵니다.';
      if(hf) return '아이를 맞는 문은 겉의 '+sub(GRP_SHORT[O])+' 아니라, 땅속에 숨은 '+plain+'이 흐름으로 드러나는 때에 열립니다.';
      return '아이의 문은 '+GRP_PLAIN[kidStar]+'이 해로 들어오는 때에 열립니다.';
    case 'sseom':
      if(hf&&hf.grp===star) return '마음이 있어도 먼저 드러내지 않는 사람 같지만, 땅속에 숨은 '+plain+'이 '+hf.hidden+'개 — 한번 정하면 오래 가는 쪽입니다.';
      if(hf) return '썸의 속도는 겉의 '+sub(GRP_SHORT[O])+' 정하지만, 마음이 오래 머무는 자리는 땅속에 숨은 '+plain+'이 정합니다.';
      return '썸은 '+GRP_PLAIN[star]+'이 들어오는 달에 온도가 올라갑니다.';
    case 'reunion':
      if(hf) return '재회는 그리움이 아니라, 땅속에 숨은 '+plain+'이 다시 자리를 내줄 때 성립합니다 — 그 전에는 연락보다 규칙이 먼저입니다.';
      return '재회는 '+GRP_PLAIN[star]+'이 해로 들어오는 때에 문이 열립니다.';
    case 'couple':
      if(hf) return '궁합은 겉의 성향이 아니라, 땅속에 숨은 '+plain+'이 두 사람 사이에서 어떻게 쓰이는가로 갈립니다.';
      return '궁합은 겉의 '+sub(GRP_SHORT[O])+' 맞는지보다 부딪히는 자리를 아는 데서 편해집니다.';
    case 'divorce':
      if(hf) return '위기는 성격 차이보다, 땅속에 숨은 '+plain+'이 눌리고 제대로 쓰이지 못할 때 먼저 옵니다.';
      return '위기는 겉의 '+sub(GRP_SHORT[O])+' 부딪히는 달에 커지니, 그 달의 말을 반 박자 늦추세요.';
    case 'startup':
      if(hf&&curSame) return '사업의 씨앗은 겉의 '+sub(GRP_SHORT[O])+' 아니라, 땅속에 숨은 '+plain+'과 지금부터 '+runY+'년 이어지는 '+GRP_FLOW[cur.grp]+'에 있습니다 — '+qs(hp,'이가')+' 드러나는 구간이라, 그 기운을 쓰는 사업이 오래 갑니다.';
      if(hf) return '사업의 씨앗은 겉의 '+sub(GRP_SHORT[O])+' 아니라, 땅속에 숨은 '+qs(hp,'이가')+' 흐름으로 나오는 해에 작게 열어 보세요.';
      return '사업은 겉의 '+sub(GRP_SHORT[O])+' 재료로 하고, '+GRP_PLAIN[cur?cur.grp:O]+'이 들어오는 해에 첫 손님을 만나게 됩니다.';
    case 'estate':
      if(hf) return '집은 겉의 '+sub(GRP_SHORT[O])+' 아니라, 땅속에 숨은 '+qs(hp,'이가')+' 문서·명의로 드러나는 해에 계약이 성사됩니다.';
      return '집은 '+GRP_PLAIN[cur?cur.grp:O]+'이 들어오는 해에 문서·명의 순서를 갖춰 계약합니다.';
    case 'newyear':
      var y27=yearRead(R,2027);
      if(hf) return '2027년 '+y27.gz+'은 '+y27.g+'이 서는 해 — 겉의 '+sub(GRP_SHORT[O])+' 한 번 더 드러나고, 그 뒤에 땅속에 숨은 '+qs(hp,'이가')+' 버티고 있습니다. 올해는 벌이보다 \''+hp+'\'에 실리는 선택이 오래 남습니다.';
      return '2027년 '+y27.gz+'은 '+y27.g+'이 서는 해 — 겉의 '+sub(GRP_SHORT[O])+' 한 번 더 드러나는 만큼, 그 결에 맞는 일 하나를 끝까지 밀어붙이는 해입니다.';
    case 'daeun':
      var dline=cur?(cur.from+'~'+cur.to+'세 '+cur.gz+' '+cur.god):'';
      var nline=next?(next.from+'~'+next.to+'세 '+next.gz+' '+next.god):'';
      var lead='지금은 '+dline+(nline?', 다음은 '+nline:'')+' — ';
      if(curSame&&nextSame) return lead+runY+'년 동안 '+GRP_FLOW[cur.grp]+'이 이어집니다. 땅속에 숨은 '+qs(hp,'이가')+' 바로 이 흐름으로 드러나는 중입니다.';
      if(hf) return lead+'땅속에 숨은 '+qs(hp,'이가')+' 이 흐름과 만나는 구간에 인생의 판이 바뀝니다.';
      return lead+GRP_FLOW[cur?cur.grp:O]+'이 인생의 다음 장을 정합니다.';
    case 'book':
      if(hf&&curSame) return '겉으로 보이는 나는 '+person+'입니다. 그런데 안쪽에 숨은 '+qs(hp,'이가')+' 지금부터 '+runY+'년 이어지는 '+GRP_FLOW[cur.grp]+'과 같은 곳을 가리킵니다 — 겉의 인상, 속의 힘, 시기가 한 방향으로 모이는 사주입니다.';
      if(hf) return '겉으로 보이는 나는 '+person+'입니다. 그런데 결정적인 순간에 나를 움직이는 건 안쪽에 숨은 '+qs(hp,'이가')+' 아닙니다 — 그 기운이 '+(cur?GRP_FLOW[cur.grp]:'흐름의 문')+'으로 들어오는 때 인생의 방향이 달라집니다.';
      return '겉으로 보이는 나는 '+person+'입니다. 안쪽에 숨은 기운이 드러나는 때와 '+(cur?GRP_FLOW[cur.grp]:'흐름')+'이 겹치는 지점에서 이 사주의 진짜 힘이 나옵니다.';
    default:
      if(hf&&curSame&&nextSame) return '겉으로 보이는 나는 '+person+'입니다. 그런데 땅속에 숨은 '+plain+'과 지금부터 '+runY+'년 이어지는 '+GRP_FLOW[cur.grp]+'이 같은 곳을 가리킵니다 — 당신은 겉의 인상보다 훨씬 단단한 <b>'+hp+'</b>의 사람입니다.';
      if(hf&&(curSame||nextSame)) return '겉으로 보이는 나는 '+person+'입니다. 그런데 '+(curSame?('지금 '+cur.gz+' '+GRP_FLOW[cur.grp]) : (next.from+'세부터 열리는 '+next.gz+' '+GRP_FLOW[next.grp]))+'과 땅속에 숨은 '+plain+'이 겹치며 <b>'+hp+'</b>'+jp(hp,'이가')+' 드러납니다.';
      if(hf) return '겉으로 보이는 나는 '+person+'입니다. 그런데 결정적인 순간에 당신을 움직이는 건 겉이 아니라 땅속에 숨은 <b>'+hp+'</b>입니다.';
      return '겉의 '+GRP_PLAIN[O]+'이 당신의 무기이고, 없는 기운은 흐름과 선택으로 채워 쓰는 사주입니다.';
  }
}
function punchBox(R, theme, input, label){
  var t=punchline(R, theme, input);
  if(!t) return '';
  return '<div class="ch-key lyr-punch"><b>'+(label||'가슴에 탁 — 이 사주의 숨은 한 줄')+'</b><span>'+t+'</span></div>';
}
/* 직업 — 숨은 직무 · 흐름이 여는 직무 · 합격운 블록 */
function careerHiddenHTML(R){
  var L=hiddenLayers(R), parts=hiddenCareerParts(R), h='', shownRoles=[];
  function addShown(rl){ rl.forEach(function(x){ if(shownRoles.indexOf(x)<0) shownRoles.push(x); }); }
  if(parts.length){
    h+='<h4>크게 보이는 자리 외에도 잘 맞는 직업군</h4>';
    h+='<p>겉으로 크게 드러난 적성 외에도, 내 사주 안에는 아래와 같은 직업군에도 잘 맞는 결이 함께 들어 있습니다.</p>';
    parts.forEach(function(b,bi){
      var rl=b.roles.slice(0, bi===0?6:3);
      addShown(rl);
      var whS=(b.items||[]).map(function(it){ return it.brHan+' 속 '+it.stHan; }).join(' · ')||b.where;
      h+='<p>겉으로 드러난 '+GRP_PLAIN[b.grp]+'은 <b>0개</b>지만, 품고 있는 기운에 '+b.hidden+'개('+whS+')가 숨어 있습니다. '+GRP_HIDDEN_WHY[b.grp]+'</p>';
      h+='<ul>'+rl.map(function(x,i){ return '<li>'+(i===0?'<b>'+x+'</b>':x)+'</li>'; }).join('')+'</ul>';
    });
  } else {
    var hf=hiddenFocus(R);
    if(hf){
      h+='<h4>크게 보이는 자리 위에 얹히는 또 다른 적성</h4>';
      h+='<p>품고 있는 기운에 '+GRP_PLAIN[hf.grp]+'이 '+hf.hidden+'개('+hf.where+') 더 있습니다. '+GRP_HIDDEN_WHY[hf.grp]+'</p>';
      var hr=mergeRoles(hf.grp, topHiddenGods(R,hf.grp), 4); addShown(hr);
      h+='<ul>'+hr.map(function(x){ return '<li>'+x+'</li>'; }).join('')+'</ul>';
    } else {
      var nones=GRPS.filter(function(g){return L.grp[g].state==='none';});
      h+='<h4>안쪽에 숨은 적성</h4>';
      h+='<p>겉에도 품고 있는 기운에도 뚜렷하게 숨은 기운은 없습니다. '+(nones.length?GRP_NONE_SOLVE[nones[0]]:'')+'</p>';
    }
  }
  var cur=L.cur, next=L.next;
  if(cur){
    var inGrp=[], gods=[];
    [cur,next].forEach(function(dn){ if(!dn) return; if(dn.grp===cur.grp&&gods.indexOf(dn.god)<0) gods.push(dn.god); });
    var runY=L.grp[cur.grp].daeunRun*10;
    var dRoles=mergeRoles(cur.grp, gods, 5);
    var hf2=hiddenFocus(R), sameH=!!(hf2&&(cur.grp===hf2.grp||(next&&next.grp===hf2.grp)));
    h+='<h4>흐름이 열어 주는 시기 — '+cur.from+'~'+cur.to+'세 '+cur.gz+' '+cur.god+(next?(' → '+next.from+'~'+next.to+'세 '+next.gz+' '+next.god):'')+'</h4>';
    if(next&&next.grp===cur.grp)
      h+='<p>지금 '+cur.from+'~'+cur.to+'세 '+cur.gz+' '+cur.god+', 다음 '+next.from+'~'+next.to+'세 '+next.gz+' '+next.god+'까지 같은 '+GRP_PLAIN[cur.grp]+' — <b>'+runY+'년 동안 이 흐름이 이어집니다</b>. ';
    else
      h+='<p>지금은 <b>'+GRP_FLOW[cur.grp]+'</b>'+(next?', 다음은 <b>'+GRP_FLOW[next.grp]+'</b>':'')+'. ';
    if(sameH) h+='안쪽에 숨은 '+qs(GRP_PUNCH[hf2.grp],'이가')+' '+(cur.grp===hf2.grp?'바로 이 흐름으로 밖으로 나옵니다 — 지금이 그 기운을 직업으로 바꾸는 구간입니다.':'다음 흐름부터 밖으로 나옵니다 — 그때를 위해 지금의 자리에서 준비해 두면 됩니다.');
    h+='</p>';
    /* v98 · 위 목록과 같은 직업군을 다시 찍지 않는다. 겹치면 ‘시기와 서류’에 집중한다 */
    var dup=dRoles.filter(function(x){ return shownRoles.indexOf(x)>=0; }).length>=2;
    if(!dup){ h+='<ul>'+dRoles.map(function(x,i){ return '<li>'+(i===0?'<b>'+x+'</b>':x)+'</li>'; }).join('')+'</ul>'; }
    else {
      var field=GRP_OPEN_FIELD[cur.grp]||'이 흐름에 맞는 자리';
      h+='<p>직업군은 위에 적은 그대로이고, 이 흐름에서는 그 가운데 <b>'+field+'</b>가 먼저 열립니다. 지금부터 관련 경험과 서류를 쌓아 두면, 자리가 비어 있을 때 바로 쓸 수 있습니다.</p>';
    }
  }
  h+=passLuckBlock(R);
  return h;
}

function groupRank(c){
  var order=['비겁','식상','재성','관성','인성'];
  /* v93 · 겉 개수가 같으면 품은 기운(지장간) 개수로 순서를 가른다 */
  return order.slice().sort(function(a,b){
    var d=c.grp[b]-c.grp[a]; if(d) return d;
    var h=(c.hid&&c.hid.grp)?(c.hid.grp[b]-c.hid.grp[a]):0; if(h) return h;
    return order.indexOf(a)-order.indexOf(b);
  });
}
function grpCntTxt(c,g){
  var n=c.grp[g], h=(c.hid&&c.hid.grp)?(c.hid.grp[g]||0):0;
  /* v93 · 겉이 0개인데 품은 기운에 숨어 있을 때만 같이 적어 지면 길이를 늘리지 않는다 */
  return n+'개'+(n===0&&h>0?' · 숨은 '+h+'개':'');
}
/* v102 · 한 줄 문장에는 좁은 직업명(roles[0]) 대신 넓은 영역 이름을 쓴다 */
var GRP_WIDE={'비겁':'독립·1인 사업 분야','식상':'콘텐츠·기획·표현 분야','재성':'재무·유통·영업 분야','관성':'조직·행정·관리 분야','인성':'교육·연구·상담 분야'};
function careerMap(R){
  var d=deepOf(R), c=d.c;
  var rank=groupRank(c);
  var mainGrp=rank[0], secondGrp=rank[1];
  var mainGod=c.topGodInGrp;
  var main=(CAREER26[mainGrp]&&(CAREER26[mainGrp][mainGod]||CAREER26[mainGrp]['default']))||CAREER26['비겁']['default'];
  var secondGod=(function(){
    var best=null,bv=-1;
    for(var g in c.gc){ if(GOD_GROUP[g]===secondGrp&&c.gc[g]>bv){ bv=c.gc[g]; best=g; } }
    return best;
  })();
  var sub=(CAREER26[secondGrp]&&(CAREER26[secondGrp][secondGod]||CAREER26[secondGrp]['default']))||[];
  var sik=c.grp['식상'], jae=c.grp['재성'], gwan=c.grp['관성'], inC=c.grp['인성'], bi=c.grp['비겁'];
  var key='default';
  if(sik>=2&&jae>=2) key='sik_jae';
  else if(inC>=2&&gwan>=2) key='in_gwan';
  else if(jae>=3&&sik<2&&inC<2) key='jae_only';
  else if(bi>=2&&sik>=2) key='bi_sik';
  else if(gwan>=3) key='gwan_only';
  else if(inC>=3) key='in_only';
  var biz=BIZ26[key]||BIZ26['default'];
  var avoid=[];
  var giGrp=(function(el){ return el===R.dayEl?'비겁':(el===mod(R.dayEl+1,5)?'식상':(el===mod(R.dayEl+2,5)?'재성':(el===mod(R.dayEl+3,5)?'관성':'인성'))); })(d.gisin);
  avoid=(CAREER26[giGrp]&&(CAREER26[giGrp]['default']||[])).slice(0,2);
  /* v97 · 겉 1·2위 직무는 그대로 두고, 숨은 직무(지장간)·흐름이 여는 직무·합격운을 따로 붙인다 */
  var L=hiddenLayers(R), hParts=hiddenCareerParts(R);
  var daeunRun=null;
  if(L.cur){
    var dg=[]; [L.cur,L.next].forEach(function(dn){ if(dn&&dn.grp===L.cur.grp&&dg.indexOf(dn.god)<0) dg.push(dn.god); });
    daeunRun={grp:L.cur.grp, from:L.cur.from, to:L.cur.to, gz:L.cur.gz, god:L.cur.god,
      nextGz:L.next?L.next.gz:'', nextGod:L.next?L.next.god:'', nextFrom:L.next?L.next.from:0, nextTo:L.next?L.next.to:0,
      years:L.grp[L.cur.grp].daeunRun*10, roles:mergeRoles(L.cur.grp, dg, 5)};
  }
  var hidWhy='';
  if(hParts.length) hidWhy='또 다른 한 줄이 있습니다. 겉에 없는 '+hParts.map(function(b){return b.grp+' '+b.hidden+'개('+GRP_SHORT[b.grp]+')';}).join(' · ')+'가 품고 있는 기운에 숨어 있습니다.';
  return {mainGrp:mainGrp,mainGod:mainGod,roles:main.slice(0,8),wideRole:GRP_WIDE[mainGrp]||'내 적성과 맞는 분야',wideSecond:GRP_WIDE[secondGrp]||'',secondGrp:secondGrp,secondGod:secondGod,sub:sub.slice(0,3),
    biz:biz,avoid:avoid,domain:ELE_DOMAIN26[R.dayEl],bizKey:key,
    hiddenBlocks:hParts, hiddenFocus:hiddenFocus(R), daeunRun:daeunRun, pass:passLuck(R), hiddenWhy:hidWhy,
    why:'중심 기운은 <b>'+mainGrp+'</b>('+grpCntTxt(c,mainGrp)+')이고 그 안의 별은 <b>'+mainGod+'</b>입니다. '+
        '일간 '+elTxt(R.dayEl)+'의 결이 맞는 영역은 '+ELE_DOMAIN26[R.dayEl]+' 쪽이고, '+
        '두 번째 기운인 <b>'+secondGrp+'</b>('+grpCntTxt(c,secondGrp)+')'+S.josaP(secondGrp,'이가')+' 수입의 두 번째 줄이 됩니다.'};
}
S.groupRank=groupRank;
S.careerMap=careerMap;
/* v97 내보내기 — 세 겹 입체 분석 */
S.daeunList=daeunList;
S.hiddenLayers=hiddenLayers;
S.hiddenFocus=hiddenFocus;
S.passLuck=passLuck;
S.passLuckBlock=passLuckBlock;
S.passLuckLine=passLuckLine;
S.layerBlock=layerBlock;
S.punchline=punchline;
S.punchBox=punchBox;
S.careerHidden=careerHiddenHTML;
S.GRP_PLAIN=GRP_PLAIN; S.GRP_SHORT=GRP_SHORT; S.GRP_FLOW=GRP_FLOW; S.GRP_PUNCH=GRP_PUNCH;
S.CAREER26=CAREER26;
S.GRP_WIDE=GRP_WIDE;

/* ---------------------------------------------------------------- 표기 교정
   오행 글자 뒤의 조사는 한글 음(목·금은 받침 있음, 화·토·수는 없음)을 따라야 한다.
   (火)이 · (土)이 처럼 괄호 뒤에 붙은 조사를 문장 단위로 바로잡는다. */
/* ---------------------------------------------------------------- 쉬운 말로 바꾸기
   사주를 한 번도 배운 적 없는 사람이 읽는 글이므로, 결과지에 나오는 어려운 용어를
   생활의 말로 옮긴다. (원문 단어는 아래 표에 유니코드로 적어 두었다 — 화면에 나가는 글자만 바뀐다.)
   · 힘이-되는-기운 / 조심할-기운 / 도움-기운 / 해로운-기운
   · 기운의-결(열 가지 갈래) · 기운의-흐름(열두 단계) · 사주의-틀 · 품고-있는-기운
   · 비어-있는-자리 · 타고난-표시 · 나·동료/표현/돈/자리/배움-의-기운
   조사는 받침 유무가 같도록 골라 두어 문장이 깨지지 않는다. */
var PLAIN_WORDS=[
  ['\uC6A9\uC2E0','힘이 되는 기운'],      /* 용신 */
  ['\uD76C\uC2E0','도움 기운'],            /* 희신 */
  ['\uAE30\uC2E0','조심할 기운'],          /* 기신 */
  ['\uAD6C\uC2E0','해로운 기운'],          /* 구신 */
  ['\uC2E0\uAC15','기운이 강한 편'],        /* 신강 */
  ['\uC2E0\uC57D','기운이 약한 편'],        /* 신약 */
  ['\uC911\uD654','균형이 고른 편'],        /* 중화 */
  ['\uC2ED\uC774\uC6B4\uC131','기운의 흐름'], /* 십이운성 */
  ['\uC9C0\uC7A5\uAC04','품고 있는 기운'],  /* 지장간 */
  ['\uACA9\uAD6D','사주의 틀'],            /* 격국 */
  ['\uC6D4\uB839','태어난 달의 기운'],      /* 월령 */
  ['\uC2ED\uC131','기운의 결'],            /* 십성 */
  ['\uBE44\uAC81','나·동료의 기운'],        /* 비겁 */
  ['\uC2DD\uC0C1','표현의 기운'],           /* 식상 */
  ['\uC7AC\uC131','돈의 기운'],            /* 재성 */
  ['\uAD00\uC131','자리의 기운'],           /* 관성 */
  ['\uC778\uC131','배움의 기운'],           /* 인성 */
  ['\uBE44\uACAC','자립의 기운'],            /* 비견 */
  ['\uAC81\uC7AC','확장의 기운'],            /* 겁재 */
  ['\uC2DD\uC2E0','즐김의 기운'],            /* 식신 */
  ['\uC0C1\uAD00','재능의 기운'],            /* 상관 */
  ['\uD3B8\uC7AC','큰돈의 기운'],            /* 편재 */
  ['\uC815\uC7AC','축적의 기운'],            /* 정재 */
  ['\uD3B8\uAD00','책임의 기운'],            /* 편관 */
  ['\uC815\uAD00','질서의 기운'],            /* 정관 */
  ['\uD3B8\uC778','몰입의 기운'],            /* 편인 */
  ['\uC815\uC778','품는 기운'],             /* 정인 */
  ['\uB300\uC6B4','10년 흐름'],            /* 대운 */
  ['\uC6D0\uAD6D','여덟 글자'],            /* 원국 */
  ['\uC138\uC6B4','한 해의 기운'],          /* 세운 */
  ['\uC721\uD569','어울림'],               /* 육합 */
  ['\uC0BC\uD569','큰 어울림'],            /* 삼합 */
  ['\uC6D0\uC9C4','서운함'],               /* 원진 */
  ['\uCDA9(\u6C96)','부딪힘(沖)'],
  ['\uD569(\u5408)','어울림(合)']
];
/* v78 · 사주 용어를 일상어로 바꾸면서 생기는 조사 오류(‘기운가’, ‘편라’)를 바로잡는다 */
var JOSA_HARD=['기운','흐름','틀','결','어울림','서운함','문','편'];
var JOSA_SOFT=['자리','표시','여덟 글자','중심 글자'];
function fixJosa(t){
  for(var i=0;i<JOSA_HARD.length;i++){
    var w=JOSA_HARD[i];
    /* v97 · '전문가'를 '전문이'로 바꾸던 오교정 방지 — '문' 뒤 '가'는 '전'으로 시작하는 낱말이 아니면 그대로 둔다 */
    if(w==='문') t=t.replace(/(^|[^전])문가(?![가-힣])/g,'$1문이');
    else t=t.replace(new RegExp(w+'가(?![가-힣])','g'),w+'이');
    t=t.replace(new RegExp(w+'는(?![가-힣])','g'),w+'은');
    t=t.replace(new RegExp(w+'를(?![가-힣])','g'),w+'을');
    t=t.replace(new RegExp(w+'와(?![가-힣])','g'),w+'과');
    var _wc=w.charCodeAt(w.length-1),_jong=(_wc>=0xAC00&&_wc<=0xD7A3)?((_wc-0xAC00)%28):0;
    if(_jong===8) t=t.replace(new RegExp(w+'으로(?![가-힣])','g'),w+'로');
    else t=t.replace(new RegExp(w+'로(?![가-힣])','g'),w+'으로');
    t=t.replace(new RegExp(w+'라(?![가-힣])','g'),w+'이라');
  }
  for(var j=0;j<JOSA_SOFT.length;j++){
    var k=JOSA_SOFT[j];
    t=t.replace(new RegExp(k+'이(?![가-힣])','g'),k+'가');
    t=t.replace(new RegExp(k+'은(?![가-힣])','g'),k+'는');
    t=t.replace(new RegExp(k+'을(?![가-힣])','g'),k+'를');
    t=t.replace(new RegExp(k+'과(?![가-힣])','g'),k+'와');
  }
  return t;
}

/* 조사까지 함께 바꿔야 하는 말 — 받침이 없는 말로 끝나기 때문 */
var PLAIN_JOSA=[
  /* v102 · 공망은 생활의 말로 바꾸지 않고 그대로 ‘공망’으로 쓴다 — 처음 나올 때 ‘공망(기대보다 비기 쉬운 자리)’로 풀어 쓴다 */
  ['\uC2E0\uC0B4','타고난 표시',{'이':'가','가':'가','은':'는','는':'는','을':'를','를':'를','과':'와','와':'와','이라':'라'}],
  ['\uC77C\uAC04','중심 글자',{'이':'가','가':'가','은':'는','는':'는','을':'를','를':'를','과':'와','와':'와','으로':'로','이라':'라'}],  /* 일간 */
  ['\uC77C\uC9C0','나의 자리',{'이':'가','가':'가','은':'는','는':'는','을':'를','를':'를','과':'와','와':'와','으로':'로','이라':'라'}],  /* 일지 */
  ['\uBC30\uC6B0\uC790\uC131','배우자 자리',{'이':'가','가':'가','은':'는','는':'는','을':'를','를':'를','과':'와','와':'와','이라':'라'}],  /* 배우자성 */
  ['\uC790\uB140\uC131','자녀의 문',{'이':'가','가':'가','은':'는','는':'는','을':'를','를':'를','과':'와','와':'와','이라':'라'}]   /* 자녀성 */
];
var PLAIN_PHRASES=[
  /* v78 · ‘일지’를 한꺼번에 바꾸면서 생긴 ‘내 나의 자리’·‘두 사람의 나의 자리’를 막는다 */
  ['평생 대운','평생의 10년 지도'],
  ['내 일지','내 자리'],
  ['두 사람의 일지','두 자리'],
  ['일지·일간','타고난 자리와 중심 글자'],
  ['합·충·형·파·해','어울림과 부딪힘'],
  ['합/충/형/파/해','어울림과 부딪힘'],
  ['합과 충','어울림과 부딪힘'],
  ['합·충','어울림과 부딪힘'],
  ['합/충','어울림/부딪힘'],
  ['합의 달','어울리는 달'],
  ['충의 달','부딪히는 달'],
  ['합이 걸린','어울림이 걸린'],
  ['충이 걸린','부딪힘이 걸린'],
  ['합이 붙은','어울림이 붙은'],
  ['충이 붙은','부딪힘이 붙은'],
  ['합하는 해','어울리는 해'],
  ['충하는 해','부딪히는 해'],
  ['정면으로 부딪히는 해가 없','정면으로 부딪히는 해가 없']
];
var PROT_PAREN=/^(신살|공망|년지|월지|일지|시지|일간|일주|배우자성|자녀성|십이운성|지장간|십성|천간|지지|오행|대운|세운|원국|용신|희신|기신|구신|삼합|육합|원진)$/;
function plainPass(html){
  var t=String(html), _prot=[], _raw=[];
  /* v102 · 12운성 뱃지(년주·월주·일주·시주)는 생활의 말로 바꾸지 않고 그대로 둔다 */
  t=t.replace(/<span[^>]*class="[^"]*\bstg-b\b[^"]*"[^>]*>[^<]*<\/span>/g,function(m){ _raw.push(m); return '\ue002'+(_raw.length-1)+'\ue003'; });
  /* v98 · 괄호 안의 사주 용어(예: 타고난 표시(신살), 나·배우자(일지))는 생활의 말로 바꾸지 않고 그대로 둔다 */
  t=t.replace(/\(([^()<>]{1,24})\)/g,function(m,inn){
    if(/[가-힣]/.test(inn)&&PROT_PAREN.test(inn.replace(/\s+/g,''))){ _prot.push(inn); return '(\ue000'+(_prot.length-1)+'\ue001)'; }
    return m;
  });
  /* v105 · v105 목차의 단위 이름은 그대로 둔다 — ‘내 사주 원국’과 ‘네 기둥’ */
  t=t.replace(/내 사주 원국/g,'\ue005').replace(/네 기둥/g,'\ue006');
  for(var pi=0;pi<PLAIN_PHRASES.length;pi++){ t=t.split(PLAIN_PHRASES[pi][0]).join(PLAIN_PHRASES[pi][1]); }
  for(var i=0;i<PLAIN_WORDS.length;i++){
    var w0=PLAIN_WORDS[i][0];
    /* ‘상관없이’처럼 다른 뜻으로 쓰이는 말은 건드리지 않는다 */
    if(w0==='\uC0C1\uAD00') t=t.replace(/\uC0C1\uAD00(?![\uC5C6\uC788])/g,PLAIN_WORDS[i][1]);
    else if(w0==='\uD3B8\uC778') t=t.replace(/\uD3B8\uC778(?![\uAC00\uC9C0\uC9C0])/g,PLAIN_WORDS[i][1]);
    else t=t.split(w0).join(PLAIN_WORDS[i][1]);
  }
  for(var j=0;j<PLAIN_JOSA.length;j++){
    var w=PLAIN_JOSA[j][0], to=PLAIN_JOSA[j][1], map=PLAIN_JOSA[j][2];
    var re=new RegExp(w+'(으로|이라|입니다|이|가|은|는|을|를|과|와)?','g');
    t=t.replace(re,function(m,jo){
      if(!jo) return to;
      if(jo==='입니다') return to+'입니다';
      return to+(map[jo]||jo);
    });
  }
  /* v78 · 표 머리글·태그에 남은 사주 용어를 일상어로 (20~30대가 바로 읽히게)
     — 낱말 안에서 우연히 겹치는 경우(정해지지만)를 피하려고 앞뒤를 확인한다 */
  t=t.replace(/무난(?![가-힣])/g,'잔잔한 흐름');
  /* 오행·명리 — 처음 보는 사람에게는 뜻이 바로 서지 않는 말 */
  t=t.replace(/사주명리/g,'사주');
  t=t.replace(/오행/g,'다섯 기운').replace(/명리/g,'사주');
  t=t.replace(/간지/g,'글자');
  t=t.replace(/십성/g,'기운');
  t=t.replace(/천간충/g,'위 글자끼리 부딪힘');
  t=t.replace(/천간합/g,'위 글자끼리 어울림');
  t=t.replace(/천간/g,'위 글자');
  t=t.replace(/위 글자이/g,'위 글자가').replace(/위 글자은/g,'위 글자는').replace(/위 글자을/g,'위 글자를').replace(/위 글자과/g,'위 글자와');
  t=t.replace(/(^|[^가-힣])지지/g,'$1아래 글자');
  t=t.replace(/(^|[^가-힣])기둥/g,'$1자리');
  /* v97 · ‘기둥→자리’로 바뀐 말의 조사 보정 (네 기둥과는 → 네 자리와는) */
  t=t.replace(/자리이(?![가-힣])/g,'자리가').replace(/자리은(?![가-힣])/g,'자리는').replace(/자리을(?![가-힣])/g,'자리를').replace(/자리과(?![가-힣])/g,'자리와').replace(/자리으로(?![가-힣])/g,'자리로')
    /* v103 · ‘네 기둥과는 → 네 자리과는’ 조사 어긋남 (과는·과도·과의·과만·과 함께) */
    .replace(/자리과(?=는|도|의|만|함께|같이|더불어|함께|,)/g,'자리와');
  /* 부딪힘·어울림 — ‘충’, ‘합’ 한 글자만 던지지 않는다 (충분·합의 같은 낱말은 건드리지 않게 앞뒤를 확인) */
  t=t.replace(/충\(/g,'부딪힘(').replace(/합\(/g,'어울림(');
  t=t.replace(/(^|[^가-힣])충(?=이|을|은|과|의|으로|이라|입니다|[\s,.·])/g,'$1부딪힘');
  t=t.replace(/(^|[^가-힣])합(?=이|을|은|과|의|으로|이라|입니다|[\s,.·])/g,'$1어울림');
  /* 표 안에 홀로 놓인 표시 — ‘재능의 기운 충’을 ‘재능의 기운 부딪힘’으로 */
  t=t.replace(/(^|[^가-힣])충(?=<)/g,'$1부딪힘');
  t=t.replace(/(^|[^가-힣])합(?=<)/g,'$1어울림');
  t=t.replace(/(^|[^가-힣])동일(?=<)/g,'$1겹침');
  /* 달·해의 관계 표시 — ‘해(害)’ 같은 한자를 그대로 두지 않는다 */
  t=t.replace(/해\(害\)/g,'마음이 상하는 자리').replace(/파\(破\)/g,'관계가 흔들리는 자리');
  t=t.replace(/형\(刑\)/g,'서로 예민해지는 자리').replace(/충\(沖\)/g,'부딪히는 자리').replace(/합\(合\)/g,'어울리는 자리');
  t=t.replace(/(^|[^가-힣])년주/g,'$1태어난 해');
  t=t.replace(/(^|[^가-힣])월주/g,'$1태어난 달');
  t=t.replace(/(^|[^가-힣])시주/g,'$1태어난 시간');
  /* 받침 없는 말로 바뀐 자리 이름의 조사를 바로잡는다 (태어난 달과·태어난 해와) */
  t=t.replace(/태어난 해(과|은|을|이)(?![가-힣])/g,function(m,p){return '태어난 해'+({'과':'와','은':'는','을':'를','이':'가'}[p]);});
  t=t.replace(/나의 자리(과|은|을|이)(?![가-힣])/g,function(m,p){return '나의 자리'+({'과':'와','은':'는','을':'를','이':'가'}[p]);});
  t=t.replace(/태어난 달(와|는|를|가)(?![가-힣])/g,function(m,p){return '태어난 달'+({'와':'과','는':'은','를':'을','가':'이'}[p]);});
  t=t.replace(/태어난 시간(와|는|를|가)(?![가-힣])/g,function(m,p){return '태어난 시간'+({'와':'과','는':'은','를':'을','가':'이'}[p]);});
  /* ‘결으로 살 때’는 ‘결로 살 때’가 맞다 (받침 ㄹ 뒤에는 ‘로’) */
  t=t.replace(/결으로/g,'결로').replace(/별으로/g,'별로');
  /* 바꾼 말에 붙은 조사를 바로잡는다 (기운가 → 기운이, 편라 → 편이라) */
  t=fixJosa(t);
  t=t.replace(/\(\ue000(\d+)\ue001\)/g,function(m,i){ return '('+_prot[+i]+')'; });
  t=t.replace(/\ue002(\d+)\ue003/g,function(m,i){ return _raw[+i]; });
  t=t.replace(/\ue005/g,'내 사주 원국').replace(/\ue006/g,'네 기둥');
  return t;
}
/* 받침에 맞춰 조사를 고친다 — 글자(한자) 표기나 굵은 글씨 태그 뒤에서도
   마지막 한글 음절의 받침을 기준으로 삼는다. */
function fixParticleHtml(html){
  var INLINE='(?:</?(?:b|strong|em|i|span|mark)(?:\\s[^>]*)?>)*';
  var INLINE1='(?:</?(?:b|strong|em|i|span|mark)(?:\\s[^>]*)?>)+';
  var pairs={'이':'이가','가':'이가','은':'은는','는':'은는','을':'을를','를':'을를','과':'과와','와':'과와'};
  function hb(ch){ var c=ch.charCodeAt(0); return c>=0xAC00&&c<=0xD7A3&&((c-0xAC00)%28)!==0; }
  function rl(ch){ var c=ch.charCodeAt(0); return c>=0xAC00&&c<=0xD7A3&&((c-0xAC00)%28)===8; }
  function pick(ch,p){
    if(p==='으로'||p==='로') return (hb(ch)&&!rl(ch))?'으로':'로';
    if(p==='이에요'||p==='예요') return hb(ch)?'이에요':'예요';
    var pr=pairs[p]; if(!pr) return p;
    return hb(ch)?pr.charAt(0):pr.charAt(1);
  }
  var PARTS='으로|로|이에요|예요|이|가|은|는|을|를|과|와';
  /* 1) 한글(한자) 표기 뒤 조사 — 괄호 앞 한글 음절의 받침을 본다.
        예: 화(火)가 · 목(木)이 · 수(水)로 · 신(申)과 · 사(巳)와 */
  var rePar=new RegExp('([가-힣])'+INLINE+'\\s*\\(([^()<>]{1,24})\\)'+INLINE+'('+PARTS+')(?![가-힣])','g');
  html=html.replace(rePar,function(m,ch,inn,p){ var w=pick(ch,p); return w===p?m:(m.slice(0,m.length-p.length)+w); });
  /* 2) 굵은 글씨 등 인라인 태그로 표시된 말 뒤 조사 */
  var reTag=new RegExp('([가-힣])'+INLINE1+'('+PARTS+')(?![가-힣])','g');
  html=html.replace(reTag,function(m,ch,p){ var w=pick(ch,p); return w===p?m:(m.slice(0,m.length-p.length)+w); });
  /* 3) 태그 없이 붙은 사주 용어(오행·천간·지지·십신·신살 등) 뒤 조사 */
  /* v90 · 한 글자 천간·지지·오행(정·인·진·축·병…)은 뺀다 — ‘정가’를 ‘정이’로, ‘인가’를 ‘인이’로
     바꾸는 것처럼 보통 낱말을 망가뜨렸다. 한 글자 글자는 한자 괄호(정(丁))와 함께 어미가 붙으므로
     위 1)의 괄호 규칙과 josaP가 이미 맡는다. */
  var TERMS=['비견','겁재','식신','상관','편재','정재','편관','정관','편인','정인','비겁','식상','재성','관성','인성',
    '천을귀인','도화살','홍염살','역마살','화개살','도화','역마','화개','금여','양인','문창','홍염','백호','괴강',
    '나무','흙','쇠'];
  TERMS=TERMS.sort(function(a,b){return b.length-a.length;});
  var reV=new RegExp('(^|[^가-힣])('+TERMS.join('|')+')('+PARTS+')(?![가-힣])','g');
  html=html.replace(reV,function(m,pre,term,p){ var w=pick(term.charAt(term.length-1),p); return pre+term+(w===p?p:w); });
  return html;
}

S.fixPost=function(html){
  if(!html) return html;
  var KO={'木':'목','火':'화','土':'토','金':'금','水':'수'};
  var out=String(html).replace(/\((木|火|土|金|水)\)(이|가|은|는|을|를|과|와)(?=[\s<.,·)\]!?]|$)/g,function(m,h,p){
    var k=KO[h], jong=('목금'.indexOf(k)>=0);
    var map={'이':jong?'이':'가','가':jong?'이':'가','은':jong?'은':'는','는':jong?'은':'는',
             '을':jong?'을':'를','를':jong?'을':'를','과':jong?'과':'와','와':jong?'과':'와'};
    return '('+h+')'+map[p];
  });
  out=plainPass(out);
  /* 마지막 안전장치 — 자리 이름이 바뀐 뒤 조사가 어긋난 자리를 바로잡는다 */
  out=out.replace(/태어난 달는/g,'태어난 달은').replace(/태어난 달를/g,'태어난 달을').replace(/태어난 달가/g,'태어난 달이')
         .replace(/태어난 시간는/g,'태어난 시간은').replace(/태어난 시간를/g,'태어난 시간을').replace(/태어난 시간가/g,'태어난 시간이')
         .replace(/태어난 해은/g,'태어난 해는').replace(/태어난 해을/g,'태어난 해를').replace(/태어난 해이/g,'태어난 해가')
         .replace(/일주는/g,'나의 자리는').replace(/일주가/g,'나의 자리가')
         .replace(/중심 글자이/g,'중심 글자가').replace(/중심 글자을/g,'중심 글자를').replace(/중심 글자은/g,'중심 글자는').replace(/중심 글자과/g,'중심 글자와');
  out=fixParticleHtml(out);
  return out;
};
S.plainText=plainPass;

/* ---------------------------------------------------------------- 내보내기 */
S.deep=deepOf;
S.pillarsOf=pillarsOf;
S.lineup=lineup;
S.interList=interList;
S.interHTML=interHTML;
S.gongmangText=gongmangText;
S.sinsalHTML=sinsalHTML;
S.strengthText=strengthText;
S.yongText=yongText;
S.stage12=stage12;
S.eightChars=eightChars;
S.STAGE12=STAGE12;
S.STAGE_MEAN=STAGE_MEAN;
S.relType=relType;
S.yearRead=yearRead;
S.monthRead=monthRead;
S.monthWhy=monthWhy;
S.relWeight=relWeight;
S.docu=function(R){ return deepOf(R).docu; };
S.ganzhiOf=ganzhiOf;
S.elTxt=elTxt;
})();
