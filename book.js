/* =====================================================================
   사주봄 인생사주 리포트 — 책자 생성기
   A4 · 크림 배경 · 네이비 제목 · 오렌지 라벨
   ===================================================================== */
(function(){
'use strict';
var S=window.SJ;
var B={pages:[],R:null,c:null,input:null,name:'',num:{},chapters:[]};
window.BOOK=B;

function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}
function n2(n){return n<10?'0'+n:''+n;}
/* v87 · 목록 조각 — 네 기둥이 겹치는 장에서 UL을 부르는데 정의가 없어
   같은 글자가 두 번 오는 사주는 책자를 만들다 멈췄다. 여기서 정의한다. */
function UL(a){ return '<ul>'+a.map(function(x){ return '<li>'+x+'</li>'; }).join('')+'</ul>'; }
function elK(i){return S.EL_KO[i]+'('+S.EL_HAN[i]+')';}
function elS(i){return '<b>'+S.EL_KO[i]+'</b>('+S.EL_HAN[i]+')';}
function stemS(s){return S.STEM_KO[s]+'('+S.STEM_HAN[s]+')';}
function brS(b){return S.BR_KO[b]+'('+S.BR_HAN[b]+')';}
function josa(s,pair){var c=s.charCodeAt(s.length-1);var has=(c>=0xAC00&&c<=0xD7A3)&&((c-0xAC00)%28)!==0;return has?pair[0]:pair[1];}
function elKj(i,p){ return elK(i)+josa(S.EL_KO[i],p||'이가'); }
function bj(b,pair){ return brS(b)+josa(S.BR_KO[b],pair); }
function sj(s,pair){ return stemS(s)+josa(S.STEM_KO[s],pair); }
function DD(){ return S.deep(B.R); }

/* =====================================================================
   v86 · 한 문장을 두 번 쓰지 않기 위한 재료
   — 근거(일지·십성·오행·운성)는 한 자리에서만 길게 쓰고, 다른 장에서는
     그 장의 관점(성격·관계·사랑·결혼·가족·돈·일·몸)으로 다시 쓴다.
     아래 문장은 각각 한 장에서 한 번만 쓰인다.
   ===================================================================== */
var BR_CITE=[
 {img:'한밤의 물',gift:'말하지 않는 생각의 방이 넓은',
  persona:'겉은 조용하고 무던해 보이는데, 속에는 정리되지 않은 생각의 방이 여러 개 있습니다.',
  close:'오래 보면 이 사람이 말보다 관찰로 사람을 판단한다는 것을 알게 됩니다.',
  relation:'말수가 적어 처음엔 어렵게 느껴지지만, 한 번 자리를 잡으면 그 자리를 오래 지킵니다.',
  love:'좋아할수록 말이 줄어서, 상대는 그 침묵을 마음이 식은 신호로 오해합니다.',
  marry:'마음을 여는 데 시간이 걸리고, 열고 나면 좀처럼 닫지 않습니다.',
  spouse:'말없이 곁을 지키며 필요한 순간에만 말하는 사람',
  family:'가족에게도 속을 다 꺼내지 않아, 다정함이 때로 무관심으로 읽힙니다.',
  work:'혼자 정리하는 시간이 보장된 자리에서 오래 갑니다.'},
 {img:'언 땅',gift:'천천히 데우고 한 번 데우면 오래 가는',
  persona:'처음엔 반응이 느려 보이는데, 한 번 마음을 데우면 그 온기가 오래갑니다.',
  close:'가까운 사람은 이 사람의 느린 대답이 무관심이 아니라 확인이라는 것을 압니다.',
  relation:'급하게 친해지지는 않지만, 한 번 친해진 사람은 오래 곁에 둡니다.',
  love:'마음을 정하는 데 시간이 걸리고, 정한 뒤에는 좀처럼 흔들리지 않습니다.',
  marry:'사랑을 말보다 생활로 증명하는 쪽이라, 표현이 없다고 마음이 없는 것은 아닙니다.',
  spouse:'묵묵히 맡은 일을 해내는 사람',
  family:'가족의 수고를 조용히 맡아 하고, 그 사실을 말하지 않습니다.',
  work:'한 우물을 오래 파는 자리에서 인정받습니다.'},
 {img:'이른 봄의 움직임',gift:'가만히 있어도 새 일을 벌이려는',
  persona:'가만히 있어도 안에서 새 일을 벌이려는 충동이 올라와, 늘 무언가를 시작하는 사람으로 보입니다.',
  close:'가까운 사람은 이 사람이 쉬는 법을 모른다는 것을 먼저 알아챕니다.',
  relation:'먼저 말을 걸고 먼저 자리를 만드는 쪽이라, 모임이 이 사람 손에서 열립니다.',
  love:'좋아하면 곧바로 행동으로 나서서, 상대가 그 속도를 따라오지 못할 때가 있습니다.',
  marry:'관계를 여는 것은 빠른데, 그 관계를 오래 유지하는 기술은 따로 배워야 합니다.',
  spouse:'먼저 움직여 길을 여는 사람',
  family:'가족의 새 일을 먼저 제안하고 앞장서지만, 뒷정리는 다른 사람 몫이 되기 쉽습니다.',
  work:'새 판을 여는 자리에서 앞장서는 역할이 맞습니다.'},
 {img:'새순',gift:'부드럽게 자라려는 힘이 센',
  persona:'부드럽게 보이는데, 자기 자라날 자리는 조용히 밀고 나갑니다.',
  close:'가까운 사람은 이 사람이 싫다는 말을 하지 않고 거리로 답한다는 것을 압니다.',
  relation:'부딪히기보다 스며드는 쪽이라, 어느 자리에 놓여도 튀지 않습니다.',
  love:'상대의 기분을 먼저 읽고 말투를 맞추다 보니, 정작 자기 마음은 늦게 말합니다.',
  marry:'상대에게 맞추는 힘이 커서, 자기 자리를 잃지 않는 연습이 필요합니다.',
  spouse:'부드럽게 자리를 잡아주는 사람',
  family:'가족 사이의 공기를 먼저 읽고, 갈등이 커지기 전에 말을 낮춥니다.',
  work:'사람 사이를 잇는 자리에서 힘이 납니다.'},
 {img:'안개 낀 땅',gift:'망설이는 동안 여러 갈래를 계산해 두는',
  persona:'하고 싶은 것과 해야 할 것이 겹쳐 보여서, 결정이 느린 사람처럼 비칩니다.',
  close:'가까운 사람은 이 사람이 망설이는 시간에 이미 여러 갈래를 계산해 두었다는 것을 압니다.',
  relation:'말은 잘 어울리지만 선을 긋는 데 시간이 걸려, 관계가 흐릿하게 오래 갑니다.',
  love:'좋아하는 마음과 현실 조건을 함께 저울질해서, 고백이 늦습니다.',
  marry:'마음을 정한 뒤에도 조건을 다시 재는 습관이 있어, 결혼이 늦어지기 쉽습니다.',
  spouse:'현실을 함께 계산해 주는 사람',
  family:'가족의 기대와 자기 뜻 사이에서 오래 망설입니다.',
  work:'여러 사람의 이해를 조율하는 자리에서 강합니다.'},
 {img:'한낮의 열',gift:'마음을 정하면 표정과 말이 확 달라지는',
  persona:'마음을 정하기 전에는 조용한데, 정하고 나면 표정과 말이 확 달라집니다.',
  close:'가까운 사람은 이 사람의 온도 변화가 마음의 크기와 같다는 것을 압니다.',
  relation:'호불호가 분명해서 사람을 가리지만, 가린 사람에게는 깊습니다.',
  love:'애정이 생기면 표현이 확실해져서, 상대가 그 온도에 놀랍니다.',
  marry:'감정이 식는 것도 빠른 편이라, 서운함을 쌓아두면 회복이 어렵습니다.',
  spouse:'감정을 숨기지 않는 사람',
  family:'가족에게는 직설이 먼저 나가서, 좋은 말도 세게 들립니다.',
  work:'승부가 걸린 자리에서 힘이 납니다.'},
 {img:'한여름의 해',gift:'밝게 데우는',
  persona:'밝고 시원해 보이는데, 그 밝음 아래에 인정받고 싶은 마음이 따로 있습니다.',
  close:'가까운 사람은 이 사람이 무시당했다고 느낀 장면을 오래 기억한다는 것을 압니다.',
  relation:'사람을 편하게 만드는 힘이 있어, 처음 보는 자리에서도 중심에 섭니다.',
  love:'좋아하는 것을 숨기지 못해서, 상대가 먼저 알아차립니다.',
  marry:'관계가 식는 것도 티가 나서, 말하지 않아도 상대가 먼저 알아챕니다.',
  spouse:'표정으로 다 말하는 사람',
  family:'가족 안에서 분위기를 밝히는 역할을 맡지만, 서운함은 혼자 삭입니다.',
  work:'사람 앞에 서는 자리에서 가장 자연스럽습니다.'},
 {img:'늦여름의 흙',gift:'정이 많고 오래 기억하는',
  persona:'정이 많고 무던해 보여서, 사람들이 이 사람에게 먼저 기대를 겁니다.',
  close:'가까운 사람은 이 사람이 마음에 든 사람을 오래 기억하고, 그 기억으로 사람을 대한다는 것을 압니다.',
  relation:'한 번 정이 들면 오래 곁에 두지만, 정리해야 할 때 가장 늦습니다.',
  love:'좋아하는 사람에게 생활을 맞추다 보니, 자기 자리를 잃을 때가 있습니다.',
  marry:'정으로 오래 버티는 편이라, 서운함을 말하지 않고 쌓아두기 쉽습니다.',
  spouse:'정으로 오래 곁을 지키는 사람',
  family:'가족의 기념일과 사소한 것을 기억하는 쪽입니다.',
  work:'사람을 오래 관리하는 자리에서 강합니다.'},
 {img:'가을의 쇠',gift:'상황을 빨리 판단해 손이 먼저 나가는',
  persona:'상황을 빨리 판단해서, 말보다 손이 먼저 나가는 사람으로 보입니다.',
  close:'가까운 사람은 이 사람이 먼저 손을 대는 만큼 뒤처리도 혼자 한다는 것을 압니다.',
  relation:'일 처리가 빨라 신뢰를 얻지만, 그 속도로 사람을 재단하기도 합니다.',
  love:'호감이 생기면 방법을 먼저 찾아서, 상대는 계획적으로 느낍니다.',
  marry:'문제를 혼자 해결해 두는 습관이, 상대에게는 나를 빼고 결정한다는 인상을 줍니다.',
  spouse:'말없이 문제를 해결해 두는 사람',
  family:'가족의 문제를 혼자 해결하려 해서, 나중에 서운함이 남습니다.',
  work:'현장에서 판단하고 처리하는 자리가 맞습니다.'},
 {img:'서리 내린 결',gift:'정확하고 정갈한',
  persona:'단정하고 감각이 좋아서, 어딘가 기준이 있는 사람으로 보입니다.',
  close:'가까운 사람은 이 사람의 기준이 사람을 가르는 것이 아니라 일을 가르는 것임을 압니다.',
  relation:'예의와 선을 분명히 해서, 어긋난 사람과는 조용히 멀어집니다.',
  love:'마음에 들면 상대의 말과 습관까지 정확히 기억합니다. 그 정확함이 때로 부담이 됩니다.',
  marry:'기준이 높아 함께 사는 사람에게도 같은 기준을 적용합니다. 말투를 한 번만 부드럽게 바꾸면 오래 갑니다.',
  spouse:'정갈하게 자기 자리를 지키는 사람',
  family:'가족에게도 기준을 적용해서, 잔소리로 들릴 때가 있습니다.',
  work:'정확함이 평가받는 자리에서 강합니다.'},
 {img:'가을의 산',gift:'한 번 정하면 지키는',
  persona:'지키려는 마음이 강해서, 처음엔 조용하고 단단한 사람으로 보입니다.',
  close:'가까운 사람은 이 사람이 한 번 문을 닫으면 다시 열지 않는다는 것을 압니다.',
  relation:'쉽게 가까워지지 않지만, 가까워진 사람은 오래 지킵니다.',
  love:'마음을 열기까지 오래 걸리고, 열고 나면 그 관계를 지키는 데 집중합니다.',
  marry:'관계를 지키는 힘은 큰데, 그 힘이 상대에게는 고집으로 보일 수 있습니다.',
  spouse:'한 번 정하면 흔들리지 않는 사람',
  family:'집안의 규칙과 책임을 맡아 지키는 쪽입니다.',
  work:'지켜야 할 것을 맡기는 자리에서 신뢰를 얻습니다.'},
 {img:'깊은 겨울 물',gift:'받아들이는 그릇이 넓고 마음이 깊은',
  persona:'받아들이는 그릇이 넓어 보이는데, 속에는 다 보여주지 않은 깊이가 있습니다.',
  close:'가까운 사람은 이 사람이 다 말하지 않아도 다 알고 있다는 것을 압니다.',
  relation:'사람의 말을 다 받아주지만, 자기 결론은 조용히 따로 정해 둡니다.',
  love:'좋아할수록 말이 줄고, 상대는 그 침묵을 차갑게 읽습니다.',
  marry:'마음을 깊게 쓰는 대신 표현이 적어, 상대가 사랑을 확인하려 애씁니다.',
  spouse:'분위기로 마음을 알아주는 사람',
  family:'가족에게도 속을 다 꺼내지 않아, 다정함이 때로 거리로 읽힙니다.',
  work:'깊이 파고들어 전문성이 쌓이는 자리가 맞습니다.'}
];
function brC(b){ return BR_CITE[S.mod(b,12)]; }
/* 지지마다 몸이 먼저 반응하는 곳 — 시기(대운·세운) 장에서 한 번씩만 쓴다 */
var BR_BODY=['귀·허리·잠','위장·무릎·손발','눈·목·근육','간·눈·손톱',
 '위·피부·복부','혈압·수면·얼굴','심장·잠·얼굴빛','소화·피부·손목',
 '폐·코·대장','피부·호흡기·목','위·관절·피부','허리·귀·잠'];
/* 십성 — 표(4장)에서는 GOD_DEEP을 그대로 쓰고, 나머지 장은 아래 한 조각씩만 가져다 쓴다 */
var GOD_CITE={
 '비견':{role:'자존심·독립심',shadow:'혼자 다 하려는 습관',todo:'맡은 역할을 글로 남기기',work:'혼자 판단하고 책임지는 자리',love:'편해서 가까워지지만 서운함은 말하지 않는 사이',money:'내 이름으로 도는 돈',pillar:'이 자리의 일을 내 힘으로 떠맡는 방식으로 나타납니다.'},
 '겁재':{role:'판을 키우는 추진력',shadow:'계산이 흐려지는 순간',todo:'몫과 정산 날짜를 먼저 적기',work:'사람과 함께 판을 넓히는 자리',love:'소개와 모임에서 시작해 경쟁이 섞이기 쉬운 사이',money:'사람을 거쳐 도는 돈',pillar:'이 자리의 일이 사람을 통해 커지는 방식으로 나타납니다.'},
 '식신':{role:'좋아하는 것을 오래 하는 힘',shadow:'편한 쪽으로 흐르는 습관',todo:'만든 것을 밖으로 공개하기',work:'만들고 먹이고 가르치는 일',love:'편안함이 매력이 되어 오래 가는 사이',money:'취미가 수입이 되는 돈',pillar:'이 자리의 일이 좋아하는 것을 오래 해서 완성되는 방식으로 나타납니다.'},
 '상관':{role:'재능과 말',shadow:'말이 먼저 나가는 순간',todo:'말의 속도를 반 박자 늦추기',work:'발표·기획·강의처럼 표현이 값이 되는 자리',love:'말과 매력이 앞서서 시작은 빠르고 오해도 잦은 사이',money:'재능이 값이 되는 돈',pillar:'이 자리의 일이 말과 재능으로 밖에 드러나는 방식으로 나타납니다.'},
 '편재':{role:'큰 판을 보는 눈',shadow:'씀씀이가 앞서는 순간',todo:'큰 지출의 한도를 먼저 정하기',work:'영업·유통·새 시장을 여는 자리',love:'만남이 빨리 구체화되는 대신 조건이 앞서는 사이',money:'크게 도는 돈',pillar:'이 자리의 일이 큰 판을 보고 움직이는 방식으로 나타납니다.'},
 '정재':{role:'쌓고 관리하는 힘',shadow:'기회를 늦게 잡는 순간',todo:'숫자로 한 번 더 확인하기',work:'관리·회계·자격처럼 기준이 분명한 자리',love:'조건을 먼저 확인하고 천천히 가까워지는 사이',money:'쌓이는 고정 수입',pillar:'이 자리의 일이 꾸준히 쌓아 관리하는 방식으로 나타납니다.'},
 '편관':{role:'압박을 견디는 힘',shadow:'혼자 안고 버티는 습관',todo:'압박을 나눠 맡기기',work:'압박이 큰 현장에서 진가가 나는 자리',love:'긴장이 먼저 오고 표현이 거친 사이',money:'압박으로 느껴지는 돈',pillar:'이 자리의 일이 압박을 견디며 책임을 지는 방식으로 나타납니다.'},
 '정관':{role:'질서와 자리',shadow:'형식에 매달리는 순간',todo:'자격과 절차를 하나씩 갖추기',work:'조직·공적 절차 안에서 인정받는 자리',love:'관계의 이름이 빨리 정해지는 사이',money:'자리가 만들어 주는 돈',pillar:'이 자리의 일이 규칙과 자리를 통해 인정받는 방식으로 나타납니다.'},
 '편인':{role:'혼자 깊어지는 직관',shadow:'결정을 미루는 습관',todo:'마감을 정해 실행으로 옮기기',work:'연구·정리·전문성이 쌓이는 자리',love:'생각이 길어져 고백이 늦는 사이',money:'준비와 공부에 쓰는 돈',pillar:'이 자리의 일이 혼자 깊이 파고드는 방식으로 나타납니다.'},
 '정인':{role:'배우고 품는 힘',shadow:'확신을 기다리는 습관',todo:'배움에 기한을 두기',work:'교육·상담·기획처럼 배운 것이 일이 되는 자리',love:'돌봄이 사랑으로 느껴지는 사이',money:'배움에 쓰는 돈',pillar:'이 자리의 일이 배우고 품는 방식으로 쌓이는 것으로 나타납니다.'}
};
function godC(g){ return GOD_CITE[g]||GOD_CITE['비견']; }
/* 기운의 다섯 묶음 — 이름과 재료만 따로 꺼내 쓴다 */
var GRP_CITE={
 '비겁':{name:'나와 같은 편의 기운',keys:'자존심·독립심·동료'},
 '식상':{name:'밖으로 내보내는 기운',keys:'재능·표현·기술'},
 '재성':{name:'현실을 만드는 기운',keys:'돈·성과·책임'},
 '관성':{name:'나를 규율하는 기운',keys:'조직·규칙·자리'},
 '인성':{name:'나를 채우는 기운',keys:'배움·휴식·사람의 도움'}
};
function grpC(g){ return GRP_CITE[g]||{name:g,keys:g}; }
/* 오행 — 3장에서 긴 설명을 쓰고, 다른 장은 아래 한 줄만 가져다 쓴다 */
var EL_CITE=[
 {over:'생각과 계획이 먼저 앞서서, 벌인 일의 마무리가 늦어집니다',lack:'결단이 늦고 시작을 스스로 허락하지 못합니다',clash:'말이 앞서고 결정이 늦어지는 순간'},
 {over:'감정과 표현이 빨라서, 열이 오르면 밤낮이 뒤집힙니다',lack:'마음은 뜨거운데 표현이 늦어, 인정받지 못하면 조용히 시듭니다',clash:'감정이 먼저 오르고 말이 그 뒤를 따라가는 순간'},
 {over:'챙길 것이 많아지고 남의 일까지 떠안습니다',lack:'중심이 흔들려 결정을 미루고 누군가에게 기대고 싶어집니다',clash:'역할이 흐려진 채 책임만 늘어나는 순간'},
 {over:'기준이 분명하고 선을 긋는 말투가 상처가 됩니다',lack:'마무리와 결단이 늦고 미련이 오래 남습니다',clash:'기준을 말로 확인하지 않고 넘어가는 순간'},
 {over:'생각이 깊어져 밤에 깨어 있고 결정이 느려집니다',lack:'감정의 온도가 마르고 잠이 얕아집니다',clash:'혼자 정리할 시간 없이 결론을 요구받는 순간'}
];
/* 운성 — 5장 표(UNSUNG_MEAN)와 다른 각도로 7장에서 한 번만 쓴다 */
var UNS_CITE={
 '장생':'기운이 막 트여 시작은 느리지만 배운 것이 오래 남는',
 '목욕':'감정이 먼저 움직여 인연이 잦은 대신 중심을 자주 잃는',
 '관대':'옷을 갖춰 입어 사람 앞에 서는 일이 자연스러운',
 '임관':'자리를 맡아 책임이 붙는 만큼 말의 무게가 생기는',
 '제왕':'가장 세서 밀어붙이는 힘과 고집이 같은 뿌리인',
 '쇠':'한 번 꺾여 사람을 보는 눈이 먼저 자라는',
 '병':'기운이 가라앉아 예민함이 배려로 바뀌는',
 '사':'끝을 정리해 미련을 빨리 털어내는 대신 차갑게 보이는',
 '묘':'안으로 들어가 혼자 있는 시간이 재료가 되는',
 '절':'끊어져 새 판을 여는 대신 관계가 자주 끊기는',
 '태':'씨앗이라 아직 드러나지 않아 남이 알아보지 못하는',
 '양':'돌보는 힘이 크고 자기 몫은 뒤로 미루는'
};
var STR_CITE={ '강':'힘이 넘치는데 풀 곳이 없을 때 먼저 지칩니다 — 밖으로 쓰는 일을 하나 정해두세요',
  '중':'결정을 미루고 저울질이 길어질 때 먼저 지칩니다 — 작은 결정부터 끝내세요',
  '약':'혼자 버티는 자리에서 먼저 지칩니다 — 도움을 청할 사람을 처음부터 곁에 두는 쪽이 오래 갑니다' };
/* 일간 — 성격 장(DM_DEEP)과 다른 각도로 관계·일에서 한 번씩만 쓴다 */
var DM_ALT=[
 {first:'낯선 자리에서도 말투가 정갈해서, 첫인상이 또렷하게 남습니다',drain:'내 뜻대로 되지 않는데 설명도 못 하는 자리에서 먼저 지칩니다'},
 {first:'상대의 기분을 먼저 읽고 말투를 맞추는 쪽이라, 어느 자리에도 스며듭니다',drain:'내가 맞춰주는 만큼 상대가 맞춰주지 않을 때 소리 없이 지칩니다'},
 {first:'표정과 말이 같은 방향이라, 처음 봐도 속이 보이는 사람으로 기억됩니다',drain:'분위기가 무겁고 말이 오가지 않는 자리에서 먼저 지칩니다'},
 {first:'말수가 적고 목소리가 낮아서, 한마디가 오래 남는 사람입니다',drain:'챙긴 마음이 당연하게 여겨질 때 조용히 지칩니다'},
 {first:'말이 느리고 표정 변화가 적어서, 처음엔 무뚝뚝하게 보입니다',drain:'계획이 자꾸 바뀌고 지킨 약속이 가볍게 넘겨질 때 지칩니다'},
 {first:'상대가 말하기 전에 필요한 것을 먼저 알아채서, 함께 있으면 편하다는 말을 듣습니다',drain:'남의 감정까지 떠안고 정리되지 않은 잔일이 이어질 때 지칩니다'},
 {first:'결단이 빠르고 말이 분명해서, 사람들이 이 사람의 위치를 정확히 압니다',drain:'결론 없이 길게 도는 대화에서 먼저 지칩니다'},
 {first:'단정하고 감각이 좋아서, 말투와 취향에 기준이 있는 사람으로 보입니다',drain:'완성도가 떨어지는 상태로 마무리해야 할 때 지칩니다'},
 {first:'넓고 유연해서 웬만한 말에 흔들리지 않습니다',drain:'선택지가 너무 많아 결정을 미뤄야 할 때 지칩니다'},
 {first:'조용하고 섬세해서, 분위기를 정확히 읽는 사람으로 보입니다',drain:'소란스런 자리와 감정 소모가 큰 대화에서 지칩니다'}
];
/* 사주 용어를 생활의 말로 — 책 안 어디서나 같은 이름을 쓴다 */
function plainGrp(g){
  return ({'비겁':'나와 동료의 기운','식상':'표현과 재능의 기운','재성':'돈과 성과의 기운',
           '관성':'자리와 책임의 기운','인성':'배움과 보호의 기운'})[g]||g;
}
function strengthWord(R){ return R.strength==='강'?'강한 편':(R.strength==='약'?'약한 편':'고른 편'); }
/* v98 · ‘~의 결’이라는 상투어 대신 생활의 말로 — 열 가지 성향의 한 줄 이름 */
var GOD_PLAIN={'비견':'내 힘으로 서려는 마음','겁재':'사람과 함께 판을 키우려는 힘','식신':'좋아하는 것을 오래 해내는 힘','상관':'재능과 말을 밖으로 드러내는 힘','편재':'큰 판을 보고 움직이는 눈','정재':'꾸준히 쌓고 관리하는 힘','편관':'압박을 견디며 책임을 지는 힘','정관':'질서와 자리를 만들어 내는 힘','편인':'혼자 깊이 파고드는 힘','정인':'배우고 품는 힘'};
function godP(g){ return GOD_PLAIN[g]||S.GOD_KEY[g]; }
function salsAt(d,pos){
  return d.sals.filter(function(x){ return x.pos===pos; }).map(function(x){ return x.name; });
}
function relsAt(d,pos){
  return d.branchRels.filter(function(r){ return r.a===pos||r.b===pos; })
    .map(function(r){ return (r.a===pos?r.b:r.a)+' '+r.type+'('+r.pair+')'; });
}
/* v98 · 자리 이름을 독자가 바로 알아보게 — 표와 본문에서 같은 이름을 쓴다 */
var POS_HEAD={year:'태어난 해',month:'태어난 달',day:'일주',hour:'태어난 시간'};
var POS_SOFT={'년주':'태어난 해','월주':'태어난 달','일주':'나의 자리','시주':'태어난 시간'};
var POS_ROW={'년주':'태어난 해(년지)','월주':'태어난 달(월지)','일주':'나·배우자(일지)','시주':'태어난 시간(시지)'};
var POS_POS={'년지':'태어난 해(년지)','월지':'태어난 달(월지)','일지':'나·배우자(일지)','시지':'태어난 시간(시지)','일주':'나·배우자(일지)'};

/* ---------------- 십이운성 ---------------- */
var UNSUNG_START=[11,6,2,9,2,9,5,0,8,3]; /* 갑해 을오 병인 정유 무인 기유 경사 신자 임신 계묘 — v103 을(乙) 장생 자리 오(午)로 수정 */
var UNSUNG=['장생','목욕','관대','임관','제왕','쇠','병','사','묘','절','태','양'];
function unsung(dayStem,branch){
  var st=UNSUNG_START[dayStem];
  var idx=(dayStem%2===0)?S.mod(branch-st,12):S.mod(st-branch,12);
  return UNSUNG[idx];
}
var UNSUNG_MEAN={
 '장생':'새로 시작하는 힘. 배우고 자라는 자리라 처음엔 느리지만 오래 갑니다.',
 '목욕':'물에 몸을 담근 상태. 감정이 많고 인연이 잦지만 중심을 잡기 어렵습니다.',
 '관대':'옷을 갖춰 입은 자리. 사회성이 좋고 사람 앞에 서는 힘이 있습니다.',
 '임관':'자리를 맡은 자리. 책임과 권한이 함께 오고 조직에서 인정받습니다.',
 '제왕':'가장 강한 자리. 힘이 넘치지만 고집과 독선이 함께 옵니다.',
 '쇠':'한 번 꺾인 자리. 경험으로 사람을 살피는 눈이 생깁니다.',
 '병':'기운이 약한 자리. 몸과 마음이 예민해지고 배려가 깊어집니다.',
 '사':'끝을 정리하는 자리. 결단이 빠르고 미련이 적습니다.',
 '묘':'안으로 들어간 자리. 생각이 깊고 혼자 있는 시간이 필요합니다.',
 '절':'끊어진 자리. 변화가 잦고 새 판을 여는 힘이 있습니다.',
 '태':'씨앗의 자리. 아직 드러나지 않았지만 가능성이 큽니다.',
 '양':'기르는 자리. 받아들이고 돌보는 힘이 있습니다.'
};
/* ---------------- 신살 ---------------- */
var SAMHAP={0:['신','자','진'],1:['사','유','축'],2:['인','오','술'],3:['해','묘','미']};
function samOf(b){
  var h=S.BR_KO[b];   /* 한자 글자로 비교하면 늘 실패해 늘 3이 되던 자리 */
  if('신자진'.indexOf(h)>=0) return 0;
  if('사유축'.indexOf(h)>=0) return 1;
  if('인오술'.indexOf(h)>=0) return 2;
  return 3;
}
var DOHWA=[3,6,9,0]; var YEOKMA=[8,11,2,5]; var HWAgae=[4,1,4,1];
function salsOf(R){
  var out=[];
  var branches={년지:R.yIdx%12, 월지:R.mIdx%12, 일지:R.dBranch};
  if(R.hIdxP!=null) branches['시지']=R.hIdxP%12;
  var base=samOf(R.dBranch);
  var dohwaBr=DOHWA[base], yeokBr=YEOKMA[base], hwaBr=HWAgae[base];
  for(var k in branches){
    if(branches[k]===dohwaBr) out.push({n:'도화살',b:k,t:'사람을 끄는 힘. 인연이 많고 눈에 띄지만, 관계에서 중심을 잡는 연습이 필요합니다.'});
    if(branches[k]===yeokBr) out.push({n:'역마살',b:k,t:'움직이는 힘. 이사·여행·이직이 잦고, 한곳에 머무는 것이 오히려 어색합니다.'});
    if(branches[k]===hwaBr) out.push({n:'화개살',b:k,t:'혼자 깊어지는 힘. 종교·예술·연구 쪽에 재능이 있고 고독을 견디는 힘이 있습니다.'});
  }
  var cheonul={0:[1,7],4:[1,7],6:[1,7],1:[0,8],5:[0,8],2:[11,9],3:[11,9],8:[3,5],9:[3,5],7:[2,6]}[R.dStem];
  if(cheonul){ for(var k2 in branches){ if(cheonul.indexOf(branches[k2])>=0) out.push({n:'천을귀인',b:k2,t:'막힐 때 사람이 나타나는 힘. 어려운 자리에서 도움을 받는 복이 있습니다.'}); } }
  var munchang=[5,6,8,9,8,9,11,0,2,3][R.dStem];
  for(var k3 in branches){ if(branches[k3]===munchang) out.push({n:'문창귀인',b:k3,t:'배움과 글의 재능. 기록하고 설명하는 일에서 힘이 납니다.'}); }
  return out;
}

/* ---------------- 페이지 조립 ---------------- */
function page(label,body,opt){
  opt=opt||{};
  return '<section class="pg"><div class="pg-hd"><span class="l">사주봄 · LIFE SAJU REPORT</span><span class="r">'+label+'</span></div>'+
    '<div class="pg-bd'+(opt.spread?' spread':'')+'">'+body+'</div>'+
    '<div class="pg-ft"><span>사주봄 · 인생사주 리포트</span><span class="pn">__PN__</span></div></section>';
}
function push(html){ B.pages.push(html); }
function chapter(key,no,title,sub){
  B.chapters.push({key:key,no:no,title:title,sub:sub,page:B.pages.length+1});
}
function secLabel(no,label){ return '<div class="sec-label"><span>'+no+'</span>'+label+'</div>'; }
/* v84 · 장의 결론을 담은 상자는 문장에 형광펜을 긋는다(굵은 글씨 + 연한 노랑) */
var KEY_CT=/한 줄|결론 세 줄|가슴에 탁/;
function callout(title,body){ return '<div class="callout'+(KEY_CT.test(title)?' key':'')+'"><div class="ct">'+title+'</div>'+body+'</div>'; }
/* v98 · 핵심 상자에는 문단 전체를 칠하지 않고, 첫 번째 굵은 구절(한 핵심 문장) 하나에만 형광펜을 긋는다 */
function markKeyCallouts(html){
  return String(html).replace(/<div class="callout key">(<div class="ct">[\s\S]*?<\/div>)([\s\S]*?)<\/div>/g,function(m,head,inner){
    var ps=inner.match(/<p>[\s\S]*?<\/p>/g)||[];
    if(!ps.length) return m;
    var p=ps[0], mb=p.match(/<b>[\s\S]*?<\/b>/);
    if(mb){
      inner=inner.replace(p,p.replace(mb[0],'<mark class="hl-key">'+mb[0]+'</mark>'));
    } else if(ps.length===1) {
      var bare=p.replace(/^<p>/,'').replace(/<\/p>$/,'');
      var mm=bare.match(/^[\s\S]*?\.(?=\s|$)/);
      if(mm) inner=inner.replace(p,'<p><mark class="hl-key">'+mm[0]+'</mark>'+bare.slice(mm[0].length)+'</p>');
    }
    return '<div class="callout key">'+head+inner+'</div>';
  });
}

/* ---------------- 시기 계산 : 특정 십성이 세운·대운·달로 들어오는 자리 ---------------- */
function seunStarsOf(R,grp,n){
  var out=[], y0=(R.seun&&R.seun[0])?R.seun[0].year:new Date().getFullYear();
  for(var i=0;i<(n||6);i++){
    var y=y0+i, idx=S.mod(y-4,60), g=S.tenGod(R.dStem,idx%10);
    if(S.GOD_GROUP[g]===grp) out.push({y:y,g:g,s:idx%10,b:idx%12,age:y-R.y,rel:S.monthTag(S.branchRel(R.dBranch,idx%12))});
  }
  return out;
}
function monthStarsOf(R,grp,n){
  var out=[], now=new Date(), y=now.getFullYear(), m=now.getMonth()+1;
  for(var i=0;i<(n||14);i++){
    var mp=S.monthPillarOf(y,m), g=S.tenGod(R.dStem,mp.stem), tag=S.monthTag(S.branchRel(R.dBranch,mp.branch));
    if(S.GOD_GROUP[g]===grp||tag==='합') out.push({y:y,m:m,g:g,s:mp.stem,b:mp.branch,tag:tag,star:S.GOD_GROUP[g]===grp});
    m++; if(m>12){m=1;y++;}
  }
  return out;
}
function daeunStarsOf(R,grp){
  var out=[];
  R.daeun.forEach(function(d,i){ var g=S.tenGod(R.dStem,d.idx%10); if(S.GOD_GROUP[g]===grp) out.push({i:i,from:d.from,to:d.to,g:g,s:d.idx%10,b:d.idx%12,cur:i===R.curDaeun}); });
  return out;
}
/* v47 · 60갑자를 한글(한자)로 — 정미(丁未) */
function gzP(st,br){ return S.STEM_KO[st%10]+S.BR_KO[br%12]+'('+S.STEM_HAN[st%10]+S.BR_HAN[br%12]+')'; }
/* v64 · 표 안의 ‘수(水)·갑인(甲寅)’처럼 한자 괄호가 괄호 안에서 쪼개지지 않게 감싼다 */
function tw_(s){ return '<span class="tw">'+s+'</span>'; }
B.gzP=gzP;
function seunTxt(o){ return '<b>'+o.y+'년('+S.STEM_KO[o.s]+S.BR_KO[o.b]+' · '+o.g+', '+o.age+'세)</b>'; }
function monthTxt(o){ return '<b>'+o.y+'년 '+o.m+'월('+S.STEM_KO[o.s]+S.BR_KO[o.b]+' · '+o.g+(o.tag==='합'?' · 일지와 합':'')+')</b>'; }

/* ---------------- 표지 ---------------- */
function coverPage(){
  var R=B.R;
  return '<section class="pg cover"><div class="art" style="background-image:url(./assets/cover-art.jpg)"></div><div class="veil"></div><div class="frame"><i></i></div>'+
    '<div class="inner"><div><div class="cover-brand">사주봄</div>'+
    '<div class="han">인생사주 리포트</div><div class="rule"></div><div class="sub">PREMIUM LIFE REPORT</div></div>'+
    '<div class="epi"><span class="orn"></span><p>여덟 글자에 새겨진 하늘의 뜻을 풀어,<br>당신 인생의 봄날을 전해드립니다</p></div>'+
    '<div class="box"><div class="nm">'+esc(B.name)+'</div>'+
    '<div class="d"><span class="d-ln">'+R.y+'.'+n2(R.m)+'.'+n2(R.d)+(R.hasTime?' · '+hourText(R):' · 시간 모름')+'</span>'+
    '<span class="d-ln">'+gzP(R.dStem,R.dBranch)+'일주</span>'+
    '<span class="d-ln d-sub">'+S.ILJU[R.dIdx][0]+'</span></div></div>'+
    '<div class="cover-ft">2026 · SAJUBOM · __TOT__ PAGES</div></div></section>';
}
function hourText(R){
  if(R.hIdxP==null) return '시간 모름';
  return S.BR_KO[R.hIdxP%12]+'시 무렵';
}

/* ---------------- 서문 ---------------- */
function introPage(){
  var R=B.R,c=B.c;
  var body=secLabel('PROLOGUE','발간에 부쳐')+
   '<h1>당신의 여덟 글자를<br><span class="accent">한 사람의 설계도로</span></h1>'+
   '<p class="lead">이 책을 덮을 때쯤, 당신은 자기 자신에 대해 남에게 설명하지 못했던 것 하나를 알게 됩니다. 그것이 이 책의 목적입니다.</p>'+
   '<p>사주는 미래를 정해둔 예언이 아닙니다. 태어난 순간의 하늘을 여덟 글자로 적어둔 <b>기록</b>이고, 그 기록은 “이 사람이 어떤 조건에서 잘 자라고, 어디서 먼저 지치는가”를 알려줍니다.</p>'+
   '<p>'+esc(B.name)+' 님의 여덟 글자는 <b>'+S.eightChars(R)+'</b>입니다. 그중 나를 대표하는 중심 글자는 '+stemS(R.dStem)+S.josaP(S.STEM_KO[R.dStem],'이가')+'고, 그 위에 '+brS(R.dBranch)+S.josaP(S.BR_KO[R.dBranch],'이가')+' 앉아 <b>'+S.ILJU[R.dIdx][0]+'</b>의 결을 만듭니다. 가장 넉넉한 기운은 '+elS(c.mostI)+', 가장 적은 기운은 '+elS(c.leastI)+'입니다.</p>'+
   '<p class="lead" style="font-size:15px">이 책은 사주를 한 번도 배운 적 없는 분을 위해 썼습니다. 어려운 용어는 쓰지 않았고, 쓰더라도 바로 옆에 생활의 말로 풀어 두었습니다.</p>'+
   '<p>읽는 순서는 이렇습니다. <b>1장 총평</b>에서 이 사람의 요약을 먼저 보고, <b>2장부터 8장</b>까지는 성격·관계·재물·직업·사랑·가족·건강입니다. <b>9장부터 11장</b>은 시간의 지도(평생 10년 → 향후 5년 → 2027년 12개월)이고, <b>12장부터 18장</b>은 여덟 글자·네 기둥·12운성을 깊이 읽는 심화 장입니다. 급하면 <b>9장(평생의 10년 지도)</b>과 <b>11장(2027년 12개월)</b>부터 펼치셔도 좋습니다.</p>'+
   '<p>읽는 동안 세 가지 질문을 마음에 두시면 좋습니다. “나는 어떤 조건에서 힘이 나는가”, “나는 어떤 상황에서 먼저 지치는가”, “지금 내가 미루고 있는 결정은 무엇인가”. 이 책의 모든 장은 이 세 질문에 서로 다른 각도에서 답하는 글입니다. 그래서 한 번에 다 읽지 않아도 괜찮습니다.</p>'+
   callout('이 책을 읽는 방법','<p>여기 적힌 문장은 정답이 아니라 <b>질문</b>입니다. “내가 왜 이 자리에서 지치는지”, “왜 같은 관계를 반복하는지”에 대한 하나의 설명으로 읽어주세요. 맞지 않는 문장은 넘기시면 됩니다. 마음에 걸리는 장부터 펼치는 것이 가장 좋은 읽기입니다.</p>')+
   '<p class="small">※ 본 책자는 사주명리 상징을 생활의 언어로 옮긴 참고 해석입니다. 의학적 진단, 법률·투자 판단을 대신하지 않습니다.</p>';
  push(page('PROLOGUE',body,{spread:true}));
}

/* ---------------- 목차 ---------------- */
/* 목차 위에는 제목 대신 한 줄 안내만 — ‘이 책의 지도’ 같은 큰 제목은 두지 않는다 */
function tocIntro(){
  return '<p class="toc-lede">__CHCNT__ 개의 장이 다섯 부분으로 이어집니다. 관심 있는 장부터 펼쳐 보세요.</p>';
}
/* 목차 1쪽에 재물의 마지막 장인 '10-4 문서와 부동산'까지 담아, 문서운이 빠졌다고
   오해하지 않게 한다(2쪽에는 나머지 장이 들어간다). */
function tocHalf(rows){
  var half=Math.ceil(rows.length/2);
  var at=-1;
  for(var i=0;i<B.chapters.length;i++){ if(B.chapters[i].key==='docu'){ at=i; break; } }
  if(at>=half && at<=15) half=at+1;
  return half;
}
function tocPages(){
  var rows=B.chapters.map(function(ch){
    return '<div class="toc-r" data-goto="'+ch.page+'" role="link" tabindex="0"><span class="n">'+ch.no+'</span><span class="t">'+ch.title+'</span><span class="d"></span><span class="p">__TOC_'+ch.key+'__</span></div>';
  });
  var half=tocHalf(rows);
  push(page('CONTENTS 01','<div class="sec-label"><span>00</span>목차 · CONTENTS</div>'+tocIntro()+'<div class="toc-list">'+rows.slice(0,half).join('')+'</div>',{spread:true}));
  push(page('CONTENTS 02','<div class="sec-label"><span>00</span>목차 · CONTENTS</div><h2 class="toc-more">목차 이어서</h2><div class="toc-list">'+rows.slice(half).join('')+'</div>',{spread:true}));
}

/* ---------------- 1장 요약 ---------------- */
function summaryPage(){
  var R=B.R,c=B.c;
  var best=S.bestDaeun(R,c);
  var bestG=S.tenGod(R.dStem,R.daeun[best.i].idx%10);
  var tags='<div style="margin:2mm 0 5mm"><span class="tag">'+gzP(R.dStem,R.dBranch)+'일주</span><span class="tag navy">기운은 '+strengthWord(R)+'</span><span class="tag">채울 기운 '+elK(c.yongEl)+'</span><span class="tag soft">'+plainGrp(c.topGrp)+'</span><span class="tag soft">'+godP(c.topGodInGrp)+'</span></div>';
  var body=secLabel('01','EXECUTIVE SUMMARY · 총평')+
   '<h1>한 장으로 보는<br><span class="accent">'+esc(B.name)+' 님의 설계도</span></h1>'+tags+
   '<p class="lead">“잘하고 있는데 왜 이렇게 지치지?” — 이 사주에서 가장 자주 되풀이되는 느낌입니다. 그 이유가 여덟 글자 안에 있습니다.</p>'+
   callout('가슴에 탁 · 이 사주의 숨은 한 줄','<p>'+S.punchline(R,'book',B.input)+'</p>')+
   '<p>여덟 글자는 <b>'+S.eightChars(R)+'</b>이고, 그중 나를 대표하는 중심은 <b>'+gzP(R.dStem,R.dBranch)+'일주</b>입니다. 중심 글자를 받쳐 주는 기운이 '+(R.strength==='강'?'넉넉해서':(R.strength==='약'?'적어서':'고르게 놓여 있어서'))+', 겉으로 드러나는 인상이 실제보다 '+(R.strength==='약'?'부드럽고 담백해':'단단하고 안정돼')+' 보입니다.</p>'+
   '<table><tr><th>항목</th><th>이 사주에서</th></tr>'+
   '<tr><td class="k">가장 두터운 힘</td><td>'+grpC(c.topGrp).name+' — '+grpC(c.topGrp).keys+'이 이 사주에서 가장 두꺼운 재료입니다.</td></tr>'+
   '<tr><td class="k">타고난 성향</td><td><b>'+godC(c.topGodInGrp).role+'</b> — '+godC(c.topGodInGrp).shadow+'이 이 성향의 그늘입니다.</td></tr>'+
   '<tr><td class="k">채우면 좋은 기운</td><td>'+elK(c.yongEl)+' — 이 기운이 도는 달과 해에 중요한 결정을 잡으면 수월합니다.</td></tr>'+
   '<tr><td class="k">가장 지치는 순간</td><td>'+STR_CITE[R.strength]+'</td></tr>'+
   '<tr><td class="k">가장 힘이 실리는 때</td><td>'+R.daeun[best.i].from+'~'+R.daeun[best.i].to+'세 · '+bestG+' — '+(S.DAEUN_KEY[bestG]||'')+'의 10년</td></tr>'+
   '<tr><td class="k">지금 서 있는 자리</td><td>'+R.age+'세 · '+R.daeun[R.curDaeun].from+'~'+R.daeun[R.curDaeun].to+'세의 10년 가운데 '+(R.age-R.daeun[R.curDaeun].from+1)+'년 차</td></tr></table>'+
   callout('이 책의 결론 세 줄','<p>1. 이 사주는 <b>'+godP(c.topGodInGrp)+'</b>이 쓰이는 자리에서 가장 편안합니다. 그 힘이 쓰이지 않는 자리에서는 능력과 별개로 먼저 지칩니다.</p><p>2. 필요한 기운은 '+elK(c.yongEl)+'입니다. 큰 사건보다 매일의 작은 선택이 균형을 만듭니다.</p><p>3. <b>10년 흐름</b>은 <b>'+R.daeun[best.i].from+'~'+R.daeun[best.i].to+'세</b>에 가장 크게 열립니다. 그 전에 무엇을 심어두는지가 결과를 바꿉니다.</p>');
  chapter('summary','01','총평 · 한 장 요약','여덟 글자·타고난 성향·채울 기운·10년 흐름');
  push(page('01 / SUMMARY',body,{spread:true}));
}

/* ---------------- 2장 원국 ---------------- */
function chartPage(){
  var R=B.R,c=B.c,d=S.deep(R);
  var cells=[['년주','태어난 해',R.yIdx],['월주','태어난 달',R.mIdx],['일주','나·배우자',R.dIdx],['시주','태어난 시간',R.hIdxP]];
  var h='<div class="chart4">';
  cells.forEach(function(x,i){
    var ix=x[2];
    if(ix==null){ h+='<div class="c"><div class="lab">'+x[1]+'</div><div class="god">시간 미상</div><div class="st" style="color:#7C6E58">—</div><div class="ko">시간 모름</div><div class="st" style="color:#7C6E58">—</div><div class="ko">&nbsp;</div></div>'; return; }
    var s=ix%10,b=ix%12;
    h+='<div class="c'+(i===2?' me':'')+'"><div class="lab">'+x[1]+'</div>'+
      '<div class="god">'+(i===2?'일간':S.tenGod(R.dStem,s))+'</div>'+
      '<div class="st">'+S.STEM_HAN[s]+'</div><div class="ko">'+S.STEM_KO[s]+'</div>'+
      '<div class="st">'+S.BR_HAN[b]+'</div><div class="ko">'+S.BR_KO[b]+' · '+elK(S.BR_EL[b])+'</div></div>';
  });
  h+='</div>';
  h+='<table class="chart-tbl"><tr><th>구분</th><th>태어난 해</th><th>태어난 달</th><th>나·배우자</th><th>태어난 시간</th></tr>';
  var row=function(label,fn){
    var s='<tr><td class="k">'+label+'</td>';
    cells.forEach(function(x){ s+='<td>'+(x[2]==null?'—':fn(x[2],x[0]))+'</td>'; });
    return s+'</tr>';
  };
  h+=row('기운의 이름',function(ix){ return ix===B.R.dIdx?'일간':S.tenGod(R.dStem,ix%10); });
  h+=row('아래 글자의 기운',function(ix){ return tw_(S.EL_KO[S.BR_EL[ix%12]]+'('+S.EL_HAN[S.BR_EL[ix%12]]+')'); });
  h+=row('기운의 단계(12운성)',function(ix){ return unsung(R.dStem,ix%12); });
  h+=row('품고 있는 기운(지장간)',function(ix){ return d.pillars.filter(function(p){return p.ix===ix;})[0].hidden.map(function(x){return tw_(S.STEM_KO[x.stem]+'('+S.STEM_HAN[x.stem]+')');}).join('<br>'); });
  h+=row('다른 자리와의 관계',function(ix,pos){ var rl=d.branchRels.filter(function(r){return r.a===pos||r.b===pos;});
    var arr=rl.map(function(r){ return [POS_SOFT[r.a===pos?r.b:r.a]||'다른 자리', r.type, r.pair]; });
    return arr.length?arr.map(function(a){ return tw_(a[0])+'<br><span class="tw rel-w">'+a[1]+'</span><span class="tw rel-p">('+a[2]+')</span>'; }).join('<br>'):'—'; });
  h+=row('공망·타고난 표시',function(ix,pos){ var gmp={'년주':'년지','월주':'월지','일주':'일지','시주':'시지'}[pos];
    var isGm=d.gmHits.filter(function(x){return x.pos===pos||x.pos===gmp;}).length;
    var sl=d.sals.filter(function(x){return x.pos===gmp;}).map(function(x){return x.name;});
    var g=(isGm?'공망':'')+(sl.length?(isGm?'·':'')+sl.join('·'):''); return g||'—'; });
  h+='</table>';
  var body=secLabel('12','ORIGINAL CHART · 여덟 글자')+
   '<h1>여덟 글자의 <span class="accent">지도</span></h1>'+
   '<p class="lead">여덟 글자는 여덟 개의 방입니다. 어느 방에 누가 살고 있는지 알면, 왜 이 사람이 그런 선택을 하는지가 보입니다.</p>'+
   '<p>'+R.y+'년 '+n2(R.m)+'월 '+n2(R.d)+'일'+(R.hasTime?'':' · 태어난 시각 모름(여섯 글자)')+'에 태어났습니다. 여덟 글자는 <b>'+S.eightChars(R)+'</b>이고, 나를 대표하는 중심 글자는 '+stemS(R.dStem)+'입니다. 나머지 글자는 이 중심에서 각각 어떤 역할을 맡고 있는지로 읽습니다.</p>'+h+
   '<p>네 자리는 이렇게 읽습니다 — 태어난 해는 집안과 초년'+tw_('(0~15세)')+', 태어난 달은 부모와 사회 초년'+tw_('(16~30세)')+', 일주는 나와 배우자'+tw_('(31~45세)')+', 태어난 시간은 자녀와 말년'+tw_('(46세 이후)')+'입니다. 네 자리 가운데 이 사주의 주인은 중심 글자(일간)이고, 그 아래 글자(일지)는 배우자 자리이자 내가 앉는 자리입니다.</p>'+
   callout('여덟 글자를 읽는 첫 문장','<p>이 사주는 <b>'+S.STEM_KO[R.dStem]+'('+S.STEM_HAN[R.dStem]+')</b>'+S.josaP(S.STEM_KO[R.dStem],'이가')+' '+brS(R.dBranch)+' 위에 앉아 <b>'+S.ILJU[R.dIdx][0]+'</b> 같은 모습을 이루었습니다. '+S.ILJU[R.dIdx][1]+'</p>');
  chapter('chart','12','여덟 글자 · 네 기둥','여덟 글자 표와 기운의 모양');
  push(page('12 / CHART',body,{spread:true}));
}

function elPage(){
  var R=B.R,c=B.c;
  var h='';
  for(var i=0;i<5;i++){
    h+='<div class="elrow"><span class="n">'+S.EL_KO[i]+'('+S.EL_HAN[i]+')</span><span class="bar"><i style="width:'+Math.max(2,R.pct[i])+'%;background:'+S.EL_COLOR[i]+'"></i></span><span class="v">'+R.pct[i].toFixed(1)+'% · '+R.count[i]+'</span></div>';
  }
  var body=secLabel('13','FIVE ELEMENTS · 오행')+
   '<h1>다섯 기운의 <span class="accent">무게</span></h1>'+
   '<p class="lead">사람은 타고난 온도가 있습니다. 어떤 사람은 뜨겁게 타오르고, 어떤 사람은 오래 데운 뒤에 움직입니다. 이 장은 그 온도의 재료를 재는 일입니다.</p>'+
   '<p>여덟 글자(시간을 모르면 여섯 글자)를 다섯 기운으로 환산했습니다. 합계 '+R.total+'개 중에서 가장 넉넉한 기운은 '+elS(c.mostI)+' '+R.pct[c.mostI].toFixed(1)+'%, 가장 적은 기운은 '+elS(c.leastI)+' '+R.pct[c.leastI].toFixed(1)+'%입니다.</p>'+h+
   '<h3>가장 강한 기운 — '+elK(c.mostI)+'</h3><p>'+S.EL_DEEP[c.mostI].over+'</p>'+
   '<h3>가장 약한 기운 — '+elK(c.leastI)+'</h3><p>'+S.EL_DEEP[c.leastI].under+'</p>'+
   '<p>강한 기운은 억제하기보다 <b>잘 쓰는 법</b>을 익히고, 얇은 기운은 생활에서 의식적으로 채웁니다. 넘치는 쪽이 몸에서 어떻게 드러나는지는 8장, 얇은 쪽을 채우는 방법은 19장에 적어 두었습니다.</p>';
  chapter('element','13','다섯 기운 · 무게','분포와 균형');
  push(page('13 / ELEMENTS',body,{spread:true}));
}

function godPage(){
  var R=B.R,c=B.c;
  var order=['비겁','식상','재성','관성','인성'];
  var gname={'비겁':'나·동료','식상':'표현·재능','재성':'돈·현실','관성':'자리·책임','인성':'배움·보호'};
  var role={'비겁':'나·동료·자존심','식상':'재능·표현·결과물','재성':'돈·현실·성과','관성':'자리·규칙·책임','인성':'배움·휴식·보호'};
  var h='<table><tr><th>큰 갈래</th><th>겉 / 숨은</th><th>맡는 것</th><th>이 사주에서</th></tr>';
  order.forEach(function(k){
    var n=c.grp[k], hn=S.hid(R,k);
    h+='<tr><td class="k">'+gname[k]+'</td><td>'+n+'개 / '+(hn||0)+'개</td><td>'+role[k]+'</td><td style="font-size:12px">'+(n>=3?'두터움 — 이 기운이 삶의 중심':(n===0?(hn>0?'겉은 비어 있지만 품고 있는 기운에 '+hn+'개 — 숨은 뿌리':'겉에도 품고 있는 기운에도 없음 — 의식적으로 채워야'):'고른 편'))+'</td></tr>';
  });
  h+='</table>';
  h+='<p class="note" style="font-size:10.5px;line-height:1.6;margin-top:-2mm">겉은 여덟 글자에 그대로 드러난 개수이고, 숨은은 겉에는 없지만 아래 글자 속에 숨어 있는 기운의 개수입니다. 겉이 0이어도 숨은 수가 있으면 그 기운은 사주 안에 뿌리를 두고 있습니다.</p>';
  var hidTxt=[];
  if(c.hid) S.GODS.forEach(function(g){ if(c.hid.gc[g]>0) hidTxt.push(g+' '+c.hid.gc[g]+'개'); });
  var hidOnly=[];
  if(c.hid) S.GODS.forEach(function(g){ if(c.gc[g]===0&&c.hid.gc[g]>0) hidOnly.push(g); });
  var h2='<table><tr><th>별</th><th>개수</th><th>의미</th></tr>';
  S.GODS.forEach(function(g){ if(c.gc[g]>0) h2+='<tr><td class="k">'+g+'</td><td>'+c.gc[g]+'</td><td>'+S.GOD_DEEP[g]+'</td></tr>'; });
  h2+='</table>';
  if(hidTxt.length) h2+='<p style="font-size:11.5px;line-height:1.65;margin-top:1mm;color:#5a5145">품고 있는 기운에 숨어 있는 별 — '+hidTxt.join(' · ')+'.'+(hidOnly.length?' 그중 <b>'+hidOnly.join('·')+'</b>'+S.josaP(hidOnly[hidOnly.length-1],'은는')+' 겉 표에는 없지만 품고 있는 기운에 살아 있는 별입니다.':'')+'</p>';
  var body=secLabel('14','TEN GODS · 기운의 열 가지 이름')+
   '<h1>무엇으로 이루어진 <span class="accent">사람인가</span></h1>'+
   '<p class="lead">같은 재료로 만든 사람이라도, 무엇을 많이 넣었는지에 따라 전혀 다른 사람이 됩니다. 이 장은 이 사람의 재료 비율표입니다.</p>'+
   '<p>여덟 글자의 관계를 열 가지 별로 나눠 이름을 붙였습니다. 이름이 어려우니 여기서는 “이 사람이 어떤 상황에서 힘을 내고, 어디서 먼저 지치는지”로만 읽으시면 됩니다.</p>'+h+
   '<p>이 사주에서 가장 두꺼운 쪽은 <b>'+gname[c.topGrp]+'</b>('+plainGrp(c.topGrp)+' '+c.grp[c.topGrp]+'개)이고, 그 안에서 가장 강한 별은 <b>'+godC(c.topGodInGrp).role+'</b>입니다. 이 사주의 재료는 '+grpC(c.topGrp).keys+'이고, “'+godC(c.topGodInGrp).todo+'”가 습관이 될 때 가장 오래 빛납니다.</p>'+
   callout('이 기운을 쓰는 법','<p>이 사주는 <b>'+godP(c.topGodInGrp)+'</b>이 쓰이는 자리에서 오래 갑니다. 반대로 '+gname[c.topGrp]+' 쪽이 무시당하는 자리에 오래 있으면 능력과 별개로 몸이 먼저 지칩니다. 그 감각이 들면 자리를 바꿀 신호로 보세요.</p>');
  chapter('tenGods','14','기운의 결 · 재료','열 가지 별의 구조');
  push(page('14 / TEN GODS',body,{spread:true}));
  var body2=secLabel('14','TEN GODS · 열 가지 별')+
   '<h2>이 사주에 실제로 있는<br><span class="accent">열 가지 별</span></h2>'+
   '<p>아래 표는 이 사주의 여덟 글자에 실제로 들어 있는 별만 골라, 각각이 생활에서 어떻게 드러나는지 적은 것입니다. 개수는 여덟 글자에 있는 글자를 함께 센 값이라, 같은 별이 두세 개면 그 성향이 반복해서 나타납니다.</p>'+h2+
   '<p>표를 읽을 때는 개수가 많은 별부터 보세요. 세 개 이상이면 그 기운이 삶의 기본값이 되고, 하나도 없으면 반대로 <b>의식적으로 채워야 하는 자리</b>가 됩니다. 다만 겉 표에 없어도 품고 있는 기운에 숨어 있으면 완전히 비는 것은 아니며, 그 별은 이 사주 안에 조용한 뿌리로 작동합니다. 없는 것은 약점이 아니라 방향입니다.</p>'+
   '<p class="note">※ 이 별들은 사람을 평가하는 등급이 아니라, 기운이 움직이는 방식을 부르는 이름입니다.</p>';
  push(page('14 / TEN GODS',body2,{spread:true}));
}

function relationPage(){
  var R=B.R,d=S.deep(R),c=B.c;
  var rows='';
  d.branchRels.forEach(function(r){
    rows+='<tr><td class="k">'+tw_((POS_SOFT[r.a]||r.a)+' '+brS(r.aBr))+'<br>'+tw_((POS_SOFT[r.b]||r.b)+' '+brS(r.bBr))+'</td><td>'+r.type+'</td><td style="font-size:12px">'+r.mean+'</td></tr>';
  });
  d.stemRels.forEach(function(r){
    rows+='<tr><td class="k">'+(POS_SOFT[r.a]||r.a)+' · '+(POS_SOFT[r.b]||r.b)+'</td><td>'+r.type+'</td><td style="font-size:12px">'+r.mean+'</td></tr>';
  });
  var salHTML=d.sals.length?'<p>이 사주에 찍힌 표시는 '+d.sals.map(function(s){return '<b>'+s.name+'</b>('+(POS_POS[s.pos]||s.pos)+')';}).join(' · ')+(d.sals.filter(function(s){return s.strong;}).length?'입니다 — 그중 '+d.sals.filter(function(s){return s.strong;}).map(function(s){return POS_POS[s.pos]||s.pos;}).join('·')+'에 걸린 것이 삶에서 가장 크게 작동합니다.':'입니다 — 이 표시들은 대개 초년과 사회 초기의 성향으로 나타납니다.')+'</p>':'<p>대표적인 표시가 뚜렷하지 않습니다. 대신 치우친 글자가 적어 어느 자리에서든 평균 이상을 합니다.</p>';
  var body=secLabel('12-2','INTERACTION · 어울림과 부딪힘')+
   '<h1>여덟 글자가<br><span class="accent">서로 만나는 자리</span></h1>'+
   '<p class="lead">여덟 글자는 혼자 있지 않습니다. 서로 손을 잡기도 하고 어깨를 부딪히기도 합니다. 그래서 같은 글자라도 옆에 무엇이 있느냐가 결과를 바꿉니다.</p>'+
   (rows?'<table><tr><th>만나는 자리</th><th>관계</th><th>이 사주에서</th></tr>'+rows+'</table>'
        :'<p>네 자리 사이에 뚜렷한 어울림·부딪힘·얽힘·끊김이 없습니다. 글자들이 서로 간섭하지 않고 <b>각자 제 몫</b>을 하는 구조라, 운의 변화는 한 해·10년의 기운이 어느 자리에 들어오는지로 읽습니다.</p>')+
   '<h3>공망 — 기대보다 비기 쉬운 자리</h3><p>'+S.gongmangText(R)+'</p>'+
   '<h3>타고난 표시(신살)</h3>'+salHTML+
   '<h3>이 관계를 쓰는 법</h3><p>글자끼리 <b>어울리면 사람을 거치는 일</b>에 힘이 실리고, <b>부딪히면 판을 바꾸는 일</b>에 힘이 실립니다. 그래서 이 사주는 '+(d.branchRels.some(function(r){return r.type==='충';})?'큰 결정을 혼자 밀지 말고, 부딪힘이 걸린 자리의 일은 3개월 단위로 나눠 확인해야 합니다.':(d.branchRels.some(function(r){return r.type==='육합'||r.type==='삼합';})?'중개·소개·동업처럼 사람을 거치는 구조에서 빨라집니다.':'결정의 속도를 스스로 정하는 편이 좋습니다.'))+'</p>'+
   callout('한 줄','<p>어울림과 부딪힘은 좋고 나쁨이 아니라 <b>어느 일에 힘이 실리는지</b>를 알려주는 표시입니다.</p>');
  chapter('interaction','12-2','어울림과 부딪힘 · 여덟 글자의 관계','자리 사이의 어울림·부딪힘·공망');
  push(page('12 / INTERACTION',body,{spread:true}));
}

/* 신살·귀인은 ‘네 자리 전부’를 보여준다.
   같은 표시라도 어느 기둥에 앉았는지에 따라 삶에서 드러나는 장면이 다르기 때문이다. */
var POS_EFFECT={
  '년주':'집안과 초년(0~15세)의 분위기로 나타납니다. 자라온 환경, 집안 어른의 성향, 어릴 때의 동네 기운에 이 표시가 배어 있습니다.',
  '월주':'부모와 사회 초년(16~30세)에 나타납니다. 사회에 처음 나갈 때 사람들이 이 사람에게 먼저 반응하는 방식입니다.',
  '일지':'나와 배우자 자리입니다. 가장 가까운 관계와 혼자 있을 때의 습관으로 드러납니다.',
  '시지':'자녀와 말년(46세 이후)에 나타납니다. 늦게 피는 재능과 내가 남기는 것으로 드러납니다.'
};
var SAL_ADD={
  '천을귀인':{'년주':'집안 어른이나 오래된 인연이 결정적인 순간에 손을 내밉니다.','월주':'직장·일에서 나를 끌어주는 사람이 생깁니다.','일지':'배우자나 가장 가까운 사람이 나의 방패가 됩니다.','시지':'후배·자녀·제자가 나를 살립니다.'},
  '문창귀인':{'년주':'어릴 때부터 책과 기록에 재능이 있었습니다.','월주':'직장에서 문서·기획·설명으로 인정받습니다.','일지':'혼자 쓰고 정리하는 시간이 재산이 됩니다.','시지':'늦게 시작한 공부가 이름이 됩니다.'},
  '도화':{'년주':'어릴 때부터 눈에 띄는 아이였습니다.','월주':'직장·모임에서 먼저 기억되는 사람입니다.','일지':'가까운 관계에서 매력이 크게 작동합니다. 다만 호감과 인연을 구분해야 합니다.','시지':'나이가 들어서도 사람을 끄는 힘이 남습니다.'},
  '역마':{'년주':'어릴 때 이사·전학이 잦았거나 집안이 움직였습니다.','월주':'사회 초년에 자리를 자주 옮깁니다.','일지':'생활 자체가 자주 바뀝니다. 한곳에 묶는 계획이 오히려 어색합니다.','시지':'말년에 여행·이주가 늘고, 자녀가 먼 곳에 삽니다.'},
  '화개':{'년주':'집안에 종교·예술·학문의 분위기가 있었습니다.','월주':'직업에서 몰입과 전문성이 무기가 됩니다.','일지':'혼자 있는 시간이 없으면 병이 납니다.','시지':'말년에 예술·수행·연구로 돌아갑니다.'},
  '홍염':{'년주':'어릴 때부터 분위기가 남달랐습니다.','월주':'사람을 끄는 힘이 일에서도 작동합니다.','일지':'가까운 관계의 온도가 높고, 감정 소모도 큽니다.','시지':'늦은 인연이 오히려 깊습니다.'},
  '금여':{'년주':'집안이 재산을 남겨주는 자리입니다.','월주':'직장에서 돈이 되는 자리를 먼저 받습니다.','일지':'배우자나 내 손으로 재산이 남습니다.','시지':'말년에 집·땅이 남습니다.'},
  '양인':{'년주':'집안 분위기가 강단이 있습니다.','월주':'직장에서 밀어붙이는 힘이 평가받습니다. 다만 계약에서 강하게 나가면 다툼이 남습니다.','일지':'가까운 관계에서 고집이 드러납니다.','시지':'말년에도 물러서지 않는 힘이 있습니다.'},
  '백호':{'일지':'몸과 생활에 큰 변화가 한 번 옵니다. 그때 정리해 둔 것이 남습니다.'},
  '괴강':{'일지':'결단이 빠르고 책임을 지는 자리입니다. 혼자 결정하는 습관을 조심하세요.'}
};
function salsPage(){
  var R=B.R,c=B.c,d=S.deep(R);
  var marks=[];
  /* ① 계산된 표시를 자리별로 모두 모은다 */
  if(d.sals&&d.sals.length){
    d.sals.forEach(function(x){ marks.push({name:x.name,han:x.han||'',pos:x.pos,br:x.br,txt:x.txt,key:x.key}); });
  } else {
    salsOf(R).forEach(function(x){ marks.push({name:x.n,han:'',pos:x.b,br:null,txt:x.t,key:x.n}); });
  }
  var cols=[['년주',R.yIdx],['월주',R.mIdx],['일주',R.dIdx],['시주',R.hIdxP]];
  var POSK={'년주':'년지','월주':'월지','일주':'일지','시주':'시지'};
  function marksAt(posKey){
    var k=POSK[posKey];
    return marks.filter(function(m){ return m.pos===posKey||m.pos===k; });
  }
  var h='<table><tr><th>자리</th><th>글자</th><th>기운의 단계</th><th>타고난 표시</th></tr>';
  cols.forEach(function(x){
    var ix=x[1];
    if(ix==null){ h+='<tr><td class="k">'+POS_ROW[x[0]]+'</td><td colspan="3">시간을 몰라 이 자리는 비워 두었습니다.</td></tr>'; return; }
    var ms=marksAt(x[0]);
    h+='<tr><td class="k">'+POS_ROW[x[0]]+'<br><span style="font-size:11px">'+({년주:'집안·초년',월주:'부모·사회',일주:'나와 배우자의 자리',시주:'자녀·말년'})[x[0]]+'</span></td>'+
      '<td>'+gzP(ix%10,ix%12)+'</td>'+
      '<td>'+unsung(R.dStem,ix%12)+'</td>'+
      '<td style="font-size:11.5px">'+(ms.length?ms.map(function(m){return m.name+(m.han?'('+m.han+')':'');}).join(' · '):'없음')+'</td></tr>';
  });
  h+='</table>';

  var detail='';
  if(marks.length){
    detail='<h3>타고난 표시(신살), 자리마다 하는 일</h3>';
    /* v93 · 같은 표시가 두 자리에 걸리면 설명을 한 번만 적어 지면이 넘치지 않게 묶는다 */
    var mBy={},mOrder=[];
    marks.forEach(function(m){ if(!mBy[m.name]){ mBy[m.name]={name:m.name,han:m.han,items:[]}; mOrder.push(m.name); } mBy[m.name].items.push(m); });
    function salEff(mx){ var pk=(mx.pos==='년지'?'년주':(mx.pos==='월지'?'월주':mx.pos)); return (SAL_ADD[mx.name]&&SAL_ADD[mx.name][pk])?SAL_ADD[mx.name][pk]:(POS_EFFECT[pk]||POS_EFFECT[mx.pos]||''); }
    var salCompact=(mOrder.length>4);
    var salP=salCompact?'<p style="font-size:calc(var(--fs) * .82);line-height:1.7">':'<p>';
    mOrder.forEach(function(nm){
      var g=mBy[nm], m0=g.items[0];
      if(g.items.length===1){
        detail+=salP+'<b>'+m0.name+(m0.han?'('+m0.han+')':'')+' · '+(POS_POS[m0.pos]||m0.pos)+'</b> — '+m0.txt+' <b>이 자리에서는</b> '+salEff(m0)+'</p>';
      } else {
        detail+=salP+'<b>'+m0.name+(m0.han?'('+m0.han+')':'')+' · '+g.items.map(function(x){return POS_POS[x.pos]||x.pos;}).join(' · ')+'</b> — '+m0.txt+' '+g.items.map(function(x){ return '<b>'+(POS_POS[x.pos]||x.pos)+' 자리에서는</b> '+salEff(x); }).join(' ')+'</p>';
      }
    });
  } else {
    detail='<p>대표적인 표시가 뚜렷하게 걸리지 않았습니다. 이것은 흠이 아니라, 이 사람의 결이 <b>사주 본연의 구조</b>로 더 또렷하게 드러난다는 뜻입니다. 대신 14장과 2장에서 성격과 재능을 더 자세히 읽어 보세요.</p>';
  }

  var body=secLabel('15','FOUR PILLARS · 기운이 머무는 자리와 표시')+
   '<h1>네 자리에 찍힌<br><span class="accent">작은 표식들</span></h1>'+
   '<p class="lead">사람마다 손버릇이 있듯, 사주에는 네 자리마다 작은 표시(신살)가 찍힙니다. 귀인은 막힐 때 도와주는 사람, 도화는 사람을 끄는 힘, 역마는 움직이는 힘, 화개는 혼자 깊이 파고드는 힘입니다.</p>'+
   '<p>이 표시들은 “좋다·나쁘다”가 아니라 <b>어디서 힘이 나고 어디서 부딪히는지</b>를 알려주는 표지판입니다. 같은 표시라도 <b>어느 자리에 앉았는지</b>에 따라 삶에 나타나는 장면이 달라집니다.</p>'+h+detail+
   '<p>'+S.gongmangText(R,'sals')+'</p>'+
   callout('표식을 읽는 태도','<p>도화는 매력, 역마는 이동, 화개는 몰입, 천을귀인은 사람의 도움입니다. 쓰는 방식에 따라 재능이 되고 부담이 됩니다. 없는 표식은 아쉬운 것이 아니라 다른 방식으로 채워지는 자리입니다.</p>');
  chapter('stages','15','기운이 머무는 자리와 타고난 표시','네 자리 · 귀인과 표식');
  push(page('15 / STAGES',body,{spread:true}));
  /* v102 · 열두 단계 전체 표는 뒤쪽 ‘18 12운성(십이운성) — 인생 12단계’로 옮기고, 여기서는 중복 표를 걷어냈다 */
}

function strengthPage(){
  var R=B.R,c=B.c;
  var body=secLabel('16','필요한 기운')+
   '<h1>이 사주에 필요한<br><span class="accent">한 가지 기운</span></h1>'+
   '<p class="lead">사람마다 부족한 것이 하나씩 있습니다. 이 사주는 그것을 채울 때 마음이 편해지고, 채우지 못하면 같은 자리에서 자꾸 지칩니다.</p>'+
   '<p>'+S.strengthText(R)+'</p>'+
   '<p>'+S.yongText(R)+'</p>'+
   '<p>이 기운을 어떻게 생활에 넣는지는 <b>19장 처방</b>에서 색·음식·시간 순서로 한 번만 정리했습니다. 여기서는 왜 이 기운인지만 기억하시면 됩니다.</p>'+
   '<p>가장 넉넉한 기운이 곧 필요한 기운이라면, 억지로 덜어내기보다 <b>잘 쓰는 법</b>을 익히는 쪽이 맞습니다. 반대라면 넘치는 기운을 더 밀어붙이지 않도록 주의하세요. 넘치는 기운이 생활에서 어떻게 드러나는지는 <b>13장</b>에 적어 두었습니다.</p>'+
   callout('채우는 법','<p>개운은 큰 의식이 아닙니다. 이 기운이 도는 달에 중요한 결정을 하나 잡고, 그 결을 가진 사람 곁에 오래 앉아 두면 일 년 뒤 사주의 균형이 눈에 띄게 달라집니다.</p>');
  chapter('yong','16','필요한 기운','채우면 좋은 기운과 보완');
  push(page('16 / YONGSIN',body,{spread:true}));
}

/* ---------------- 07 · 네 기둥 ---------------- */
function pillarPages(){
  var R=B.R,c=B.c,d=S.deep(R);
  var defs=[
    {name:'년주',ix:R.yIdx,range:'0~15세 · 뿌리',desc:'조상과 집안의 분위기, 그리고 초년의 환경입니다. 이 자리는 “내가 태어난 조건”입니다.',key:'year'},
    {name:'월주',ix:R.mIdx,range:'16~30세 · 사회 초년',desc:'부모와 형제, 그리고 사회에 처음 나갈 때의 자리입니다. 직업의 재료가 여기서 나옵니다.',key:'month'},
    {name:'일주',ix:R.dIdx,range:'31~45세 · 나와 배우자',desc:'중심 글자는 나, 그 아래 글자는 내가 앉는 자리이자 배우자 자리입니다. 가장 중요한 자리입니다.',key:'day'},
    {name:'시주',ix:R.hIdxP,range:'46세 이후 · 결실',desc:'자녀와 말년, 그리고 내가 남기는 것을 상징합니다.',key:'hour'}
  ];
  defs.forEach(function(df,i){
    var ix=df.ix, pn=POS_HEAD[df.key];
    var body=secLabel('17','FOUR PILLARS · '+pn);
    if(ix==null){
      body+='<h1>'+pn+' — <span class="accent">시간 미상</span></h1>'+
        '<p class="lead">태어난 시각을 모르면 태어난 시간의 자리는 세우지 않습니다. 여섯 글자로도 충분히 읽을 수 있지만, 시각을 알면 자녀·말년·숨은 재능까지 더 정확해집니다.</p>'+
        '<p>태어난 시각은 출생신고서나 어머니의 기억, 병원 기록에서 확인할 수 있습니다. 알게 되면 이 책의 뒤쪽 장들이 더 정밀해집니다.</p>'+
        callout('시간을 모른 채 읽는 법','<p>태어난 시간의 자리가 없으면 나의 자리와 부모 자리의 관계로 말년의 모습을 대신 봅니다. 이 사주는 '+brS(R.dBranch)+'('+brC(R.dBranch).img+')가 그 자리를 대신하므로, 말년의 몫은 '+brC(R.dBranch).gift+' 쪽으로 읽습니다.</p>');
      chapter(df.key,'17-'+(i+1),pn+' · '+df.range,'시간 미상');
      push(page('17 / PILLARS',body,{spread:true}));
      return;
    }
    var s=ix%10,b=ix%12,g=S.tenGod(R.dStem,s),un=unsung(R.dStem,b);
    var hid=d.pillars.filter(function(p){return p.key===df.key;})[0].hidden
      .map(function(x){return '<b>'+S.STEM_KO[x.stem]+'('+S.STEM_HAN[x.stem]+')</b> '+x.god;}).join(' · ');
    var rlist=d.branchRels.filter(function(r){return r.a===df.name||r.b===df.name;});
    var relStr=rlist.map(function(r){ return (POS_SOFT[r.a===df.name?r.b:r.a]||'다른 자리')+' '+r.type+'('+r.pair+')'; });
    var relTxt=relStr.length?relStr.join(', ')+'입니다. '+REL_MEAN_BOOK(relStr,pn):'두드러지게 어울리거나 부딪히는 자리가 없습니다. '+pn+'는 다른 자리에 간섭하지 않고 제 몫을 합니다.';
    var gmTxt=d.gmHits.filter(function(x){return x.pos===df.name;}).length;
    var top=(i===0?'<p class="lead">인생을 네 칸으로 나누면 초년·청년·나·말년입니다. 지금의 습관은 그 네 칸에서 배운 것이 이어지고 있는 것입니다.</p>':'')+
      '<h1>'+pn+' — <span class="accent">'+gzP(s,b)+'</span></h1>'+
      '<p class="lead">'+df.desc+'</p>'+
      '<div class="chart4"><div class="c"><div class="lab">위 글자</div><div class="god">'+g+'</div><div class="st">'+S.STEM_HAN[s]+'</div><div class="ko">'+S.STEM_KO[s]+' · '+elK(S.STEM_EL[s])+'</div></div>'+
      '<div class="c"><div class="lab">아래 글자</div><div class="god">'+un+'</div><div class="st">'+S.BR_HAN[b]+'</div><div class="ko">'+S.BR_KO[b]+' · '+elK(S.BR_EL[b])+'</div></div>'+
      '<div class="c"><div class="lab">큰 갈래</div><div class="god">'+plainGrp(S.GOD_GROUP[g])+'</div><div class="st" style="font-size:15px">'+g+'</div><div class="ko">'+godP(g)+'</div></div>'+
      '<div class="c"><div class="lab">단계</div><div class="god">'+df.range.split(' · ')[0]+'</div><div class="st" style="font-size:16px">'+df.range.split(' · ')[1]+'</div><div class="ko">'+un+'</div></div></div>';
    /* 기둥마다 다른 각도로 쓴다 — 네 장이 같은 뼈대를 반복하면 표만 바뀐 책처럼 읽힌다 */
    if(df.key==='year'){
      body+=top+
        '<h3>집안에서 배운 방식</h3><p>태어난 해의 위 글자 '+stemS(s)+S.josaP(S.STEM_KO[s],'은는')+' 내 중심 글자 '+stemS(R.dStem)+'에게 <b>'+g+'</b>입니다. 이 자리는 “이렇게 하면 된다”를 가장 먼저 배운 곳입니다. 어릴 때 집안에서 '+grpC(S.GOD_GROUP[g]).keys+S.josaP(grpC(S.GOD_GROUP[g]).keys.slice(-1),'을를')+' 다루는 방식을 가까이서 배웠고, 그 방식이 지금도 낯선 자리에서 먼저 나옵니다.</p>'+
        '<h3>물려받은 재료</h3><p>아래 글자 '+brS(b)+' 속에 품고 있는 기운은 '+hid+'입니다. 집안의 분위기에는 이 세 가지가 섞여 있어서, 어릴 때는 무엇이 내 것인지 구분하기 어려웠습니다. 자라면서 한두 가지가 남고 나머지는 옅어집니다.</p>'+
        '<h3>초년의 조건</h3><p>어린 시절은 <b>'+brC(b).img+'</b> 같은 분위기 속에서 지나갔습니다. '+brC(b).persona+' 이 인상은 지금도 낯선 자리에서 사람을 대할 때 먼저 나옵니다.</p>'+
        '<h3>다른 자리와의 관계</h3><p>'+relTxt+'</p>'+
        (gmTxt?'<p>'+pn+S.josaP(pn,'이가')+' <b>공망</b>이라, 집안에서 물려받은 것보다 내가 새로 만든 것이 더 오래 남습니다. 그래서 초년의 조건을 탓하는 대신 지금 무엇을 남길지가 중요해집니다.</p>':'')+
        '<h3>'+pn+'의 기운 단계 (12운성)</h3><p>이 시기의 기운은 <b class="stg">'+un+'</b> 단계 — '+UNS_CITE[un]+' 자리였습니다.</p>'+
        callout('뿌리를 쓰는 법','<p>태어난 해는 바꿀 수 없는 조건입니다. 다만 다음 세대에 무엇을 물려줄지는 정할 수 있습니다. 이 자리의 '+godP(g)+'을 가족 안에서 어떻게 쓰는지가 그 뿌리입니다.</p>');
    } else if(df.key==='month'){
      body+=top+
        '<h3>직업의 재료</h3><p>태어난 달의 위 글자 '+stemS(s)+S.josaP(S.STEM_KO[s],'은는')+' 내 중심 글자 '+stemS(R.dStem)+'에게 <b>'+g+'</b>입니다. 사회에 처음 나갈 때 이 기운이 재료가 되어, 어떤 일에서 “잘한다”는 말을 먼저 듣는지를 정합니다. '+godC(g).work+' 쪽이 이 시기의 일과 맞습니다.</p>'+
        '<h3>품고 있는 재료</h3><p>아래 글자 '+brS(b)+' 속에 품고 있는 기운은 '+hid+'입니다. 직업의 재료는 여기서 한 겹 더 보태집니다. 겉으로 드러난 '+g+' 하나만으로는 설명되지 않는 부분이 이 세 가지에서 나옵니다.</p>'+
        '<h3>사회 초년의 방식</h3><p>'+brC(b).relation+' 16~30세에는 이 방식으로 사람을 만났고, 그때 배운 순서가 지금도 처음 보는 사람에게 먼저 나옵니다.</p>'+
        '<h3>다른 자리와의 관계</h3><p>'+relTxt+'</p>'+
        (gmTxt?'<p>'+pn+S.josaP(pn,'이가')+' <b>공망</b>이라, 사회 초년의 성과가 늦게 정산되는 편입니다. 그 시절의 일이 지금 와서 다시 평가받는 일이 생기면, 그것은 늦은 정산이지 손실이 아닙니다.</p>':'')+
        '<h3>'+pn+'의 기운 단계 (12운성)</h3><p>이 시기의 기운은 <b class="stg">'+un+'</b> 단계 — '+UNS_CITE[un]+' 자리였습니다. 직장에서의 첫 평가가 이 단계의 성격으로 굳었습니다.</p>'+
        callout('사회 초년을 쓰는 법','<p>태어난 달은 “어떤 재료로 사회에 나왔는가”입니다. 지금 하는 일이 이 재료와 어긋난다면 능력 문제가 아니라 재료 문제일 수 있습니다. 재료를 바꾸려면 3년, 쓰는 법을 바꾸려면 3개월이면 됩니다.</p>');
    } else if(df.key==='day'){
      body+=top+
        '<h3>나 자신</h3><p>위 글자 '+stemS(s)+S.josaP(S.STEM_KO[s],'은는')+' 곧 나입니다. 이 자리에서 <b>'+godC(g).role+'</b>이 겉으로 나오고, '+godC(g).shadow+'이 뒤에서 힘을 씁니다. 이 둘이 한 뿌리에서 나온 것임을 알면, 판단이 흔들릴 때 그 이유가 보입니다.</p>'+
        '<h3>내가 앉은 자리</h3><p>'+S.BR_INNER[b]+' 이 아래 글자가 놓인 자리는 나와 배우자의 시기입니다. 이 시기에 '+godP(g)+'이 삶의 방식으로 굳어집니다.</p>'+
        '<h3>배우자 자리</h3><p>이 자리가 배우자 자리입니다. '+S.SPOUSE[b]+' 유형이 이 자리에 앉기 때문에, 그런 사람 앞에서 표정이 편해지고 말이 짧아집니다.</p>'+
        '<h3>다른 자리와의 관계</h3><p>'+relTxt+'</p>'+
        (gmTxt?'<p>'+pn+S.josaP(pn,'이가')+' <b>공망</b>이라, 내 자리의 일이 늦게 채워지는 편입니다. 그래서 결혼·자립 같은 결정이 남보다 늦게 보일 수 있는데, 늦게 정한 만큼 오래 갑니다.</p>':'')+
        '<h3>'+pn+'의 기운 단계 (12운성)</h3><p>이 시기의 기운은 <b class="stg">'+un+'</b> 단계 — '+UNS_CITE[un]+' 자리입니다. 이 단계가 이 사주의 기본 속도입니다.</p>'+
        callout('나를 쓰는 법','<p>일주는 이 책의 중심입니다. 다른 세 자리는 여기에 재료를 대는 역할을 합니다. 그래서 결정이 어려울 때는 “이 선택이 '+godP(g)+'과 맞는가” 하나만 확인하면 됩니다.</p>');
    } else {
      body+=top+
        '<h3>말년의 관심사</h3><p>위 글자 '+stemS(s)+S.josaP(S.STEM_KO[s],'은는')+' 내 중심 글자 '+stemS(R.dStem)+'에게 <b>'+g+'</b>입니다. 나이가 들면 이 기운이 관심사의 중심으로 올라옵니다. “'+godC(g).todo+'”가 늦게라도 습관이 되면, 그 뒤의 10년이 편해집니다.</p>'+
        '<h3>남기는 것</h3><p>아래 글자 '+brS(b)+' 속에 품고 있는 기운은 '+hid+'입니다. 말년에 남는 것은 재산만이 아니라 이 세 가지로 만든 습관과 사람입니다. 그래서 지금 무엇을 반복하고 있는지가 그대로 결과가 됩니다.</p>'+
        '<h3>자녀와의 거리</h3><p>'+brC(b).family+' 자녀가 생기면 이 방식이 그대로 나타나므로, 지금 한 번 말로 바꿔두면 다음 세대에서 되풀이되지 않습니다.</p>'+
        '<h3>다른 자리와의 관계</h3><p>'+relTxt+'</p>'+
        (gmTxt?'<p>'+pn+S.josaP(pn,'이가')+' <b>공망</b>이라, 자녀·말년의 일이 늦게 채워지는 편입니다. 늦게 온 것이 오래 남으니 서두를 이유는 없습니다.</p>':'')+
        '<h3>'+pn+'의 기운 단계 (12운성)</h3><p>이 시기의 기운은 <b class="stg">'+un+'</b> 단계 — '+UNS_CITE[un]+' 자리입니다. 이 단계에서 무엇을 거둘지가 지금의 선택에 달려 있습니다.</p>'+
        callout('말년을 쓰는 법','<p>태어난 시간은 아직 오지 않은 시간입니다. 다만 지금 하는 일이 그 시기의 재료가 됩니다. '+godP(g)+'이 쓰이는 취미를 하나 만들어두면, 46세 이후에 그것이 일이 됩니다.</p>');
    }
    chapter(df.key,'17-'+(i+1),pn+' · '+df.range,gzP(s,b)+' · '+g);
    push(page('17 / PILLARS',body,{spread:true}));
  });
}

/* ---------------- 07-5 · 기둥이 겹치는 사주 ---------------- */
/* 연·월·일·시에 같은 글자가 두 번 이상 오면, 같은 주제가 인생의 두 시기에 되풀이된다.
   표만 같고 설명이 비어 보이지 않도록, 겹침의 뜻을 따로 한 장 써 준다. */
var REPEAT_NOTE={
  '년주+월주':'집안의 분위기와 사회에 나갈 때의 방식이 같습니다. 그래서 이 사람은 회사에서도 집에서 배운 태도를 그대로 씁니다. 좋게 쓰면 “일관된 사람”, 나쁘게 쓰면 “집에서 하던 방식을 직장에서도 하는 사람”이 됩니다.',
  '월주+일주':'일과 가까운 관계의 경계가 흐려지기 쉽습니다. 일로 만난 사람이 가족처럼 가까워지거나, 가족 같은 사람과 일을 하게 됩니다. 경계를 긋는 연습이 이 사주의 숙제입니다.',
  '일주+시주':'나와 자녀(또는 후배)가 닮습니다. 내가 싫어했던 습관을 아이에게서 발견하게 되고, 반대로 내 장점이 아이에게 그대로 나타납니다. 말년에도 지금의 방식이 그대로 이어집니다.',
  '년주+일주':'어릴 때의 환경이 성격의 바탕에 깔려 있습니다. 집안에서 배운 것이 지금의 선택 기준이 되어, 중요한 순간마다 “어릴 때 그랬던 것처럼” 움직입니다.',
  '월주+시주':'부모에게서 받은 것과 자녀에게 주는 것이 같습니다. 이 사람의 가족은 세대를 건너 같은 주제를 반복합니다. 그 고리를 끊고 싶다면, 지금 한 번 다르게 말해보는 것으로 시작하세요.',
  '년주+시주':'초년과 말년이 같은 결로 돌아옵니다. 젊을 때 미뤄둔 것이 늦게 다시 올라오고, 말년에 그때의 취미나 재능이 다시 살아납니다.',
  '세 자리 이상':'같은 글자가 세 자리 이상 겹치는 사주는 드물고 강합니다. 한 가지 주제가 인생 전체를 관통합니다. 장점은 한 우물을 깊게 판다는 것이고, 약점은 다른 방식으로 사는 법을 늦게 배운다는 것입니다.'
};
function pillarRepeatPage(){
  var R=B.R,c=B.c;
  var cols=[['년주',R.yIdx],['월주',R.mIdx],['일주',R.dIdx],['시주',R.hIdxP]];
  var groups={};
  cols.forEach(function(x){ if(x[1]==null) return; var k=x[1]; (groups[k]=groups[k]||[]).push(x[0]); });
  var reps=[]; for(var k in groups){ if(groups[k].length>1) reps.push({ix:parseInt(k,10),pos:groups[k]}); }
  if(!reps.length) return;
  var h='<p class="lead">같은 글자가 두 번 오면 그 기운이 두 배로 세진다기보다, <b>같은 주제가 인생의 두 시기에 되풀이된다</b>는 뜻입니다. 이 사주는 같은 장면을 다른 무대에서 다시 만납니다.</p>';
  reps.sort(function(a,b){ return b.pos.length-a.pos.length; });
  var anyLong=false;
  reps.forEach(function(r){
    var note=REPEAT_NOTE[r.pos.join('+')]||(r.pos.length>=3?REPEAT_NOTE['세 자리 이상']:'같은 글자가 겹쳐 그 주제가 삶에서 여러 번 되풀이됩니다.');
    if(r.pos.length>=3) anyLong=true;
    h+='<h3>'+r.pos.join(' · ')+' — 모두 '+gzP(r.ix%10,r.ix%12)+'</h3>'+
       '<p>'+note+'</p>'+
       '<p>이 글자의 결은 '+S.GOD_KEY[S.tenGod(R.dStem,r.ix%10)]+'입니다. 그래서 겹친 자리마다 같은 방식이 다시 나옵니다. <b>잘 쓰는 법</b>은 그 방식을 한 번 더 밀어붙이는 것이 아니라, 한 번은 일부러 다르게 해보는 것입니다.</p>';
  });
  var rp=reps[0], rpEl=S.STEM_EL[rp.ix%10], rpBrEl=S.BR_EL[rp.ix%12];
  h+='<h3>이 글자가 두 번 오는 이유</h3><p>겹친 글자 '+gzP(rp.ix%10,rp.ix%12)+'의 천간은 '+elK(rpEl)+', 지지는 '+elK(rpBrEl)+'입니다. 겹친 자리에서는 천간 쪽 결('+EL_CITE[rpEl].over+')과 지지 쪽 결('+EL_CITE[rpBrEl].lack+')이 번갈아 나옵니다. 한 번은 타고난 성향으로, 다른 한 번은 환경이 시키는 역할로 나타납니다.</p>'+
     '<p>그래서 이 사주는 <b>같은 실수를 반복할 수 있는 대신, 같은 재능도 두 번 살릴 수 있습니다.</b> 대개 한 번은 젊을 때 서툴게 쓰고, 두 번째에는 훨씬 정확하게 씁니다.</p>';
  h+='<h3>겹칠 때 조심할 것</h3>'+UL([
    '같은 갈등이 다시 올라오면 <b>이번에는 다르게 말해보기</b> — 이 한 가지만 기억하세요.',
    '같은 글자가 반복되면 <b>선택의 폭이 좁아 보입니다</b>. 일부러 반대 방향의 사람을 한 명 곁에 두세요.',
    '겹친 자리의 시기(초년·청년·말년)에 <b>같은 주제의 결정</b>이 다시 옵니다. 두 번째에는 첫 번째보다 빨리 결정할 수 있습니다.'
  ]);
  h+='<p>같은 글자가 많으면 표는 단순해 보이지만 삶은 오히려 한 곳에 머물기 쉽습니다. 반복되는 장면을 알아차리는 것만으로도 절반은 달라집니다.</p>';
  h+=callout('겹침을 읽는 태도','<p>겹친 기둥은 흠이 아닙니다. 같은 주제를 두 번 겪을 수 있는 사람은, 그 주제를 남보다 깊게 이해합니다. 문제는 이해한 것을 말로 옮기지 않을 때 생깁니다.</p>');
  chapter('pillarRepeat','17-5','네 기둥이 겹칠 때','같은 글자가 만드는 반복');
  push(page('17 / PILLARS',secLabel('17','FOUR PILLARS · 겹치는 자리')+'<h1>같은 글자가<br><span class="accent">두 번 올 때</span></h1>'+h,{spread:true}));
}

/* ---------------- 4장 성격 ---------------- */
function personalityPages(){
  var R=B.R,c=B.c;
  var dm=S.DM_DEEP[R.dStem];
  var pages=[
   {t:'겉으로 보이는 나',body:'<p class="lead">사람은 자기 얼굴을 직접 보지 못합니다. 대신 남의 반응으로 얼굴을 짐작합니다. 이 장은 그 반응의 이유를 여덟 글자에서 찾습니다.</p>'+
     S.layerBlock(R)+
     '<p>'+dm.out+'</p>'+
     '<p>사람들은 이 사주를 처음 보고 <b>'+S.EL_PERSON[R.dayEl]+'</b> 같은 인상을 받습니다. '+S.ENV_BY_EL[R.dayEl]+'에서 가장 자연스러워지고, 반대 환경에서는 표정부터 굳습니다.</p>'+
     '<h3>첫인상의 재료</h3><p>중심 글자 '+stemS(R.dStem)+'은 '+S.DAY_MASTER[R.dStem][0]+S.josaP(S.DAY_MASTER[R.dStem][0],'을를')+' 닮았습니다. 여기에 나의 자리 '+brS(R.dBranch)+'가 더해져 겉과 속의 온도가 다릅니다. '+brC(R.dBranch).persona+'</p>'+
     '<p>'+(c.grp['관성']>=3?'관성의 기운이 '+c.grp['관성']+'개라 처음에는 선을 넘지 않고 규칙을 지키는 사람처럼 보입니다. 그 인상이 신뢰를 만들지만, 동시에 “속을 모르겠다”는 말을 듣기도 합니다.':(c.grp['식상']>=3?'표현과 재능의 기운이 두터워 좋은 것도 싫은 것도 금방 드러납니다. 그 솔직함이 사람을 편하게 하지만, 가끔 준비되지 않은 자리에서 너무 많이 말합니다.':(c.grp['인성']>=3?'배움의 기운이 두터워 말수가 적고 대답이 한 박자 늦습니다. 대신 한 번 한 말은 무게가 있어, 사람들이 결정을 맡기고 싶어 합니다.':'이 사주는 표정과 말이 같은 방향으로 움직입니다. 그래서 사람들이 긴장을 풀고, 이 사람 앞에서 자기 이야기를 꺼냅니다.')))+'</p>'},
   {t:'가까운 사람이 아는 나',body:'<p class="lead">'+dm.in+'</p>'+
     '<p>'+brC(R.dBranch).close+' 그래서 오래 아는 사람일수록 이 사람을 처음 본 인상과 다르게 기억합니다.</p>'+
     '<h3>혼자 있을 때</h3><p>이 사주는 혼자 있는 시간에 마음을 정리합니다. '+EL_CITE[c.leastI].lack+'. 그래서 혼자 있는 시간이 부족하면 표정이 먼저 굳습니다.</p>'+
     '<h3>가까운 사람에게 특히</h3><p>'+(c.grp['비겁']>=3?'가까운 사람에게는 자존심을 숨기지 않습니다. 편하다는 뜻이지만, 상대는 그 직설이 오래 남을 수 있습니다.':(c.grp['비겁']===0&&S.hid(R,'비겁')>0?'겉으로는 나·동료의 기운이 거의 드러나지 않아 다정하고 부드러워 보입니다. 하지만 품고 있는 기운에 자립의 뿌리('+S.hidWhere(R,'비겁')+')가 숨어 있어서, 한 번 마음을 열면 안에서 조용히 버티는 힘이 나옵니다.':'가까운 사람에게 다정하지만 문을 여는 데 시간이 걸립니다. 한 번 마음을 열면 오래갑니다.'))+'</p>'},
   {t:'기운이 빠져나가는 순간',body:'<p class="lead">'+dm.drain+'</p>'+
     '<h3>지치는 조건</h3><p>이 사주에서 가장 두꺼운 쪽은 <b>'+grpC(c.topGrp).name+'</b>입니다. '+grpC(c.topGrp).keys+'이 무시당하거나 제대로 쓰이지 못할 때, 몸과 마음이 동시에 지칩니다.</p>'+
     '<ul><li>'+grpC(c.topGrp).keys+'이 필요 없는 자리</li><li>설명하지 못한 채 결과만 요구받는 상황</li><li>'+elK(c.leastI)+' 기운이 부족한 환경 — 그 기운이 도는 달에 몸과 마음이 먼저 가라앉습니다</li></ul>'+
     '<p>이 감각이 2주 이상 이어지면 그것은 성격이 아니라 <b>환경의 문제</b>입니다. 이 사주는 참는 힘이 강해 스스로를 늦게 알아챕니다.</p>'},
   {t:'타고난 무기와 조심할 점',body:'<p class="lead">'+dm.weapon+'</p>'+
     '<p>여덟 글자에서 가장 두터운 쪽은 '+grpC(c.topGrp).name+'입니다. 그래서 이 무기는 <b>'+godP(c.topGodInGrp)+'</b>에서 나옵니다. 그 힘이 '+godC(c.topGodInGrp).shadow+' 쪽으로 기울면, 같은 재능이 무기가 아니라 부담이 됩니다.</p>'+
     '<h3>조심할 점</h3><p>'+dm.weak+'</p>'+
     '<p>힘을 쓰는 순서가 있습니다. 먼저 “'+godC(c.topGodInGrp).todo+'”를 해보고, 그다음에 휴식을 두세요. 순서가 바뀌면 같은 노력이 두 배로 지칩니다.</p>'+
     callout('성격을 쓰는 한 가지 규칙','<p>이 사주는 자기 기준이 분명한 사람입니다. 그 기준을 <b>말로 옮기는 것</b>이 관계의 핵심입니다. 기준만 있고 말이 없으면 사람들은 이 사람을 “차갑다”고 기억합니다.</p>')}
  ];
  chapter('personality','02','성격과 기질','겉과 속, 그리고 무기');
  pages.forEach(function(p,i){
    push(page('02 / PERSONALITY',secLabel('02','PERSONALITY · 성격 '+(i+1))+'<h1>'+p.t+'</h1>'+p.body,{spread:true}));
  });
}

/* ---------------- 5장 관계 ---------------- */
function relationPages(){
  chapter('relations','03','관계와 귀인','사람 사이의 방식');
  var R=B.R,c=B.c;
  push(page('03 / RELATIONS',secLabel('03','RELATIONS · 관계')+'<h1>사람 사이에서<br><span class="accent">어떤 사람인가</span></h1>'+
    '<p class="lead">관계는 운이 아니라 습관입니다. 그리고 그 습관은 대부분 어릴 때 배운 방식입니다. 이 장은 이 사람이 사람에게 다가가는 순서를 풉니다.</p>'+
    '<p>이 사주의 대인관계는 <b>'+S.josaRo(grpC(c.topGrp).name)+'</b> 만들어집니다. 이 기운은 '+S.josaRo(grpC(c.topGrp).keys)+' 움직이므로, 사람 사이에서도 이 셋이 기준이 됩니다.</p>'+
    '<table><tr><th>관계</th><th>이 사주가 하는 방식</th></tr>'+
    '<tr><td class="k">처음 만날 때</td><td>'+DM_ALT[R.dStem].first+'</td></tr>'+
    '<tr><td class="k">가까워질 때</td><td>'+brC(R.dBranch).relation+'</td></tr>'+
    '<tr><td class="k">부딪힐 때</td><td>'+S.CONFLICT_BY_EL[R.dayEl]+'</td></tr>'+
    '<tr><td class="k">회복할 때</td><td>'+(S.GOD_GROUP[c.topGodInGrp]==='인성'?'시간을 두고 스스로 정리한 뒤, 조용히 다시 말을 겁니다.':'행동으로 먼저 다가갑니다. 말보다 밥과 일정으로 마음을 보여줍니다.')+'</td></tr></table>'+
    '<h3>이 사주가 사람에게 주는 것</h3><p>'+S.ENV_BY_EL[R.dayEl]+'에서 이 사람은 가장 자연스러워집니다. 사람들은 이 사주 곁에서 <b>자기 속도를 인정받는 느낌</b>을 받습니다.</p>'+
    '<h3>이 사주가 사람에게 바라는 것</h3><p>'+godP(c.topGodInGrp)+'이 <b>당연하게 여겨지는 것</b>입니다. 이 부분이 무시당하면 조용히 거리를 둡니다.</p>',{spread:true}));
  push(page('03 / RELATIONS',secLabel('03','RELATIONS · 관계 2')+'<h1>오래 가는 관계의<br><span class="accent">조건</span></h1>'+
    '<p class="lead">이 사주는 사람이 많은 자리보다 <b>한두 명의 깊은 관계</b>에서 힘을 얻습니다. 일지 '+brS(R.dBranch)+S.josaP(S.BR_KO[R.dBranch],'이가')+' 그 이유를 보여줍니다.</p>'+
    '<ul><li><b>말의 속도</b>가 맞는 사람 — 이 사주는 결론을 서두르는 사람에게 지칩니다.</li>'+
    '<li><b>기억해주는 사람</b> — 사소한 것을 기억했다가 꺼내는 사람에게 마음이 열립니다.</li>'+
    '<li><b>자기 자리가 있는 사람</b> — 이 사주는 상대가 자기 생활을 가진 사람을 편하게 여깁니다.</li></ul>'+
    '<h3>피해야 할 관계</h3><p>'+godC(c.topGodInGrp).love+' 이 패턴은 연애에서도, 친구·동료 사이에서도 반복됩니다.</p>'+
    '<h3>관계를 정리하는 방식</h3><p>이 사주는 싸워서 정리하지 않습니다. 조용히 연락을 줄이고, 상대는 이유를 모릅니다. 정리해야 한다면 <b>한 문장</b>은 남기세요. 그것이 이 사주 자신을 위한 일입니다.</p>',{spread:true}));
  push(page('03 / BENEFACTOR',secLabel('03','BENEFACTOR · 귀인')+'<h1>이 사람을<br><span class="accent">도와주는 사람</span></h1>'+
    '<p class="lead">귀인은 돈을 주는 사람이 아니라, <b>나를 쓸 자리에 데려다주는 사람</b>입니다. 이 사주에 필요한 기운은 '+elK(c.yongEl)+'입니다.</p>'+
    '<table><tr><th>귀인의 결</th><th>어떤 사람인가</th></tr>'+
    '<tr><td class="k">기운</td><td>'+elK(c.yongEl)+' — '+S.EL_PERSON[c.yongEl]+'</td></tr>'+
    '<tr><td class="k">만나는 자리</td><td>내 일을 설명해야 하는 자리, 같은 목표를 가진 모임</td></tr>'+
    '<tr><td class="k">계절</td><td>'+S.EL_DEEP[c.yongEl].season+'에 시작된 인연</td></tr>'+
    '<tr><td class="k">나이</td><td>'+(S.GOD_GROUP[c.topGodInGrp]==='인성'?'나보다 위인 사람':'나와 비슷하거나 아래인 사람')+'</td></tr></table>'+
    '<h3>귀인을 만나는 조건</h3><p>이 사주는 <b>설명해야 하는 자리</b>에서 귀인을 만납니다. 내 일을 말로 정리해 누군가에게 설명할 때, 그 사람이 “그거면 되겠네”라고 말해줍니다. 그래서 이 사주에게 가장 중요한 습관은 <b>기록과 설명</b>입니다.</p>'+
    callout('귀인을 기다리지 마세요','<p>귀인은 찾는 것이 아니라 <b>내가 준비된 자리</b>에 나타납니다. 매달 한 번, 내가 할 수 있는 일을 세 줄로 적어 누군가에게 보여주세요. 그 세 줄이 내 자리를 만들어 줄 사람을 부릅니다.</p>'),{spread:true}));
}

/* ---------------- 6장 재물 ---------------- */
function moneyPages(){
  chapter('wealth','04','재물과 자산','그릇·새는 곳·문서·10년');
  var R=B.R,c=B.c,d=S.deep(R),w=d.docu;
  var jeong=c.gc['정재'],pyeon=c.gc['편재'];
  var jaeWhere=[];
  d.live.forEach(function(p){
    if(S.GOD_GROUP[p.sGod]==='재성') jaeWhere.push(p.pos+' 천간 '+stemS(p.stem)+' '+p.sGod);
    if(S.GOD_GROUP[p.bGod]==='재성') jaeWhere.push(p.pos+' 지지 '+brS(p.branch)+' '+p.bGod);
  });
  var jaeHidTxt=S.hid(R,'재성')?S.hidWhere(R,'재성'):'';
  var cmh=S.careerMap(R).hiddenBlocks||[];
  push(page('04 / WEALTH',secLabel('04','(1) 돈의 그릇과 들어오는 문')+'<h1>돈의 그릇과<br><span class="accent">들어오는 문</span></h1>'+
    '<p class="lead">돈 이야기는 늘 두 갈래입니다. 얼마를 버느냐, 그리고 얼마를 남기느냐. 이 사주는 후자에서 갈립니다.</p>'+
    '<p>돈의 기운은 <b>'+(jeong+pyeon)+'개</b>(쌓는 돈 '+jeong+' · 도는 돈 '+pyeon+')입니다. '+(pyeon>jeong?'변동형 수입에 강하고 큰 판을 보는 눈이 있습니다.':(jeong>pyeon?'고정형 수입에 강하고 관리에 능합니다.':'고정과 변동이 반반이라 균형 잡힌 운영이 맞습니다.'))+'</p>'+
    '<p>재성이 놓인 자리는 '+(jaeWhere.length?jaeWhere.join(', '):'천간·지지 본기에 뚜렷하지 않음')+'입니다.'+(jaeHidTxt?' 품고 있는 기운에도 재성이 '+S.hid(R,'재성')+'개('+jaeHidTxt+') 숨어 있습니다.':'')+' 어느 기둥에 있느냐가 돈의 성질을 정합니다 — 년주는 자라온 환경, 월주는 직업, 일주는 내 손, 시주는 말년과 자녀입니다.</p>'+
    '<p>중심 글자의 힘과 필요한 기운은 <b>13장·16장</b>에서 이미 봤으니, 여기서는 돈에만 적용합니다.</p>'+
    '<table><tr><th>구분</th><th>이 사주의 결</th></tr>'+
    '<tr><td class="k">그릇</td><td>'+(S.WEALTH_VESSEL_GOD[c.topGodInGrp]||'성실함이 그대로 재산이 되는 구조')+'</td></tr>'+
    '<tr><td class="k">새는 곳</td><td>'+(S.WEALTH_LEAK_GOD[c.topGodInGrp]||'사람을 통한 지출에서 계산이 흐려집니다.')+'</td></tr>'+
    '<tr><td class="k">맞는 일</td><td>'+S.careerMap(R).roles[0]+' · '+S.careerMap(R).roles[1]+(cmh.length?'<br>숨은 직무: '+cmh[0].roles[0]+' · '+cmh[0].roles[1]:'')+'</td></tr>'+
    '<tr><td class="k">공망</td><td>'+(d.gmHits.length?d.gmHits.map(function(x){return x.pos;}).join('·')+' — 들어온 돈이 늦게 정산됩니다':(w.gmIn.length?'인성 공망 — 서류·등기에서 한 번 더 확인':'걸린 자리 없음'))+'</td></tr></table>'+
    '<p>'+(c.grp['재성']>=3?'이 사주는 현실적인 계산이 빠릅니다. 다만 사람이 앞서면 계산이 흐려지니, 큰 결정은 혼자 숫자로 확인하는 시간을 두세요.':(c.grp['식상']>=3?'아이디어가 돈이 되는 구조입니다. 검증 없이 뛰어들지 말고 작은 금액으로 먼저 확인하세요.':(c.grp['인성']>=3?'공부하고 확신이 생겨야 움직입니다. 확신이 늦어 기회를 놓치지 않도록 기한을 정하세요.':(c.grp['관성']>=3?'안정형입니다. 원금과 절차를 중요하게 보고, 급한 제안에 흔들리지 않습니다.':'내 판단을 믿는 편입니다. 손실 한도를 먼저 정하는 것이 가장 중요합니다.'))))+'</p>',{spread:true}));
  push(page('04 / WEALTH',secLabel('04','(2) 돈이 새는 세 구멍')+'<h1>돈이 새는<br><span class="accent">세 개의 구멍</span></h1>'+
    '<p class="lead">돈은 벌이의 크기보다 <b>새는 곳</b>에서 갈립니다. 이 사주는 특히 사람과 감정에 연결된 지출에서 새기 쉽습니다.</p>'+
    '<h3>(1) 사람에게 쓰는 돈</h3><p>이 사주의 중심 기운은 '+grpC(c.topGrp).name+'입니다. '+grpC(c.topGrp).keys+'이 앞서는 사람이라, 관계를 위해 계산을 포기하는 순간이 있습니다. 빌려준 돈, 함께 쓴 비용, 내가 더 낸 자리 — 이 사주는 기억은 하지만 말은 못 합니다.</p>'+
    '<h3>(2) 기분 전환으로 쓰는 돈</h3><p>'+EL_CITE[c.leastI].lack+'. 가장 얇은 기운이 비면 작은 소비로 채우려 합니다. 그 소비는 한 달 뒤에 남지 않습니다.</p>'+
    '<h3>(3) 미루는 돈</h3><p>이 사주는 결제·청구·정산을 미루는 습관이 있습니다. 미룬 돈은 커지지 않지만, 미룬 결정은 손실이 됩니다. 조심할 기운인 '+elKj(d.gisin)+' 도는 달에는 이 구멍이 두 배로 커집니다.</p>'+
    callout('막는 방법','<p>큰 결심보다 구조가 낫습니다. 통장을 셋으로 — 쓰는 통장, 쌓는 통장, 비상 통장. 수입이 들어온 날 <b>절반</b>을 먼저 옮기세요. 입출금 내역이 한눈에 보이는 구조 하나가 의지를 대신합니다.</p>'),{spread:true}));
  /* 문서·부동산은 재물 (4) 뒤에 붙인다 — 순서가 섞이지 않게 build에서 호출 */
  // 10년 재물 흐름
  var rows='';
  R.daeun.forEach(function(dn,i){
    var g=S.tenGod(R.dStem,dn.idx%10), grp=S.GOD_GROUP[g];
    var note=((S.DAEUN10||{})[g]||{}).wealth||({'정재':'쌓이는 돈의 구간. 저축·계약·자격처럼 남는 일이 재산이 됩니다.','편재':'큰 돈이 도는 구간. 판이 넓어지지만 씀씀이도 함께 커집니다.','비견':'내 힘으로 버는 구간. 동업은 몫을 먼저 정하세요.','겁재':'사람을 통해 버는 구간. 장부가 없으면 남지 않습니다.','식신':'좋아하는 일이 수입이 되는 구간.','상관':'재능이 돈이 되는 구간. 말 때문에 새는 돈을 조심하세요.','편관':'압박이 커지는 구간. 자리를 지키는 것이 곧 돈입니다.','정관':'자리가 돈을 만드는 구간. 직함·자격이 곧 재산입니다.','편인':'혼자 깊어지는 구간. 준비에 돈을 씁니다.','정인':'배움에 돈을 쓰는 구간. 큰 투자보다 실력을 사는 쪽이 남습니다.'})[g]||'';
    var rel=S.relType(R.dBranch,dn.idx%12);
    rows+='<tr><td class="k">'+dn.from+'~'+dn.to+'</td><td><span class="tw">'+gzP(dn.idx%10,dn.idx%12)+'</span><br><span class="tw">'+g+'</span>'+(rel&&rel!=='무난'?'<br><span class="nw" style="font-size:11px">'+(S.relChip?S.relChip(rel):rel)+'</span>':'')+'</td><td style="font-size:12px">'+note+'</td></tr>';
  });
  push(page('04 / WEALTH',secLabel('04','(3) 10년마다 바뀌는 돈의 크기')+'<h1>10년마다 바뀌는<br><span class="accent">돈의 그릇</span></h1>'+
    '<p class="lead">같은 노력도 대운의 결에 따라 결과가 달라집니다. 이 사주의 재물은 아래 구간에서 크기가 달라집니다.</p>'+
    '<table><colgroup><col style="width:14%"><col style="width:26%"><col></colgroup><tr><th>나이</th><th>10년의 글자</th><th>재물의 결</th></tr>'+rows+'</table>'+
    '<p>이 사주에게 가장 중요한 것은 <b>들어오는 구간에 무엇을 남기느냐</b>입니다. 돈이 도는 10년에 크게 벌어도, 배움과 정리의 10년에 지키지 못하면 손에 남지 않습니다.</p>'+
    callout('10년의 규칙','<p>재성이 오는 10년에는 <b>벌이는 크게, 지출은 작게</b>. 인성이 오는 10년에는 <b>실력과 문서에 투자</b>. 비겁이 오는 10년에는 <b>내 이름을 걸되 몫을 문서로</b>.</p>'),{spread:true}));
  push(page('04 / WEALTH',secLabel('04','(4) 한 달의 금전 루틴')+'<h1>한 달의<br><span class="accent">금전 루틴</span></h1>'+
    '<p class="lead">'+(S.WEALTH_ROUTINE[c.topGrp]||'수입이 들어온 날 바로 떼어두는 습관 하나가 10년을 바꿉니다.')+'</p>'+
    '<table><tr><th>때</th><th>할 일</th><th>왜</th></tr>'+
    '<tr><td class="k">수입일</td><td>절반을 쌓는 통장으로 이동</td><td>이 사주는 손에 있으면 씁니다</td></tr>'+
    '<tr><td class="k">주 1회</td><td>지출 10분 점검</td><td>작은 지출이 새는 곳입니다</td></tr>'+
    '<tr><td class="k">기신의 달</td><td>큰 결제 2주 미루기</td><td>2주면 절반은 사지 않습니다</td></tr>'+
    '<tr><td class="k">월 1회</td><td>고정 지출 하나 줄이기</td><td>구조를 바꾸는 유일한 방법</td></tr>'+
    '<tr><td class="k">분기 1회</td><td>큰 지출 계획 세우기</td><td>충동과 분리하기</td></tr>'+
    '<tr><td class="k">연 1회</td><td>보험·연금·세금 점검</td><td>이 사주가 가장 미루는 일</td></tr></table>'+
    '<h3>돈을 지키는 달력</h3><p>수입일 다음 날 자동이체가 빠져나가게 해두고, '+elK(d.yong)+' 기운이 도는 달에 정산을 몰아넣으세요. '+elK(d.gisin)+' 기운의 달에는 큰 결제를 2주 미루면 손이 한 번 멈춥니다.</p>'+
    callout('한 줄','<p>돈은 <b>한 달의 순서</b>로 지켜집니다. 많이 버는 사람이 아니라, 순서를 지키는 사람이 남깁니다.</p>'),{spread:true}));
}

/* ---------------- 7장 커리어 ---------------- */
function docuPages(){
  var R=B.R,c=B.c,w=S.docu(R),d=S.deep(R);
  chapter('docu','04-1','문서와 부동산','계약·등기·매매의 문');
  push(page('04 / DOCUMENT',secLabel('04-1','(5) 문서와 부동산 — 취득의 문')+'<h1>문서와 부동산<br><span class="accent">취득의 문</span></h1>'+
    '<p class="lead">집과 계약은 인생에서 몇 번뿐인 큰 결정입니다. 그 몇 번을 어디서 결정하느냐가 10년의 재산을 바꿉니다.</p>'+
    '<p>문서는 돈의 크기와 다른 축입니다. <b>문서·계약</b>, <b>명의·절차</b>, <b>실물·자금</b> 세 가지가 서로 받쳐주는지, 그중 하나가 비어 있는지로 봅니다.</p>'+
    '<p><b>취득 지수 '+w.score+'/100 · '+w.grade+'</b> — 인성 '+w.inCnt+(S.hid(R,'인성')?' (숨은 '+S.hid(R,'인성')+')':'')+' · 관성 '+w.gwanCnt+(S.hid(R,'관성')?' (숨은 '+S.hid(R,'관성')+')':'')+' · 재성 '+w.jaeCnt+(S.hid(R,'재성')?' (숨은 '+S.hid(R,'재성')+')':'')+' · 토(土) '+w.toCnt+'</p>'+
    '<table><tr><th>축</th><th>이 사주의 구조</th></tr>'+
    '<tr><td class="k">인성 '+w.inCnt+'</td><td>'+(w.inCnt===0?(S.hid(R,'인성')>0?'겉은 0개지만 품고 있는 기운에 '+S.hid(R,'인성')+'개('+S.hidWhere(R,'인성')+')이 숨어 있습니다. 문서 확인 습관만 만들면 충분합니다.':'문서를 “나중에” 보는 구조입니다. 계약서·등기부를 읽는 습관 자체를 만들어야 합니다.'):(w.inCnt<=2?'문서를 읽고 남기는 힘이 적당합니다. 확인 목록만 정해두면 충분합니다.':'문서가 많은 사주입니다. 검토가 길어져 타이밍을 놓치는 쪽이 위험합니다.'))+'</td></tr>'+
    '<tr><td class="k">관성 '+w.gwanCnt+'</td><td>'+(w.gwanCnt===0?(S.hid(R,'관성')>0?'겉은 0개지만 품고 있는 기운에 '+S.hid(R,'관성')+'개('+S.hidWhere(R,'관성')+')이 숨어 있습니다. 명의를 넘기는 순서만 직접 확인하면 됩니다.':'명의·등기·관청 절차에 약합니다. 매수는 되지만 명의를 넘기는 순서에서 실수가 생깁니다.'):(w.gwanCnt<=2?'명의와 절차를 지키는 힘이 있습니다. 등기·확정일자 같은 공적 기록이 힘이 됩니다.':'절차가 강해 형식에 매달릴 수 있습니다. 실익(잔금·대출·세금)을 먼저 계산하세요.'))+'</td></tr>'+
    '<tr><td class="k">재성 '+w.jaeCnt+'</td><td>'+(w.jaeCnt===0?(S.hid(R,'재성')>0?'겉은 0개지만 품고 있는 기운에 '+S.hid(R,'재성')+'개('+S.hidWhere(R,'재성')+')이 숨어 있습니다. 부동산은 작게 한 채부터가 맞습니다.':'실물 자산보다 현금·사람 쪽에 가까운 사주입니다. 부동산은 작게 한 채가 맞습니다.'):(w.jaeCnt<=2?'실물을 쥐는 힘이 있습니다. 판단이 늦지 않으면 남습니다.':'자산이 여러 개로 흩어지기 쉽습니다. 명의와 관리 주체를 하나로 모으세요.'))+'</td></tr>'+
    '<tr><td class="k">토(土) '+w.toCnt+'</td><td>'+(w.toCnt>=2?'토가 넉넉해 땅·집과 인연이 있습니다.':(w.toCnt===1?'토가 하나 있어 부동산과 한 번은 인연이 됩니다.':'토가 얇아 부동산보다 금융·사람 쪽이 이 사주에 맞습니다.'))+'</td></tr></table>'+
    '<p>'+S.gongmangText(R,'docu')+'</p>'+
    '<table><tr><th>취득 방식</th><th>적합도</th></tr>'+w.types.map(function(t){ return '<tr><td class="k">'+t.label+'</td><td>'+t.s+'점 — '+t.why+'</td></tr>'; }).join('')+'</table>'+
    callout('결론','<p>이 사주는 <b>'+w.types[0].label+'</b>'+S.josaP(w.types[0].label.slice(-1),'이가')+' 가장 잘 맞고, 그다음이 <b>'+w.types[1].label+'</b>입니다. '+(w.types[0].k==='jeonse'?'큰 빚을 지는 매수보다 안전한 계약에서 힘을 냅니다.':(w.types[0].k==='live'?'사는 순간 명의와 생활이 함께 정리되는 구조입니다.':(w.types[0].k==='cheong'?'공적 절차와 서류에서 이기는 구조입니다.':'돌아가는 현금을 다루는 감각이 있는 구조입니다.')))+'</p>'),{spread:true}));
  push(page('04 / DOCUMENT',secLabel('04-1','(6) 시기와 함정')+'<h1>언제,<br><span class="accent">무엇을 조심할까</span></h1>'+
    '<p class="lead">시기는 <b>인성(문서)·관성(명의)·재성(자금)</b>이 세운으로 들어오는 해와, <b>지지가 내 기둥과 합·충</b>을 이루는 해로 좁힙니다.</p>'+
    /* v94 · 점수 순 상위 3개만 자르던 목록을 다음 다섯 해(2027→2031) 전부 연도순으로 — 빠지는 해 없이 */
    '<ul>'+(w.next5||[]).map(function(y){
      var b=(y.win===1?' <span class="tag">첫 계약 타이밍</span>':(y.win===2?' <span class="tag">두 번째 계약 타이밍</span>':(y.top&&!w.winFirst?' <span class="tag soft">점수 1위</span>':'')));
      return '<li><b>'+y.y+'년 '+y.gz+' · '+y.g+'</b> — '+(y.why.length?y.why.join(' · '):'특별한 자극 없음')+b+'</li>';
    }).join('')+'</ul>'+
    '<p>'+(w.winSecond
      ? '계약하기 좋은 타이밍은 두 곳입니다 — 첫 계약 타이밍 <b>'+w.winFirst.y+'년 '+w.winFirst.gz+'</b>, 두 번째 계약 타이밍 <b>'+w.winSecond.y+'년 '+w.winSecond.gz+'</b>.'
      : (w.winFirst
        ? '계약을 잡을 첫 계약 타이밍은 <b>'+w.winFirst.y+'년 '+w.winFirst.gz+'</b>입니다.'
        : '기신·공망이 겹치지 않는 해가 없어 가장 점수가 높은 <b>'+(w.top5?w.top5.y+'년 '+w.top5.gz:'해')+'</b>에 계약하되 잔금·등기·대출 조건을 세 번 확인하세요.'))+
      ((w.top5&&!w.top5.clean&&w.winFirst&&w.top5.y!==w.winFirst.y)?' 점수만 보면 <b>'+w.top5.y+'년 '+w.top5.gz+'</b>가 가장 높지만, 조심할 기운이나 공망이 함께 와서 계약 타이밍으로는 쓰지 않습니다.':'')+
      ' 기신·공망이 겹치는 해는 계약이 되어도 이자·세금·보수에서 지출이 늘어납니다.</p>'+
    '<p>달까지 좁히면 '+w.goodMonths.map(function(m){ return '<b>'+m.y+'.'+n2(m.m)+' '+m.gz+'</b>'+(m.why.length?'('+m.why.join('·')+')':''); }).join(', ')+'입니다. 가계약·잔금·등기 접수 중 하나를 여기에 잡으세요.</p>'+
    '<p>피할 달은 '+w.badMonths.map(function(m){ return '<b>'+m.y+'.'+n2(m.m)+'</b>'; }).join(', ')+'입니다. '+(w.badMonths[0].why.length?w.badMonths[0].why.join('·')+'이라 그 달의 계약은 뒤에서 흔들립니다.':'')+'</p>',
    {spread:true}));
  /* v51 · 확인 목록과 실행 순서는 따로 한 장 — 한 지면에 몰아넣어 글씨를 줄이던 자리 */
  push(page('04 / DOCUMENT',secLabel('04-1','(7) 계약 전 확인 목록')+'<h1>계약 전<br><span class="accent">확인 목록</span></h1>'+
    '<p class="lead">서명하기 전에 이 목록을 소리 내어 읽어보세요. 이 사주에게 계약은 <b>기억</b>이 아니라 <b>종이</b>로 남겨야 하는 일입니다.</p>'+
    '<h3>계약·대출에서 조심할 것</h3><ul>'+w.traps.map(function(t){ return '<li>'+t+'</li>'; }).join('')+'</ul>'+
    '<h3>실행 순서</h3><ol><li>자금과 대출 한도를 먼저 숫자로 확정 — 상환액이 월 소득의 30%를 넘기지 않기</li><li>명의(단독·공동)와 등기 순서를 종이에 적기</li><li>잔금일·접수일·특약을 한 사람이 아닌 두 사람이 확인</li><li>이사와 계약을 같은 달에 몰지 않기</li></ol>'+
    callout('한 줄','<p>이 사주의 문서운은 <b>'+w.grade+'</b>입니다. '+(w.score>=60?'확인 목록만 지키면 자산이 남습니다.':'먼저 명의·등기·자금 순서를 정리하고 움직이세요.')+'</p>'),{spread:true}));
}

function careerWindow(R){
  var ds=daeunStarsOf(R,'관성');
  if(!ds.length) return '이 사주는 관성이 대운으로 뚜렷하게 들어오지 않아, 자리보다 결과로 평가받는 곳에서 빨리 인정받습니다. 직함을 기다리기보다 남길 수 있는 결과를 먼저 만드세요.';
  var cur=null;
  for(var i=0;i<ds.length;i++){ if(ds[i].to>=R.age){ cur=ds[i]; break; } }
  var h='관성이 대운으로 들어오는 10년에 조직에서의 평가가 달라집니다. 이 사주는 '+ds.map(function(d){return '<b>'+d.from+'~'+d.to+'세('+d.g+')</b>';}).join(', ')+'이 그 구간입니다. ';
  h+=cur?('그중 가장 가까운 문은 <b>'+cur.from+'~'+cur.to+'세</b>'+(cur.cur?' — 지금 지나는 중입니다. 이 10년 안에 직함·자격·계약 중 하나를 확보해두면 다음 대운에 그것이 자리가 됩니다.':'입니다. 그 전에 결과를 문서로 남겨두면 문이 열릴 때 바로 쓰입니다.')):'지금 이후로는 그 구간이 뚜렷하지 않아, 자격과 기록으로 실력을 대신 쌓는 편이 낫습니다.';
  return h;
}

function careerPages(){
  chapter('career','05','직업과 커리어','천직·직군·이직·조건');
  var R=B.R,c=B.c,cm=S.careerMap(R),d=S.deep(R);
  push(page('05 / CAREER',secLabel('05','CAREER · 직업')+'<h1>천직의<br><span class="accent">방향</span></h1>'+
    '<p class="lead">일은 두 번 고릅니다. 처음은 먹고살기 위해, 두 번째는 나답게 살기 위해. 이 장은 두 번째 선택을 위한 글입니다.</p>'+
    '<p>'+cm.why+'</p>'+
    '<table><tr><th>일간</th><th>결이 맞는 영역</th></tr><tr><td class="k">'+stemS(R.dStem)+'</td><td>'+cm.domain+'</td></tr></table>'+
    '<h3>이 사주에 맞는 직업 — '+((['','한','두','세','네','다섯','여섯','일곱','여덟','아홉','열'][cm.roles.length])||String(cm.roles.length))+' 가지</h3><ul class="ul2">'+cm.roles.map(function(x){return '<li>'+x+'</li>';}).join('')+'</ul>'+
    '<p>이 중 하나를 그대로 하라는 뜻은 아닙니다. <b>일의 방식</b>이 비슷한 것들을 모아둔 것이니, 지금 하는 일과 가장 닮은 것을 표시해 보세요.</p>'+
    '<h3>두 번째 수입의 줄</h3><p>두 번째 기운은 <b>'+plainGrp(cm.secondGrp)+'</b>입니다 — '+cm.sub.join(' · ')+'. 이 사주는 수입이 한 줄로만 들어오면 금방 지칩니다. 작게라도 두 번째 줄을 만드는 편이 오래 갑니다.</p>'+
    '<h3>일하는 방식</h3><p>'+(S.WORK_MODE[c.topGrp]||'역할이 분명할 때 가장 오래 갑니다.')+'</p>'+
    '<h3>이 사주가 일에서 지치는 순간</h3><p>'+DM_ALT[R.dStem].drain+'. 이 감각이 2주 이상 이어지면 그것은 게으름이 아니라 <b>자리의 문제</b>입니다.</p>'+
    '<h3>인정받는 시기</h3><p>'+careerWindow(R)+'</p>',{spread:true}));
  /* v97 · 숨은 천직 — 품은 기운과 흐름이 여는 직무, 합격운 */
  push(page('05 / CAREER',secLabel('05','CAREER · 직업 (1-b) · 숨은 기운')+'<h1>숨은 천직과<br><span class="accent">합격운</span></h1>'+
    '<p class="lead">겉으로 크게 보이는 직업만 전부가 아닙니다. 안에 품고 있는 기운과 지금 흐르는 10년이 무엇을 열어 주는지 봅니다.</p>'+
    S.careerHidden(R),{spread:true}));
  var gy=[];
  for(var i=0;i<R.seun.length;i++){ var g=S.tenGod(R.dStem,R.seun[i].idx%10); if(S.GOD_GROUP[g]==='관성') gy.push(R.seun[i].year+'년('+g+')'); }
  push(page('05 / CAREER',secLabel('05','CAREER · 직업 (2)')+'<h1>옮길까,<br><span class="accent">남을까</span></h1>'+
    '<p class="lead">'+S.orgStandText(R,c)+'</p>'+
    '<p>이직의 문은 <b>자리와 책임의 기운</b>이 그해로 들어오는 때 열립니다. '+(gy.length?('앞으로 5년 중 <b>'+gy.join(', ')+'</b>이 그 해입니다.'):'앞으로 5년에는 그 문이 뚜렷하지 않아, 지금은 준비의 시기입니다.')+'</p>'+
    '<h3>퇴사 판단 기준</h3><ol><li>생활비 6개월이 확보되었는가</li><li>그만두는 이유가 <b>사람</b>인가 <b>일</b>인가 — 사람 때문이라면 옮겨도 반복될 수 있습니다</li><li>다음 자리에서 내 '+S.GOD_KEY[c.topGodInGrp]+'이 쓰이는가</li></ol>'+
    '<h3>남기로 했다면</h3><p>6개월 안에 <b>하나</b>를 바꾸세요. 업무 범위, 보고 방식, 근무 시간 중 하나입니다. 아무것도 바뀌지 않으면 1년 뒤 같은 자리에서 같은 고민을 합니다.</p>'+
    callout('한 줄','<p>퇴사는 <b>감정</b>이 아니라 <b>숫자</b>로 결정하세요. 이 사주는 감정이 앞서면 6개월 계산을 건너뜁니다.</p>'),{spread:true}));
  push(page('05 / CAREER',secLabel('05','CAREER · 직업 (3)')+'<h1>일의<br><span class="accent">조건</span></h1>'+
    '<p class="lead">이 사주는 연봉만 보고 자리를 고르면 1년 안에 지칩니다. 시간과 관계가 맞아야 오래 갑니다.</p>'+
    '<table><tr><th>조건</th><th>이 사주에게</th></tr>'+
    '<tr><td class="k">시간</td><td>'+(c.grp['인성']>=3?'혼자 정리하는 시간이 보장되어야 합니다. 회의가 많은 자리는 소모가 큽니다.':'속도가 분명한 자리가 맞습니다. 마감이 흐릿한 조직에서는 에너지가 새어 나갑니다.')+'</td></tr>'+
    '<tr><td class="k">관계</td><td>'+(c.grp['관성']>=3?'위계가 분명한 곳에서 안정됩니다.':(S.hid(R,'관성')>0?'겉으로는 수평적인 곳에서 힘이 나지만, 품고 있는 기운에 자리의 기운이 '+S.hid(R,'관성')+'개 숨어 있어 규칙과 책임이 주어질 때도 조용히 자리를 잡습니다.':'수평적인 곳에서 힘이 납니다.'))+'</td></tr>'+
    '<tr><td class="k">평가</td><td>결과보다 <b>과정의 기록</b>이 인정되는 곳</td></tr>'+
    '<tr><td class="k">역할</td><td>'+S.WORK_BY_GRP[c.topGrp]+'</td></tr></table>'+
    '<h3>협상의 순서</h3><ol><li>원하는 숫자를 먼저 말하기</li><li>근거는 시장가와 내가 만든 결과 두 가지로만</li><li>양보는 한 번만</li></ol>'+
    '<p>이 사주는 조건을 말할 때 감정이 섞입니다. 협상 전에 <b>세 줄</b>로 적어가세요. 적은 사람은 흔들리지 않습니다.</p>',{spread:true}));
  push(page('05 / CAREER',secLabel('05','CAREER · 직업 (4)')+'<h1>5년의<br><span class="accent">자리</span></h1>'+
    '<table><tr><th>해</th><th>간지</th><th>십성</th><th>일의 결</th></tr>'+
    (function(){var h='';for(var i=0;i<R.seun.length;i++){var sn=R.seun[i],g=S.tenGod(R.dStem,sn.idx%10);h+='<tr><td class="k">'+sn.year+'</td><td>'+gzP(sn.idx%10,sn.idx%12)+'</td><td>'+g+'</td><td style="font-size:12px">'+godC(g).work+'</td></tr>';}return h;})()+'</table>'+
    '<h3>이 5년의 순서</h3><ul><li><b>1년차</b> — 실력을 정리하고 기록으로 남기기</li><li><b>2~3년차</b> — 자리 또는 이름을 하나 얻기</li><li><b>4~5년차</b> — 얻은 자리에서 사람을 만들기</li></ul>'+
    '<p>이 사주는 <b>기록</b>이 남을 때 다음 자리로 이어집니다. 머릿속에 있는 것을 문서와 말로 꺼내는 습관이 커리어의 속도를 바꿉니다.</p>'+
    callout('한 줄','<p>커리어는 재능이 아니라 <b>남긴 기록</b>으로 이어집니다.</p>'),{spread:true}));
}

/* ---------------- 8장 사랑·결혼 ---------------- */
function lovePages(){
  var married=C_marry();
  chapter('love','06',married?'사랑과 결혼생활':'사랑과 결혼','사랑의 결·배우자·유지');
  var R=B.R,c=B.c;
  push(page('06 / LOVE',secLabel('06','LOVE · 사랑')+'<h1>사랑할 때의<br><span class="accent">결</span></h1>'+
    '<p class="lead">좋아하는 마음에도 모양이 있습니다. 어떤 사람은 먼저 다가가고, 어떤 사람은 상대가 다가올 때까지 기다립니다. 이 사주는 어느 쪽인지 봅니다.</p>'+
    '<p>이 사주는 좋아할 때 <b>'+S.GOD_KEY[c.topGodInGrp]+'</b>으로 다가갑니다. '+S.loveSignal(R,c)+'</p>'+
    '<h3>사랑의 언어</h3><p>'+S.LOVE_LANG[R.dayEl]+'</p>'+
    '<h3>끌리는 사람</h3><p>'+S.LOVE_ATTRACT[R.dayEl]+'</p>'+
    '<h3>오래 가는 사람</h3><p>'+S.LOVE_FIT[R.dayEl]+'</p>'+
    '<p>'+(married?'이 사주는 <b>끌림</b>과 <b>맞음</b>이 다를 수 있습니다. 이미 함께라면 오래 가는 쪽은 맞음입니다.':'이 사주는 <b>끌림</b>으로 시작해 <b>맞음</b>으로 결정해야 오래 갑니다.')+'</p>',{spread:true}));
  push(page('06 / LOVE',secLabel('06','LOVE · 사랑 2')+'<h1>반복되는<br><span class="accent">장면</span></h1>'+
    '<p class="lead">'+(married?'마음이 반복해서 걸리는 자리는 취향이 아니라 구조입니다.':'연애 패턴은 취향이 아니라 구조입니다.')+' 이 사주는 나의 자리 '+brS(R.dBranch)+'에서 그 이유를 찾습니다.</p>'+
    '<p>'+brC(R.dBranch).love+'</p>'+
    '<h3>반복하는 실수</h3><p>'+S.LOVE_MISTAKE_GOD[c.topGodInGrp]+'</p>'+
    '<h3>무너지는 지점</h3><p>'+S.LOVE_SHADOW[R.dayEl]+'</p>'+
    '<h3>끊는 세 가지</h3><ul><li><b>사흘 규칙</b> — 흔들린 일은 사흘 뒤에 결론</li><li><b>한 문장</b> — 하고 싶은 말을 한 문장으로 적기</li><li><b>한 번</b> — 연락은 한 번만</li></ul>'+
    '<p>이 사주에게 사랑은 <b>표현의 연습</b>입니다. 마음이 커질수록 표현이 줄어드는 습관을 알아차리는 것만으로 절반이 달라집니다.</p>',{spread:true}));
  // 결혼 (context-aware)
  var head=married?secLabel('06','MARRIAGE · 결혼생활')+'<h1>부부 사이의<br><span class="accent">결</span></h1>':secLabel('06','MARRIAGE · 결혼')+'<h1>결혼의 문과<br><span class="accent">조건</span></h1>';
  var lead=married?'<p class="lead">이미 결혼생활 안에 있는 사주입니다. 이 장은 배우자를 고르는 법이 아니라 <b>오래 가는 방식</b>을 다룹니다.</p>':'<p class="lead">아직 결혼 전이라면 이 장은 배우자를 고르는 기준과 시기를 다룹니다.</p>';
  var star=(B.input.gender==='f')?'관성':'재성';
  var ys=[]; for(var i2=0;i2<R.seun.length;i2++){ var g2=S.tenGod(R.dStem,R.seun[i2].idx%10); if(S.GOD_GROUP[g2]===star) ys.push(R.seun[i2].year+'년('+g2+')'); }
  /* v98 · 기혼이면 ‘결혼의 문’ 대신 가정의 전환점으로 — 미혼 문구가 섞이지 않게 나눈다 */
  var doorH=married?'부부·가정의 전환점':'결혼의 문';
  var doorP=married
    ? (ys.length?'<p>이미 결혼생활 중이라면 <b>'+ys.join(', ')+'</b>에 집·명의·역할 분담처럼 가정을 한 단계 단단히 다지는 큰 결정이 들어오기 쉽습니다.</p>':'<p>이미 결혼생활 중이라면 앞으로 5년은 그 문이 뚜렷하지 않으니, 해보다 부부가 함께 정하는 자리의 밀도가 더 중요합니다.</p>')
    : '<p>이 사주에서 결혼의 문은 <b>'+star+'</b>이 열어요. '+(ys.length?('앞으로 5년 중 <b>'+ys.join(', ')+'</b>이 결혼의 문에 해당합니다.'):'앞으로 5년에는 그 문이 뚜렷하지 않아, 해보다 사람을 만나는 자리의 밀도가 중요합니다.')+'</p>';
  var checkTitle=married?'부부 생활 점검':'결혼 전 점검';
  var checkBody=married
    ? '<p>살림의 돈·집·역할 분담 — 세 가지가 정리되어 있을 때 큰 결정이 흔들리지 않습니다. '+S.MARR_MONEY_GRP[c.topGrp]+'</p>'
    : '<p>생활비·거주지·역할 — 세 가지가 정리되지 않으면 마음이 커도 결정이 흔들립니다. '+S.MARR_MONEY_GRP[c.topGrp]+'</p>';
  push(page('06 / MARRIAGE',head+lead+
    '<h3>배우자궁</h3><p>나의 자리 '+brS(R.dBranch)+'는 <b>'+S.SPOUSE[R.dBranch]+'</b>을 가리킵니다. '+brC(R.dBranch).spouse+' 유형이 이 자리에 앉기 때문에, 그런 사람 앞에서 표정이 편해집니다.</p>'+
    '<h3>'+doorH+'</h3>'+doorP+
    '<h3>생활 리듬</h3><p>'+S.MARR_HABIT_BR[R.dBranch]+'</p>'+
    '<h3>정서 온도</h3><p>'+S.MARR_TEMP[R.dayEl]+'</p>'+
    callout(checkTitle,checkBody),{spread:true}));
  push(page('06 / MARRIAGE',secLabel('06','MARRIAGE · 관계의 유지')+'<h1>오래 가는<br><span class="accent">방식</span></h1>'+
    '<p class="lead">'+brC(R.dBranch).marry+'</p>'+
    '<h3>부딪히는 지점</h3><p>부딪히는 지점은 '+EL_CITE[R.dayEl].clash+'입니다. 감정이 올라온 그 자리에서 말하지 않고, 하루 뒤에 한 문장으로 시작하세요.</p>'+
    '<h3>화해의 순서</h3><ol><li>24시간은 중요한 말을 미루기</li><li>먼저 한 문장만 꺼내기</li><li>상대의 말을 끝까지 듣고 되풀이해 확인하기</li></ol>'+
    '<h3>위기의 신호</h3><p>'+S.MARR_CRISIS_BR[R.dBranch]+'</p>'+
    '<h3>회복의 처방</h3><p>'+(S.MARR_SOLUTION[c.topGrp]||'각자의 시간을 보장하고, 함께하는 시간을 정기적으로 두세요.')+'</p>',{spread:true}));
}
function relWordsR(rr){ return rr.join(', '); }
function C_marry(){ return (B.input.ctx&&B.input.ctx.marry)==='married'; }
function REL_MEAN_BOOK(rr,name){
  var s=rr.join(' '),nm=name||'이 자리';
  if(s.indexOf('충')>=0) return nm+'는 부딪히는 자리라 일이 <b>한 번에 정해지지 않고</b> 흔들리며 진행됩니다.';
  if(s.indexOf('형')>=0||s.indexOf('파')>=0) return nm+'에 형·파가 걸려 서류와 일정이 꼬이기 쉽습니다.';
  if(s.indexOf('육합')>=0||s.indexOf('삼합')>=0) return nm+'에 합이 걸려 사람을 거치면 일이 풀립니다.';
  return nm+'는 서로 부딪히지 않는 자리라 제 몫을 조용히 해냅니다.';
}

/* ---------------- 시기 계산 : 자녀성(임신의 문)을 실제 연·월로 ---------------- */
function pregWindow(R,c){
  var female=(B.input.gender!=='m');
  var grp=female?'식상':'관성';
  var ys=seunStarsOf(R,grp,6), ms=monthStarsOf(R,grp,14), ds=daeunStarsOf(R,grp);
  var cur=R.daeun[R.curDaeun], curG=S.tenGod(R.dStem,cur.idx%10), curGrp=S.GOD_GROUP[curG];
  var cy=new Date().getFullYear(), nextY=null;
  for(var i=0;i<ys.length;i++){ if(ys[i].y>cy){ nextY=ys[i]; break; } }
  var h='<h3>시기의 문</h3>';
  h+='<p>아이를 부르는 별은 <b>'+grp+'</b>입니다. '+(female?'여성 사주에서 자녀성인 식상은 내 몸에서 만들어 밖으로 내보내는 기운이라, 이 별이 세운에 서는 해에 임신과 출산의 리듬이 가장 자연스러워집니다.':'남성 사주에서 자녀성인 관성은 내가 맡아 책임지는 기운이라, 이 별이 세운에 서는 해에 아이를 맞을 자리가 정돈됩니다.')+'</p>';
  if(ys.length){
    h+='<p>이 원국에서 '+grp+'이 세운으로 다시 서는 해는 '+ys.slice(0,3).map(seunTxt).join(', ')+'입니다. '+
      (nextY?('그중 <b>'+nextY.y+'년</b>이 실제로 준비를 맞춰볼 수 있는 문입니다.'):('앞으로 6년 중에서는 <b>'+ys[ys.length-1].y+'년</b>이 문이 열리는 때입니다.'))+
      ' 지금 대운은 <b>'+cur.from+'~'+cur.to+'세 · '+curG+'</b>이라 '+(curGrp===grp?'이 10년이 이미 자녀성을 데리고 있습니다. 그래서 세운이 그 문을 두드리는 해가 더 또렷하게 느껴집니다.':'아이의 일이 생활의 중심으로 올라오기까지 한 박자 걸립니다. 그래서 '+(nextY?(nextY.y+'년을 기준으로'):'다음 대운을 기준으로')+' 6개월 전부터 몸을 세워두는 쪽이 효율적입니다.')+'</p>';
  } else {
    h+='<p>앞으로 6년(2026~2031)에는 '+grp+'이 세운으로 직접 서지 않습니다. 이럴 때는 대운이 문을 엽니다. '+
      (ds.length?('이 사주에서 '+grp+'이 걸린 대운은 '+ds.map(function(d){return '<b>'+d.from+'~'+d.to+'세('+d.g+')</b>';}).join(', ')+'이고, 지금은 '+cur.from+'~'+cur.to+'세 · '+curG+'입니다.'):'이 사주는 '+grp+'이 대운에도 뚜렷하게 걸리지 않아, 몸과 생활의 리듬으로 시기를 만드는 편이 맞습니다.')+'</p>';
  }
  if(ms.length){
    h+='<p>달까지 좁히면 '+ms.slice(0,4).map(monthTxt).join(', ')+'입니다. '+
      (ms.some(function(o){return o.tag==='합';})?'일지와 합이 걸리는 달은 배우자궁의 문도 함께 열리는 때라, 부부의 일정을 비워두기 좋습니다.':'자녀성이 걸린 달은 몸이 밖으로 향하는 때라, 검사와 상담을 이 달에 맞춰 잡아두면 좋습니다.')+
      ' 검사와 상담은 '+(nextY?(nextY.y+'년 문을 기준으로'):'문이 열리는 해를 기준으로')+' 6개월 전에 마치고, 그 3개월은 일정을 20% 비워두세요. 이 사주는 몸보다 <b>일정</b>에서 먼저 지치기 때문입니다.</p>';
  }
  return h;
}

/* ---------------- 9장 가족·자녀 ---------------- */
function familyPages(){
  chapter('family','07','가족과 자녀','자녀성·관계·10년');
  var R=B.R,c=B.c;
  var hasKid=(B.input.ctx&&B.input.ctx.kid)==='have';
  var cc=null; try{ cc=S.childChart(B.input); }catch(e){}
  push(page('07 / FAMILY',secLabel('07','FAMILY · 가족')+'<h1>가족 안에서의<br><span class="accent">자리</span></h1>'+
    '<p class="lead">가족은 고르지 못하는 관계입니다. 그래서 오히려 더 정확하게 읽어야 합니다. 이 장은 아이와 부모 사이의 자리를 다룹니다.</p>'+
    '<p>'+(hasKid?'이미 아이가 있는 사주입니다. 아이와의 관계, 부모로서의 결을 다룹니다.':'앞으로 맞이할 가족의 결을 미리 보는 내용입니다.')+'</p>'+
    '<h3>자녀성</h3><p>이 사주의 자녀성은 '+elK(S.mod(R.dayEl+1,5))+'입니다. '+S.CHILD_NATURE_EL[S.mod(R.dayEl+1,5)]+'</p>'+
    (cc?'<h3>아이의 결</h3><p>아이의 사주는 '+gzP(cc.R.dStem,cc.R.dBranch)+'일주입니다. '+S.CHILD_NATURE_EL[cc.R.dayEl]+'</p>':'')+
    '<h3>가족 안에서 이 사주가 맡는 것</h3><p>이 사주는 가족 안에서 <b>'+grpC(c.topGrp).name+'</b>의 자리를 맡기 쉽습니다. '+grpC(c.topGrp).keys+'이 가족 사이에서 먼저 요구되는 사람이라는 뜻입니다. 그래서 가족의 일이 생기면 이 사람에게 먼저 연락이 옵니다.</p>'+
    '<h3>가족과의 거리</h3><p>이 사주는 가까운 사람에게 다정하지만 문을 여는 데 시간이 걸립니다. '+brC(R.dBranch).family+'</p>',{spread:true}));
  // 임신·자녀 (context)
  var preg=(B.input.ctx&&B.input.ctx.kid)==='plan'||(B.input.ctx&&B.input.ctx.kid)==='none';
  if(preg){
    var x={w:R.count[4],f:R.count[1]};
    var kidList=(window.SJ_CHILD&&window.SJ_CHILD.list)?window.SJ_CHILD.list(R,B.input):[];
    var kidTbl='';
    if(kidList.length){
      kidTbl='<table><tr><th>해</th><th>띠 · 글자</th><th>이 해에 열리는 운</th><th>아이 기질</th></tr>';
      kidList.forEach(function(o){
        var L=window.SJ_CHILD.luckReport(R,o.y);
        kidTbl+='<tr><td class="k"><b>'+o.y+'</b></td><td>'+o.info.animal+'띠<br>'+o.info.gz+'</td><td>'+L.primary+(L.second!==L.primary?'<br>'+L.second:'')+'</td><td style="font-size:11.5px">'+window.SJ_CHILD.kidShort(o.y)+'</td></tr>';
      });
      kidTbl+='</table>';
    }
    push(page('07 / FAMILY',secLabel('07','PREGNANCY · 임신 준비')+'<h1>아이를 맞는<br><span class="accent">때와 띠</span></h1>'+
      '<p class="lead">이 사주는 화(火) '+x.f+' · 수(水) '+x.w+'의 구조입니다. '+(x.f>=x.w+2?'열이 먼저 오르는 사주라 <b>몸을 식히는 시간</b>이 중요합니다.':(x.w>=x.f+2?'물이 강해 몸이 차기 쉬운 사주라 <b>몸을 데우는 시간</b>이 중요합니다.':'물과 불이 고른 편이라 계절에 따라 흔들립니다.'))+'</p>'+
      '<h3>아이가 들어오는 해 — 띠와 열리는 운</h3>'+
      (kidTbl||'<p>앞으로 6년 안에는 자녀의 문이 뚜렷하게 서는 해가 없습니다. 이때는 몸과 생활의 조건을 먼저 세우는 쪽이 맞습니다.</p>')+
      '<p>같은 부모 밑에서도 해의 글자가 아이의 타고난 기질과 부모에게 열리는 운을 정합니다. 해마다 띠를 풀어 쓴 전체 내용은 임신·자녀 탭의 <b>임신운</b>에서 볼 수 있습니다.</p>'+
      pregWindow(R,c)+
      '<h3>명리와 의학의 경계</h3><p>사주는 몸의 리듬과 시기를 보여줄 뿐 임신 가능성이나 건강을 진단하지 않습니다. 실제 계획은 산부인과 상담과 검사 결과를 먼저 두세요.</p>'+
      callout('준비의 순서','<p>아이가 들어오는 해의 띠를 가족이 같이 확인 → 비워둘 달은 일정을 비우기 → 배우자와 역할 하나씩 나누기. 특히 이 사주는 <b>혼자 다 감당하려는 습관</b>이 있어, 한 가지는 반드시 배우자에게 맡기세요.</p>'),{spread:true}));
  } else {
    push(page('07 / FAMILY',secLabel('07','CHILD · 자녀와의 관계')+'<h1>아이와의<br><span class="accent">거리</span></h1>'+
      '<p class="lead">'+(cc?'아이의 일주는 '+gzP(cc.R.dStem,cc.R.dBranch)+'입니다. ':'')+'이 사주는 아이에게 <b>'+S.EL_PERSON[R.dayEl]+'</b> 같은 인상을 줍니다.</p>'+
      '<h3>아이에게 해야 할 말</h3><ul><li>“너는 네 속도로 자라도 괜찮아.”</li><li>“오늘 끝까지 해본 것이 제일 좋았어.”</li><li>“네가 말해줘서 고마워.”</li></ul>'+
      '<h3>조심할 것</h3><p>이 사주는 '+S.GOD_KEY[c.topGodInGrp]+'이 강해 아이를 가르치려는 마음이 앞섭니다. 가르침이 길어지면 아이는 닫힙니다. <b>질문 하나</b>로 끝내세요.</p>'+
      '<h3>부부의 역할</h3><p>역할을 반으로 나누되, 한 달에 한 번은 서로 바꿔보세요. 아이가 두 사람을 다르게 보지 않습니다.</p>',{spread:true}));
  }
  push(page('07 / FAMILY',secLabel('07','FAMILY · 가족의 시간')+'<h1>가족의<br><span class="accent">10년</span></h1>'+
    '<p class="lead">가족의 흐름도 대운을 탑니다. 이 사주는 아래 구간에서 가족의 역할이 달라집니다.</p>'+
    '<table><colgroup><col style="width:14%"><col style="width:24%"><col></colgroup><tr><th>나이</th><th>기운</th><th>가족의 결</th></tr>'+
    (function(){var h='';R.daeun.forEach(function(d){var g=S.tenGod(R.dStem,d.idx%10),grp=S.GOD_GROUP[g];
      var note=((S.DAEUN10||{})[g]||{}).family||{'인성':'부모·자녀와의 정이 깊어지고 돌봄이 늘어납니다.','관성':'가족의 책임과 역할이 무거워집니다.','식상':'자녀가 자기 색을 드러내고, 부모는 기다리는 법을 배웁니다.','재성':'살림의 현실(돈·집)이 중심이 됩니다.','비겁':'가족 안에서 각자의 자리를 확인하는 시기입니다.'}[grp];
      h+='<tr><td class="k">'+d.from+'~'+d.to+'</td><td><span class="tw">'+g+'</span></td><td style="font-size:12px">'+note+'</td></tr>';});return h;})()+'</table>'+
    '<p>가족은 <b>역할</b>로 유지되고 <b>감정</b>으로 깊어집니다. 이 사주는 역할을 잘하지만 감정을 말로 옮기는 데 서툽니다. 한 달에 한 번, 가족에게 고마운 일을 한 가지씩 말해보세요.</p>',{spread:true}));
}

/* ---------------- 10장 건강 ---------------- */
function healthPages(){
  chapter('health','08','건강과 체질','체질·계절·처방');
  var R=B.R,c=B.c;
  push(page('08 / HEALTH',secLabel('08','HEALTH · 건강')+'<h1>몸의<br><span class="accent">체질</span></h1>'+
    '<p class="lead">몸은 거짓말을 하지 않습니다. 다만 늘 조용히 말하다가, 어느 날 크게 말합니다. 이 장은 그 조용한 신호를 먼저 읽는 법입니다.</p>'+
    '<p>이 사주의 중심 글자는 '+stemS(R.dStem)+S.josaP(S.STEM_KO[R.dStem],'이가')+'고, 가장 적은 기운은 '+elK(c.leastI)+'입니다. 그 기운이 비면 '+S.EL_DEEP[c.leastI].organ+' 쪽이 먼저 예민해지고, '+S.EL_DEEP[c.leastI].part+'에서 신호가 옵니다.</p>'+
    '<table><tr><th>오행</th><th>장부</th><th>먼저 신호가 오는 곳</th></tr>'+
    '<tr><td class="k">'+elK(c.leastI)+'</td><td>'+S.EL_DEEP[c.leastI].organ+'</td><td>'+S.EL_DEEP[c.leastI].part+'</td></tr>'+
    '<tr><td class="k">'+elK(c.mostI)+'</td><td>'+S.EL_DEEP[c.mostI].organ+'</td><td>'+S.EL_DEEP[c.mostI].part+' (넘치는 쪽)</td></tr></table>'+
    '<h3>체질의 결</h3><p>이 사주는 '+elK(R.dayEl)+'이 바탕이라, '+EL_CITE[R.dayEl].over+'. 그래서 '+S.EL_DEEP[R.dayEl].part+' 쪽이 가장 먼저 신호를 보냅니다.</p>'+
    '<p>'+S.SEASON_RHYTHM[c.leastI][0]+'에 몸이 먼저 반응합니다. 그 계절에는 일정을 20% 먼저 비워두세요.</p>',{spread:true}));
  push(page('08 / HEALTH',secLabel('08','HEALTH · 건강 2')+'<h1>계절과<br><span class="accent">몸의 달력</span></h1>'+
    '<p class="lead">오행의 계절은 몸의 계절이기도 합니다. 이 사주는 아래 시기에 먼저 피로가 옵니다.</p>'+
    '<table><tr><th>계절</th><th>몸의 결</th><th>이 사주에게</th></tr>'+
    '<tr><td class="k">봄 2~4월</td><td>간·눈·근육</td><td>'+(c.leastI===0?'가장 조심할 계절 — 결단이 늦고 눈이 피로합니다':'새 일을 시작하기 좋은 계절')+'</td></tr>'+
    '<tr><td class="k">여름 5~7월</td><td>심장·수면·혈압</td><td>'+(c.leastI===1?'가장 조심할 계절 — 잠이 얕고 얼굴이 붉어집니다':'열을 식히는 습관이 필요합니다')+'</td></tr>'+
    '<tr><td class="k">환절기 8~9월</td><td>소화·피부</td><td>'+(c.leastI===2?'가장 조심할 계절 — 소화와 피부가 예민해집니다':'식사 시간을 고정하세요')+'</td></tr>'+
    '<tr><td class="k">가을 10~11월</td><td>코·기관지·피부</td><td>'+(c.leastI===3?'가장 조심할 계절 — 기관지가 건조해집니다':'정리와 결단에 좋은 계절')+'</td></tr>'+
    '<tr><td class="k">겨울 12~1월</td><td>허리·골반·방광</td><td>'+(c.leastI===4?'가장 조심할 계절 — 허리와 손발이 시립니다':'몸을 데우고 안으로 모으는 계절')+'</td></tr></table>'+
    '<p>'+S.SEASON_RHYTHM[c.leastI][0]+'에 몸이 먼저 반응하고, 그 계절에는 일정을 20% 먼저 비워두세요. 색·음식·공간까지 묶은 처방은 <b>19장</b>에 한 번만 적어 두었습니다.</p>'+
    callout('한 줄','<p>이 사주의 몸은 <b>'+S.EL_DEEP[c.leastI].part+'</b>에서 먼저 신호를 보냅니다. 그 부위가 불편하면 다른 것을 미루고 잠부터 챙기세요.</p>')+
    '<p class="note">※ 본 장은 사주 상징을 생활 습관으로 옮긴 참고 내용입니다. 진단과 치료는 의료기관의 몫입니다.</p>',{spread:true}));

}

B.coreSections=[summaryPage,introPage,tocPages,personalityPages,relationPages,moneyPages,docuPages,careerPages,lovePages,familyPages,healthPages,chartPage,relationPage,elPage,godPage,salsPage,strengthPage,pillarPages,pillarRepeatPage];

/* ---------------- 모바일 가독성 : A4 한 장에 맞춰 본문 크기 미세 조정 ---------------- */
function fitPages(host){
  if(!host) return;
  /* v101 · PDF(.pdf-shot)와 같은 조판 규칙으로 재고 줄인다.
     예전에는 폰 화면 규칙(표 글씨 13.5px·좁은 칸 여백)으로 재어서, 표가 있는 지면이
     PDF에서는 더 커져 지면 아래가 잘렸다. 재는 동안만 .pdf-shot을 붙였다 뗀다. */
  var _ownPdf=!host.classList.contains('pdf-shot');
  if(_ownPdf) host.classList.add('pdf-shot');
  try{ fitPagesInner(host); }
  finally{ if(_ownPdf) host.classList.remove('pdf-shot'); }
}
function fitPagesInner(host){
  var pages=host.querySelectorAll('.pg');
  for(var i=0;i<pages.length;i++){
    var p=pages[i];
    if(p.classList.contains('cover')) continue;
    /* 폰에서 미리보기·인쇄해도 A4 조판이 같아지도록, 잠깐 인쇄 지면(210mm × 295mm)으로 재어 본다 */
    p.style.width='210mm';p.style.height='295mm';p.style.maxHeight='295mm';p.style.minHeight='295mm';
    /* 인쇄·PDF 지면과 같은 여백으로 재어야 폰 미리보기 여백(20px 18px) 때문에 글씨를 과하게 키우지 않는다 */
    p.style.padding='14mm 14.5mm 11mm';
    p.style.removeProperty('--fs');
    var bd=p.querySelector('.pg-bd');
    /* scrollHeight는 flex 안에서 늘어난 높이를 반영하지 못하므로, 마지막 자식의 아래끝으로 넘침을 잰다 */
    var over=function(){
      if(!bd) return 0;
      var br=bd.getBoundingClientRect(), bottom=0;
      for(var q=0;q<bd.children.length;q++){
        var r=bd.children[q].getBoundingClientRect();
        if(r.height>0 && r.bottom>bottom) bottom=r.bottom;
      }
      return bottom-br.bottom;
    };
    var fs=15.5, guard=0;
    /* v51 · 지면마다 글씨를 키웠다 줄였다 하던 계산을 걷어냈다.
       키우는 단계(17.4px까지)가 있어서 같은 책 안에서 어떤 장은 크고 어떤 장은 작아 보였다.
       이제 본문은 어디서나 15.5px로 같다. 넘치는 지면은 ① 문단·표 여백을 먼저 좁히고(.tight)
       ② 그래도 넘칠 때만 조금씩 줄인다(최대 13.2px). */
    if(bd && over()>1){
      p.classList.add('tight');
      while(over()>1 && fs>15.4 && guard<10){ fs-=0.25; guard++; p.style.setProperty('--fs',fs.toFixed(2)+'px'); }
      guard=0;
      while(over()>1 && fs>13.5 && guard<40){
        fs-=0.25; guard++;
        p.style.setProperty('--fs',fs.toFixed(2)+'px');
      }
      /* v101 · 13.5px에서도 넘치는 지면(표·목록이 많은 장)은 PDF에서 아래가 잘렸다.
         마지막으로 12.1px까지 조금 더 줄여 지면 안에 들어오게 한다(폰 화면은 15.5px 고정). */
      guard=0;
      while(over()>1 && fs>12.1 && guard<12){
        fs-=0.25; guard++;
        p.style.setProperty('--fs',fs.toFixed(2)+'px');
      }
    }
    /* 남는 여백이 지면의 1/4 이하일 때만 문단 사이에 나눠 채운다.
       목차처럼 여백이 크게 남는 지면은 위에서부터 쌓아 사이가 벌어지지 않게 한다. */
    if(bd){
      var kids=[].slice.call(bd.children).filter(function(k){ return k.offsetHeight>0; });
      var last=kids[kids.length-1], used=0;
      for(var ci=0;ci<kids.length;ci++){
        var cs=window.getComputedStyle(kids[ci]);
        used+=kids[ci].offsetHeight+(parseFloat(cs.marginTop)||0)+(parseFloat(cs.marginBottom)||0);
      }
      var slack=bd.clientHeight-used, gaps=Math.max(1,kids.length-1), per=slack/gaps;
      /* 남는 여백을 나눠도 문단 사이가 24px을 넘지 않을 때만 고르게 채운다.
         목차처럼 여백이 크게 남는 지면은 위에서부터 쌓아 사이가 벌어지지 않게 한다. */
      bd.classList.toggle('fill', !!last && slack>0 && per<=24);
    }
    /* 본문이 아무리 줄여도 한 장을 넘으면 잘라내지 않고 클립 영역을 푼다 */
    if(bd && bd.scrollHeight>bd.clientHeight+1) bd.style.overflow='visible';
    else if(bd) bd.style.removeProperty('overflow');
    p.style.removeProperty('width');p.style.removeProperty('height');
    p.style.removeProperty('max-height');p.style.removeProperty('min-height');p.style.removeProperty('padding');
  }
}

/* =====================================================================
   v101 · 여는 두 쪽 — 「당신을 읽는 5줄」·「지금 당신이 반복하는 패턴」
   표지 바로 뒤 2·3쪽. 원국(일간·일주·강약·십성·용신·합충·공망·대운)을
   근거로 한 문장씩만 꺼내, 첫 세 쪽에서 “와, 이거 나네”가 나오게 한다.
   ===================================================================== */
function readerName(){
  var n=String(B.name||'').trim();
  if(!n||n==='고객'||n==='당신') return '당신';
  return esc(n)+' 님';
}
function strengthPick(R){ return R.strength==='강'?'강한 편':(R.strength==='약'?'약한 편':'고른 편'); }

var L5_STEM=[
 '시작한 일은 끝을 봐야 직성이 풀리는 사람',      /* 갑 */
 '돌아가는 길도 택해서 살아남는 사람',            /* 을 */
 '밝아야 나도 주변도 살아나는 사람',             /* 병 */
 '작은 불씨를 오래 지켜 내는 사람',              /* 정 */
 '한 번 자리 잡으면 쉽게 무너지지 않는 사람',     /* 무 */
 '주변을 챙기다 정작 자기 몫이 밀리는 사람',      /* 기 */
 '끊어야 할 때 칼같이 끊는 사람',                /* 경 */
 '기준이 서야 마음이 놓이는 사람',               /* 신 */
 '넓게 받아들이고 크게 흘려보내는 사람',          /* 임 */
 '조용히 스며들어 오래 남는 사람'                /* 계 */
];
var L5_BRANCH=[
 '머릿속에 남에게 안 보여주는 방이 하나 있고, 결정은 거기서 조용히 내려요',        /* 자 */
 '느린 대답은 무관심이 아니라 확인하는 시간이에요',                             /* 축 */
 '몸이 먼저 움직이고, 멈춰 있으면 초조해져요',                                 /* 인 */
 '싫다는 말 대신 살짝 비켜서는 방식으로 선을 그어요',                            /* 묘 */
 '결정을 미루는 동안 머릿속에서 경우의 수를 열 개는 굴려요',                      /* 진 */
 '호불호가 확실해서, 마음이 가면 표정부터 달라져요',                             /* 사 */
 '에너지가 넘칠 때는 주변까지 환해지고, 지칠 때도 급격해요',                      /* 오 */
 '틈틈이 챙겨 두었다가 필요할 때 조용히 꺼내 주는 편이에요',                      /* 미 */
 '생각보다 행동이 빨라서, 말이 결론을 따라가는 편이에요',                         /* 신 */
 '마음에 걸리는 건 그냥 넘기지 못하는 편이에요',                                /* 유 */
 '지키겠다고 정한 것은 남이 뭐라 해도 잘 안 바꿔요',                             /* 술 */
 '넓게 다 받아주면서, 정작 자기 속은 마지막까지 안 열어요'                        /* 해 */
];
var L5_STR={
 '강':'타고난 힘이 세서, 그 힘을 쏟아낼 자리를 정해 두지 못하면 조급함으로 돌아와요',
 '중':'힘은 고른데 저울질이 길어져, 결정이 한 박자 늦는 순간이 있어요',
 '약':'혼자 버티기보다 기댈 곳을 먼저 만들어 두어야 오래 가는 사주예요'
};
var L5_GRP=[
 '내 힘으로 밀고 나가는 기운이 {n}개 — 남에게 기대는 대신, 결정권을 내 손에 두려는 쪽이에요',
 '밖으로 만들어 내보내는 기운이 {n}개 — 안에 담아 두면 답답하고, 꺼내야 숨이 트여요',
 '현실을 숫자로 바꾸는 기운이 {n}개 — 꿈보다 조건과 결과가 눈에 보여야 움직여요',
 '나를 규율하고 자리에 앉히는 기운이 {n}개 — 규칙이 나를 지켜줄 때도, 옥죌 때도 있어요',
 '배우고 품어 두는 기운이 {n}개 — 머릿속에 쌓아 두고 꺼내는 데 오래 걸려요'
];
var L5_GOD={
 '비견':'그 독립심 때문에 도움을 청할 타이밍을 놓쳐요',
 '겁재':'사람과 함께 판을 키우다 계산이 흐려지는 순간이 와요',
 '식신':'편한 쪽으로 흐르면 하던 일이 슬그머니 멈춰요',
 '상관':'말이 결론보다 먼저 나가서, 맞는 말도 상처로 남아요',
 '편재':'들어오는 규모만 보고 나가는 속도를 늦춰요',
 '정재':'안전한 것에 오래 머물다 기회를 놓쳐요',
 '편관':'혼자 안고 버티다 어느 날 몸부터 신호를 보내요',
 '정관':'형식과 자리에 매달려 알맹이를 놓칠 때가 있어요',
 '편인':'생각만 길어지고 실행이 한 박자 늦어요',
 '정인':'확신이 설 때까지 기다리다 시기를 놓쳐요'
};
var L5_HID={
 '관성':'자격을 따고 자리를 맡는 쪽이, 겉모습과 달리 당신의 두 번째 이름이 됩니다',
 '재성':'수입의 두 번째 줄은 그 숨은 돈의 감각에서 열립니다',
 '인성':'자격·문서·배움이 뒤에서 당신을 받쳐 줍니다',
 '식상':'만들어 꺼내는 재능이 숨어 있어서, 결과물을 보여주는 순간 달라집니다',
 '비겁':'결정의 순간에 혼자 버티는 뿌리가 속에 있습니다'
};
var L5_LACK=[
 '새로 시작하고 뻗어 나가는 힘이 비어 있어서, 계획보다 첫걸음이 늦어요',
 '표현하고 드러내는 온기가 비어 있어서, 속은 뜨거운데 밖으로 잘 안 나와요',
 '중심을 잡아 두는 땅이 비어 있어서, 한곳에 오래 머무는 감각이 약해요',
 '기준을 세우고 마무리하는 힘이 비어 있어서, 시작은 많은데 거두는 데가 늦어요',
 '받아들이고 쉬어 가는 힘이 비어 있어서, 쉬지 못하고 마음이 마를 때가 있어요'
];
var L5_YONG=[
 '새 일을 열고 배우는 쪽으로 움직일 때 막힌 것이 풀립니다',
 '밖으로 드러내고 사람 앞에 설 때 숨이 트입니다',
 '생활의 규칙과 자리를 정할 때 마음이 놓입니다',
 '결정을 미루지 않고 끝을 맺는 쪽에 운이 붙습니다',
 '비우고 흘려보내고 쉴 때 다음이 열립니다'
];
var L5_DAEUN={
 '비견':'스스로 결정하고 내 힘으로 서는 10년',
 '겁재':'판이 넓어지고 사람이 늘어나는 10년',
 '식신':'좋아하는 일이 밥이 되는 10년',
 '상관':'재능과 말이 밖으로 나가는 10년',
 '편재':'큰 돈이 도는 판을 보는 10년',
 '정재':'채워 쌓는 쪽에 힘이 실리는 10년',
 '편관':'책임과 압박을 견디며 단단해지는 10년',
 '정관':'자리와 이름이 붙는 10년',
 '편인':'혼자 깊이 파고드는 10년',
 '정인':'배우고 품으며 정리하는 10년'
};
var L5_REL={
 '충':'{a}와 {b}가 <mark class="hl-key">정면으로 부딪히는 자리</mark>예요 — 가까울수록 말이 세지고, 떨어져 있을 때 오히려 사이가 편해져요',
 '형':'{a}·{b}에 <mark class="hl-key">얽힘(형)</mark>이 걸려 있어요 — 맡은 일이 한 번에 끝나지 않고 두 번 정리해야 하는 자리가 되풀이돼요',
 '원진':'{a}와 {b} 사이에 <mark class="hl-key">이유 없이 서운해지는 자리(원진)</mark>가 있어요 — 가까워질수록 말 한마디에 마음이 먼저 식어요',
 '해':'{a}와 {b} 사이에 <mark class="hl-key">말이 오해로 번지는 자리(해)</mark>가 있어요 — 설명할수록 더 꼬일 때가 있어요',
 '파':'{a}와 {b}에 <mark class="hl-key">끊김(파)</mark>이 걸려 있어요 — 하던 일이 끝물에서 끊겨 다시 잇는 일이 반복돼요',
 '동일':'{a}와 {b}에 <mark class="hl-key">같은 글자가 겹쳐</mark> 있어요 — 같은 주제가 두 번, 다른 무대에서 다시 옵니다',
 '삼합':'세 자리가 <mark class="hl-key">한 방향으로 모인 삼합</mark>이에요 — 한번 꽂히면 무섭게 파고드는 힘이 있어요',
 '방합':'세 자리가 <mark class="hl-key">같은 계절로 모인 방합</mark>이에요 — 한쪽으로 쏠리는 힘이 커서 장점과 고집이 함께 커요',
 '육합':'{a}와 {b}가 <mark class="hl-key">서로 묶여 있는 육합</mark>이에요 — 사람을 거칠 때 막힌 일이 풀립니다'
};

var L5_GMPOS={'년주':'태어난 해 자리','월주':'태어난 달 자리','일주':'나의 자리','시주':'태어난 시간 자리'};
var L5_RELW={'충':'부딪힘','형':'얽힘','파':'끊김','해':'어긋남','원진':'서운함','동일':'겹침','육합':'어울림','삼합':'큰 어울림','방합':'한쪽으로 모임'};
function l5GmWords(d){
  var out=[]; d.gmHits.forEach(function(x){ var w=L5_GMPOS[x.pos]||x.pos; if(out.indexOf(w)<0) out.push(w); });
  return out.join('·');
}
function l5SalNames(d){
  var out=[]; d.sals.forEach(function(s){ if(out.indexOf(s.name)<0) out.push(s.name); });
  return out.join('·');
}

/* ---------- 2쪽 · 당신을 읽는 5줄 ---------- */
function l5RepeatSentence(R,d){
  var cnt={}; d.branchRels.forEach(function(r){ cnt[r.type]=(cnt[r.type]||0)+1; });
  var order=['충','형','원진','해','파','동일','삼합','방합','육합'];
  var pick=null;
  for(var i=0;i<order.length&&!pick;i++){ if(cnt[order[i]]) pick=order[i]; }
  var out='';
  if(pick){
    var r=d.branchRels.filter(function(x){return x.type===pick;})[0];
    var tpl=L5_REL[pick]||'';
    out=tpl.replace(/\{a\}/g,POS_SOFT[r.a]||r.a).replace(/\{b\}/g,POS_SOFT[r.b]||r.b)+'.';
  } else {
    out='네 기둥이 서로 부딪히지도 얽히지도 않아요 — 간섭이 적은 대신, 결정의 속도는 스스로 정해야 합니다.';
  }
  if(d.gmHits.length){
    out+=' 그리고 '+l5GmWords(d)+'가 공망(기대보다 비기 쉬운 자리)이에요 — 그 자리의 일은 늦게 채워지는 대신, 한 번 채워지면 오래 남습니다.';
  }
  return out;
}
function fiveLineBody(){
  var R=B.R,c=B.c,d=DD();
  var ORD=['비겁','식상','재성','관성','인성'];
  /* 01 타고난 온도 */
  var t1='<p class="l5-t">'+L5_STEM[R.dStem]+'이에요. 그런데 '+L5_BRANCH[R.dBranch]+' — <mark class="hl-key">'+L5_STR[R.strength]+'</mark>.</p>';
  var e1='근거 · 일간 '+stemS(R.dStem)+' · '+gzP(R.dStem,R.dBranch)+'일주 · 기운은 '+strengthPick(R);
  /* 02 가장 두터운 힘 */
  var tg=c.topGrp, gn=c.grp[tg], tgod=c.topGodInGrp;
  var t2a=L5_GRP[ORD.indexOf(tg)].replace('{n}',String(gn));
  var t2b='그 안에서 가장 센 별은 '+tgod+' — <mark class="hl-key">'+L5_GOD[tgod]+'</mark>.';
  var hg=null, hn=0;
  ['관성','재성','인성','식상','비겁'].forEach(function(k){ var h=(c.hid&&c.hid.grp)?c.hid.grp[k]:0; if(c.grp[k]===0&&h>0&&h>hn){ hg=k; hn=h; } });
  var t2c='';
  if(hg) t2c='그런데 겉에 하나도 없던 '+grpC(hg).name+' '+hn+'개가 속에 숨어 있어요 — '+L5_HID[hg]+'.';
  else {
    var sg=ORD.slice().sort(function(a,b){ return (c.grp[b]-c.grp[a])||(ORD.indexOf(a)-ORD.indexOf(b)); }).filter(function(k){ return k!==tg; })[0];
    t2c='두 번째로 두터운 쪽은 '+grpC(sg).name+'('+grpC(sg).keys+') '+c.grp[sg]+'개 — 이 기운이 뒤를 받쳐요.';
  }
  var t2='<p class="l5-t">'+t2a+'. '+t2b+' '+t2c+'</p>';
  var e2='근거 · 가장 두터운 갈래 '+tg+' '+gn+'개 · 그 안의 별 '+tgod+' '+c.gc[tgod]+'개'+(hg?' · 속에 숨은 '+hg+' '+hn+'개':'');
  /* 03 비어 있는 기운 */
  var leasts=[]; for(var i=0;i<5;i++) if(R.count[i]===R.count[c.leastI]) leasts.push(i);
  var le=leasts[0];
  var leTxt=leasts.map(function(i){ return elK(i); }).join('·');
  var t3='<p class="l5-t">'+(R.count[le]===0?('겉에 '+leTxt+' 한 개도 없어요. '):('가장 얇은 기운은 '+leTxt+' '+R.pct[le].toFixed(1)+'%예요. '))+
    L5_LACK[le]+'. 그래서 이 사주가 채워야 할 기운은 '+elK(c.yongEl)+' — <mark class="hl-key">'+L5_YONG[c.yongEl]+'</mark>.</p>';
  var hy=S.mod(c.yongEl+4,5);
  var e3='근거 · 가장 얇은 기운 '+leTxt+' '+R.pct[le].toFixed(1)+'% · 채울 기운 '+elK(c.yongEl)+' · 받쳐 줄 기운 '+elK(hy);
  /* 04 되풀이되는 자리 */
  var t4='<p class="l5-t">'+l5RepeatSentence(R,d)+'</p>';
  var relWords=d.branchRels.length?d.branchRels.map(function(r){return (L5_RELW[r.type]||r.type)+'('+(POS_SOFT[r.a]||r.a)+'·'+(POS_SOFT[r.b]||r.b)+')';}).join(' · '):'없음';
  var gmW=d.gmHits.length?l5GmWords(d):'없음';
  var salW=d.sals.length?l5SalNames(d):'없음';
  var e4='근거 · 자리 사이 '+relWords+' · 공망 '+(d.gmHits.length?('('+gmW+')'):'없음')+' · 타고난 표시 '+salW;
  /* 05 지금의 10년 */
  var cur=R.daeun[R.curDaeun], nxt=R.daeun[R.curDaeun+1];
  var cg=S.tenGod(R.dStem,cur.idx%10), ng=nxt?S.tenGod(R.dStem,nxt.idx%10):null;
  var t5='<p class="l5-t">지금은 '+cur.from+'~'+cur.to+'세, '+gzP(cur.idx%10,cur.idx%12)+' — <mark class="hl-key">'+(L5_DAEUN[cg]||'')+'</mark>이에요. 지금 '+R.age+'세는 그중 '+(R.age-cur.from+1)+'년 차입니다.'+
    (nxt?(' 다음은 '+nxt.from+'~'+nxt.to+'세 '+gzP(nxt.idx%10,nxt.idx%12)+' — '+(L5_DAEUN[ng]||'')+'으로 이어집니다.'):'')+'</p>';
  var e5='근거 · 지금 '+cur.from+'~'+cur.to+'세 '+gzP(cur.idx%10,cur.idx%12)+' '+cg+(nxt?' · 다음 '+nxt.from+'~'+nxt.to+'세 '+gzP(nxt.idx%10,nxt.idx%12)+' '+ng:'');
  var rows=[
    ['01','타고난 온도',t1,e1],
    ['02','가장 두터운 힘',t2,e2],
    ['03','비어 있는 기운',t3,e3],
    ['04','되풀이되는 자리',t4,e4],
    ['05','지금의 10년',t5,e5]
  ];
  var h='<div class="l5">';
  rows.forEach(function(r){
    h+='<div class="l5-i"><div class="l5-n">'+r[0]+'</div><div class="l5-c"><div class="l5-k">'+r[1]+'</div>'+r[2]+'<div class="l5-e">'+r[3]+'</div></div></div>';
  });
  return h+'</div>';
}
function fiveLinePage(){
  var who=readerName();
  var body=secLabel('00','READING · 먼저 읽는 다섯 줄')+
    '<h1>당신을 읽는 <span class="accent">5줄</span></h1>'+
    '<p class="lead">'+who+'의 여덟 글자에서 가장 먼저 튀어나오는 것만 다섯 문장으로 꺼냈습니다. 하나라도 “어, 이거 나네” 싶은 줄이 있으면 이 책은 제 몫을 다한 셈입니다.</p>'+
    fiveLineBody()+
    '<p class="small l5-note">다섯 줄은 차례로 타고난 결 · 가장 센 힘 · 채울 기운 · 되풀이되는 자리 · 지금의 10년입니다. 12장(여덟 글자)·14장(기운의 결)·16장(필요한 기운)·2장(성격)·9장(평생 10년)에서 같은 근거를 더 자세히 풉니다.</p>';
  push(page('BEFORE READING · 5 LINES',body,{spread:true}));
}

/* ---------- 3쪽 · 지금 당신이 반복하는 패턴 (관계 / 돈·일 / 감정) ---------- */
function patRelation(R,c,d){
  var tg=c.topGodInGrp;
  var PAT={
   '비견':'편한 사이라고 속을 다 털어놓기보다, 내 자리를 존중받아야 마음이 열려요 — 무시당했다고 느끼면 말없이 멀어져요.',
   '겁재':'사람이 많아질수록 힘이 나요 — 다만 함께한 일에서 몫이 흐려지면 그때부터 마음이 식어요.',
   '식신':'한없이 챙겨 주고 편하게 해 주다가도, 그게 당연해지면 말없이 거리를 둬요.',
   '상관':'처음엔 상대 기분을 다 맞춰 주다가도, 선이 넘어가면 그 자리에서 말로 끝내는 편이에요.',
   '편재':'사람을 만나는 속도가 빠르고, 조건이 맞지 않으면 미련 없이 정리해요.',
   '정재':'관계도 천천히 확인하고 오래 가는 쪽 — 조건을 먼저 재 보느라 마음을 늦게 보여줘요.',
   '편관':'부딪히는 상대에게 오히려 끌리고, 편안한 사람에게는 예의만 유지하는 편이에요.',
   '정관':'예의와 선을 분명히 해서, 선을 넘은 사람과는 조용히 멀어져요.',
   '편인':'한 번 여운이 남으면 오래 생각하게 돼요 — 사람을 볼 때 겉보다 속을 오래 살펴요.',
   '정인':'먼저 다가가기보다 상대가 다가오기를 기다리다, 마음을 다 안다고 여기고 말을 아껴요.'
  };
  var pat=PAT[tg]||PAT['비견'];
  var s2='';
  var salOf=function(k){ return d.sals.filter(function(s){ return s.key===k; })[0]||null; };
  var hw=salOf('hwagae'), dh=salOf('dohwa');
  if(hw) s2='화개가 '+(POS_POS[hw.pos]||hw.pos)+'에 붙어 있어서, 사람들 틈에서도 한 발 물러나 혼자 숨을 돌릴 시간이 꼭 필요해요.';
  else if(c.grp['비겁']===0) s2='겉에 “내 편” 기운이 0개예요 — 곁에 사람이 있어도 속을 다 나눠주기까지 오래 걸려요.';
  else if(c.grp['인성']>=3) s2='혼자 정리할 시간이 없으면 예민해져서, 곁에 사람이 있어도 속은 따로 문을 닫아요.';
  else if(c.grp['식상']>=3) s2='표현의 기운이 두터워서, 기분이 오르면 말이 먼저 나가고 곧 후회해요.';
  else if(c.grp['재성']>=3) s2='현실의 기운이 두터워서, 사람을 볼 때 조건과 셈이 먼저 나와요.';
  else if(c.grp['관성']>=3) s2='자리와 규칙의 기운이 두터워서, 관계에서도 예의와 선을 분명히 하는 편이에요.';
  else if(dh) s2='도화가 '+(POS_POS[dh.pos]||dh.pos)+'에 붙어 있어 사람이 먼저 다가오는데, 그 호감을 인연으로 바꾸는 데는 서툴러요.';
  else if(c.grp['비겁']>=2) s2='“내 편” 기운이 '+c.grp['비겁']+'개라, 맞춰 주기만 하는 관계에서는 숨이 막혀요.';
  else s2='표현보다 시간으로 마음을 확인하는 편이라, 연락이 뜸한 사람을 먼저 멀어졌다고 느껴요.';
  var cnt={}; d.branchRels.forEach(function(r){ cnt[r.type]=(cnt[r.type]||0)+1; });
  var relW=Object.keys(cnt).map(function(k){ return (L5_RELW[k]||k)+' '+cnt[k]; }).join('·');
  var basis=['일주 '+gzP(R.dStem,R.dBranch), '가장 두터운 쪽 '+c.topGrp+' '+c.grp[c.topGrp]+'개('+tg+' '+c.gc[tg]+'개)'];
  if(c.grp['비겁']===0) basis.push('내 편 기운 0개');
  if(relW) basis.push(relW);
  if(d.gmHits.length) basis.push('공망 '+l5GmWords(d));
  if(d.sals.length) basis.push('표시 '+l5SalNames(d));
  return {pat:pat+' '+s2, basis:basis.join(' · ')};
}
function patMoney(R,c,d){
  var pat='', why='';
  var je=c.gc['정재']||0, py=c.gc['편재']||0, jae=(c.grp['재성']||0);
  var hj=(c.hid&&c.hid.grp)?(c.hid.grp['재성']||0):0;
  if(jae===0){
    pat='돈이 없는 게 아니라, 돈의 자리가 겉에 없어요 — 월급·성과로 따라오는 돈보다 내가 만든 것과 자리에서 따라오는 돈이에요.';
    why='재성 0'+(hj>0?'(숨은 '+hj+')':'');
  } else if(jae>=3){
    pat='버는 문도 여러 개지만 새는 문도 여러 개예요 — 특히 사람을 위한 계산에서 손해를 감수하는 순간에 돈이 빠져나가요.';
    why='재성 '+jae+'개(정재 '+je+'·편재 '+py+')';
  } else if(py>=2){
    pat='큰 판을 보고 움직이는 눈이 있어요 — 다만 들어오는 규모만 보고 나가는 속도를 놓치는 순간에 돈이 샙니다.';
    why='편재 '+py+'개';
  } else if(je>=2){
    pat='꾸준히 쌓는 쪽이 몸에 맞아요 — 다만 안전한 곳에 오래 머물다 큰 기회를 놓칠 때가 있어요.';
    why='정재 '+je+'개';
  } else {
    pat='돈의 문은 하나예요 — 재성이 1개라 들어오는 길은 좁지만, 관리 하나만 붙잡으면 새지 않아요.';
    why='재성 1개('+(je?'정재':'편재')+')';
  }
  var s2='';
  if(c.grp['식상']>=2 && jae===0) s2='그리고 표현의 기운이 '+c.grp['식상']+'개라, 만들어 꺼낼 때 값이 붙어요.';
  else if(c.grp['식상']>=2) s2='재능을 밖으로 꺼낼 때 가격이 붙어요 — 묻어 두면 아무도 값을 매기지 못해요.';
  else if(c.grp['인성']>=3) s2='배우고 정리한 것을 값으로 바꾸는 데가 늦어요 — 머릿속에 쌓아 둔 것을 한 번은 꺼내 보여주세요.';
  else if(c.grp['관성']===0&&(c.hid&&c.hid.grp&&c.hid.grp['관성']>0)) s2='겉에는 자리 기운이 없지만 속에 '+c.hid.grp['관성']+'개 숨어 있어서, 자격·계약·직함이 뒤에서 받쳐 줄 때 돈이 커져요.';
  else if(c.grp['비겁']>=2) s2='내 이름을 걸고 하는 일이 맞아요 — 함께하면 판은 커지지만 몫은 글로 남겨야 해요.';
  else s2='기록으로 남기는 습관 하나가 수입의 속도를 바꿔요.';
  var s2b=(jae===0&&hj>0)?('그런데 속에 숨은 돈의 기운이 '+hj+'개 — 한 우물의 결과가 자산으로 붙는 쪽이에요.'):'';
  var cur=R.daeun[R.curDaeun], cg=S.tenGod(R.dStem,cur.idx%10);
  var s3='';
  if(S.GOD_GROUP[cg]==='재성') s3=' 지금은 '+cur.from+'~'+cur.to+'세 — 돈의 흐름이 도는 10년이라, 벌이보다 새는 곳을 먼저 막아야 해요.';
  var cm=null; try{ cm=S.careerMap(R); }catch(e){}
  var basis=['재성 '+jae+'개(정재 '+je+'·편재 '+py+')'+(hj?' · 숨은 재성 '+hj:'')];
  basis.push('식상 '+c.grp['식상']+' · 인성 '+c.grp['인성']+' · 관성 '+c.grp['관성']);
  if(cm&&cm.domain) basis.push('결이 맞는 영역 '+cm.domain);
  return {pat:pat+' '+s2+' '+s2b+s3, basis:basis.join(' · ')};
}
function patEmotion(R,c,d){
  var pat='', why='';
  if(R.strength==='약'){ pat='에너지가 떨어지면 말보다 생각이 먼저 꼬여요 — 결정을 미루다 혼자 밤에 결론을 내려 버리는 패턴이 반복돼요.'; why='기운 약한 편'; }
  else if(R.strength==='강'){ pat='기운이 넘쳐서 답답할 때 말이 세지거나 몸이 먼저 굳어요 — 밖으로 풀 곳을 하나 정해 두지 않으면 잠부터 얕아져요.'; why='기운 강한 편'; }
  else { pat='저울질이 길어 결정을 미뤄 놓고, 그 일로 스스로에게 화가 나요.'; why='기운 고른 편'; }
  var s2=[
    '생각과 계획이 먼저 달려가서, 몸이 못 따라오면 조급해져요.',
    '감정이 얼굴에 먼저 올라와서, 열이 오르면 말이 앞서고 곧 후회해요.',
    '챙길 것이 늘고 남의 일까지 떠안아서, 정작 내 몫이 뒤로 밀려요.',
    '기준이 서지 않으면 불안해서, 남을 재단하는 말이 먼저 나가요.',
    '받아들이느라 속이 무거워지고, 결론을 못 내린 채 밤을 새워요.'
  ][R.dayEl];
  var leasts=[]; for(var i=0;i<5;i++) if(R.count[i]===R.count[c.leastI]) leasts.push(i);
  var leTxt=leasts.map(function(i){ return elK(i); }).join('·');
  var basis=['기운은 '+strengthPick(R)+' · 일간 '+stemS(R.dStem), '가장 얇은 기운 '+leTxt+' '+R.pct[c.leastI].toFixed(1)+'%'];
  if(S.GOD_GROUP[c.topGodInGrp]==='인성') basis.push('숨 고르는 방식 — 혼자 정리');
  return {pat:pat+' '+s2, basis:basis.join(' · ')};
}
function patternPage(){
  var R=B.R,c=B.c,d=DD();
  var cards=[
    ['관계','RELATIONSHIP',patRelation(R,c,d)],
    ['돈·일','WORK & MONEY',patMoney(R,c,d)],
    ['감정','EMOTION',patEmotion(R,c,d)]
  ];
  var h='<div class="pat">';
  cards.forEach(function(k,i){
    h+='<div class="pat-c"><div class="pat-h"><span class="pat-no">0'+(i+1)+'</span><span class="pat-k">'+k[0]+'</span><span class="pat-en">'+k[1]+'</span></div>'+
      '<p class="pat-t">'+k[2].pat+'</p>'+
      '<div class="pat-e"><b>사주 근거</b> '+k[2].basis+'</div></div>';
  });
  h+='</div>';
  var body=secLabel('00','READING · 반복하는 세 장면')+
    '<h1>지금 당신이 <span class="accent">반복하는 패턴</span></h1>'+
    '<p class="lead">같은 장면이 다른 사람에게, 다른 해에 또 나온다면 그건 성격이 아니라 사주의 구조입니다. '+readerName()+'의 여덟 글자에서 나온 관계 · 돈·일 · 감정 — 세 자리만 먼저 짚습니다.</p>'+
    h+
    '<p class="small pat-note">반복되는 장면을 알아차리는 것만으로 절반은 달라집니다. 세부 처방은 3장(관계) · 4~5장(재물과 일) · 8장(건강)에 더 적어 두었습니다.</p>';
  push(page('BEFORE READING · PATTERNS',body,{spread:true}));
}

/* ---------- 장 도입 쪽 — 수묵담채 삽화 + 이름을 부르는 말풍선 한마디 ---------- */
var CH_OPENERS={
 summary:   {img:'ch-intro',     label:'01 / SUMMARY',    say:'{who}, 첫 장은 이 사주의 큰 그림부터 보여드릴게요.'},
 personality:{img:'ch-nature',   label:'02 / PERSONALITY',say:'{who}, 이제 당신이 어떤 사람인지 한 겹씩 열어 볼게요.'},
 relations: {img:'ch-relations', label:'03 / RELATIONS',  say:'{who}, 사람 사이에서 되풀이되는 장면부터 짚어 볼게요.'},
 wealth:    {img:'ch-wealth',    label:'04 / WEALTH',     say:'{who}, 돈이 들어오는 문과 새는 곳을 같이 봅니다.'},
 career:    {img:'ch-career',    label:'05 / CAREER',     say:'{who}, 어떤 자리에서 오래 버틸 수 있는지 찾아볼게요.'},
 love:      {img:'ch-relations', label:'06 / LOVE',       say:'{who}, 좋아할 때의 당신과 오래 가는 방식을 봅니다.'},
 family:    {img:'ch-relations', label:'07 / FAMILY',     say:'{who}, 가족 안에서 맡게 되는 자리를 조용히 살펴볼게요.'},
 daeun:     {img:'ch-daeun',     label:'09 / DAEWOON',    say:'{who}, 이제 10년씩 끊어 볼게요.'},
 sewoon:    {img:'ch-daeun',     label:'10 / SEWOON',     say:'{who}, 앞으로 다섯 해를 한 해씩 펼쳐 볼게요.'},
 calendar:  {img:'ch-newyear',   label:'11 / CALENDAR',   say:'{who}, 2027년 열두 달을 달력처럼 펼쳐드릴게요.'},
 finale:    {img:'ch-spring',    label:'20 / FINALE',     say:'{who}, 이 사주의 봄날이 언제 오는지 마지막으로 정리해 볼게요.'},
 review:    {img:'ch-spring',    label:'21 / REVIEW',     say:'{who}, 이제 읽은 것을 확인하고 책을 덮을 준비를 해요.'}
};
function chapterOpenPage(ch,o){
  var who=readerName();
  var say=o.say.replace(/\{who\}/g,who);
  var body='<figure class="co-art"><img src="./assets/chapter/'+o.img+'.jpg?v=102" alt=""></figure>'+
    '<div class="co-bubble"><span class="co-who">사주봄</span><p>'+say+'</p></div>'+
    '<div class="co-tt"><span class="co-no">'+ch.no+'</span><h1>'+ch.title+'</h1><p class="co-sub">'+ch.sub+'</p></div>';
  return '<section class="pg ch-open"><div class="pg-hd"><span class="l">사주봄 · LIFE SAJU REPORT</span><span class="r">'+o.label+'</span></div>'+
    '<div class="pg-bd ch-open-bd">'+body+'</div>'+
    '<div class="pg-ft"><span>사주봄 · 인생사주 리포트</span><span class="pn">__PN__</span></div></section>';
}
function insertChapterOpeners(){
  var targets=B.chapters.filter(function(ch){ return !!CH_OPENERS[ch.key]; });
  targets.sort(function(a,b){ return b.page-a.page; });
  targets.forEach(function(ch){
    var o=CH_OPENERS[ch.key], oldPage=ch.page;
    B.pages.splice(oldPage-1,0,chapterOpenPage(ch,o));
    B.chapters.forEach(function(c2){ if(c2.page>=oldPage) c2.page++; });
    ch.page=oldPage;   /* 도입 쪽이 그 장의 첫 쪽 */
  });
}

/* ---------------- 목차 5단 그룹 (v102) ---------------- */
var TOC_STAGES=[
  {id:'s1', label:'1단 · 훅과 요약', note:'표지 → 5줄 → 반복 패턴 → 목차·서문 → 총평', keys:['summary']},
  {id:'s2', label:'2단 · 내 인생', note:'성격 → 관계 → 재물 → 직업 → 사랑 → 가족·자녀 → 건강', keys:['personality','relations','wealth','docu','career','love','family','health']},
  {id:'s3', label:'3단 · 시간의 흐름', note:'10년 → 5년 → 2027년 12달, 차례로 줌인', keys:['daeun','sewoon','calendar']},
  {id:'s4', label:'4단 · 심화 · 내 사주 원국 해부', note:'여덟 글자·네 기둥·12운성 — 궁금한 사람만 깊게 파는 보너스 장', keys:['chart','interaction','element','tenGods','stages','yong','year','month','day','hour','pillarRepeat','appendix']},
  {id:'s5', label:'5단 · 마무리', note:'개운 처방 → 봄날 → 맺음말 → 부록', keys:['remedy','finale','review','appendix2']}
];
function tocStageOf(key){
  for(var si=0;si<TOC_STAGES.length;si++){ if(TOC_STAGES[si].keys.indexOf(key)>=0) return si; }
  return TOC_STAGES.length-1;
}

/* ---------------- build ---------------- */
B.build=function(R,input,name){
  B.pages=[];B.chapters=[];B.R=R;B.c=S.chartCtx(R);B.input=input;B.name=name||'고객';
  /* v102 · 5단 흐름: 1단 훅·요약 → 2단 내 인생 → 3단 시간의 흐름 → 4단 심화·원국 해부 → 5단 마무리 */
  B.pages.push(coverPage());
  fiveLinePage();
  patternPage();
  var tocStart=B.pages.length;
  B.pages.push('__TOC1__');B.pages.push('__TOC2__');
  introPage();
  /* 1단 · 훅과 요약 */
  summaryPage();
  /* 2단 · 내 인생 — 제일 궁금한 이야기 먼저 */
  personalityPages();relationPages();moneyPages();docuPages();careerPages();lovePages();familyPages();healthPages();
  /* 3단 · 시간의 흐름 — 대운(10년) → 향후 5년 → 2027년 12달 */
  if(window.BOOKM&&window.BOOKM.sections) window.BOOKM.sections();
  /* 4단 · 심화 · 내 사주 원국 해부 — 07-1~4 네 기둥은 이 뒤로 이동 */
  chartPage();relationPage();elPage();godPage();salsPage();strengthPage();pillarPages();pillarRepeatPage();
  if(window.BOOKM&&window.BOOKM.deepStage) window.BOOKM.deepStage();
  /* 5단 · 마무리 — 개운 처방 → 봄날 → 맺음말 → 부록 */
  if(window.BOOKM&&window.BOOKM.closing) window.BOOKM.closing();
  insertChapterOpeners();
  var html=B.pages.join('');
  var total=B.pages.length;
  html=html.replace('__TOT__',String(total));
  /* 목차 — 1~5단 소그룹 라벨과 함께, 줄을 누르면 그 장으로 이동 */
  var rows=B.chapters.map(function(ch){
    return {st:tocStageOf(ch.key), key:ch.key,
      html:'<div class="toc-r" data-goto="'+ch.page+'" role="link" tabindex="0"><span class="n">'+ch.no+'</span><span class="t">'+ch.title+'</span><span class="d"></span><span class="p">'+n2(ch.page)+'</span></div>'};
  });
  function grpHead(si){
    var g=TOC_STAGES[si];
    return '<div class="toc-grp"><b>'+g.label+'</b><span>'+g.note+'</span></div>';
  }
  function rowsHtml(list, startStage, endStage){
    var out='', last=-1;
    list.forEach(function(r){
      if(r.st>=startStage && r.st<=endStage){
        if(r.st!==last){ out+=grpHead(r.st); last=r.st; }
        out+=r.html;
      }
    });
    return out;
  }
  /* 1쪽 = 1~3단, 2쪽 = 4~5단 (단 경계에서 나눈다) */
  var t1=page('CONTENTS 01','<div class="sec-label"><span>00</span>목차 · CONTENTS</div>'+tocIntro()+'<div class="toc-list">'+rowsHtml(rows,0,2)+'</div>',{spread:true});
  var t2=page('CONTENTS 02','<div class="sec-label"><span>00</span>목차 · CONTENTS</div><h2 class="toc-more">목차 이어서</h2><div class="toc-list">'+rowsHtml(rows,3,TOC_STAGES.length-1)+'</div>',{spread:true});
  var _KN=['없음','한','두','세','네','다섯','여섯','일곱','여덟','아홉','열','열한','열두','열세','열네','열다섯','열여섯','열일곱','열여덟','열아홉','스무','스물한','스물두','스물세','스물네','스물다섯','스물여섯','스물일곱','스물여덟','스물아홉','서른'];
  html=html.replace('__TOC1__',t1).replace('__TOC2__',t2).replace(/__CHCNT__/g,String(_KN[B.chapters.length]||B.chapters.length));
  /* 각 지면에 목차 이동용 앵커 id 부여 (순서 = B.pages 순서) */
  var pi=0;
  html=html.replace(/<section class="pg/g,function(m){ pi++; return '<section id="book-p'+pi+'" class="pg'; });
  /* 쪽번호 — 표지 다음부터 순서대로 */
  var pn=1;
  html=html.replace(/<span class="pn">[^<]*<\/span>/g,function(){ pn++; return '<span class="pn">'+n2(pn)+' / '+total+'</span>'; });
  if(S.fixPost) html=S.fixPost(html);
  html=markKeyCallouts(html);
  /* 이름이 비어 '고객'·'당신'으로 부르는 경우 ' 님'이 겹치지 않게 */
  html=html.replace(/(<b[^>]*>)?(고객|당신)(<\/b>)?\s*님/g,function(m,a,nm,b){ return (a||'')+nm+(b||''); });
  return {html:html,pages:total};
};
B.fit=fitPages;
/* book-more.js가 같은 재료를 쓴다 */
B.brC=brC; B.godC=godC; B.grpC=grpC; B.EL_CITE=EL_CITE; B.STR_CITE=STR_CITE; B.BR_BODY=BR_BODY;
})();
