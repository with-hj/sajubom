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
   '<p>읽는 순서는 이렇습니다. <b>1장 총평</b>에서 이 사람의 요약을 먼저 보고, <b>2장부터 5장</b>은 여덟 글자·다섯 기운·시기별 네 기둥·12운성을 한눈에 보는 내 사주 원국입니다. <b>6장부터 12장</b>까지는 성격·관계·재물·직업·사랑·가족·건강이고, <b>13장부터 15장</b>은 시간의 지도(평생 10년 → 향후 5년 → 2027년 12개월)입니다. <b>16장부터 19장</b>은 개운 처방과 봄날, 30일 실천 가이드입니다. 급하면 <b>13장(평생의 10년 지도)</b>과 <b>15장(2027년 12개월)</b>부터 펼치셔도 좋습니다.</p>'+
   '<p>읽는 동안 세 가지 질문을 마음에 두시면 좋습니다. “나는 어떤 조건에서 힘이 나는가”, “나는 어떤 상황에서 먼저 지치는가”, “지금 내가 미루고 있는 결정은 무엇인가”. 이 책의 모든 장은 이 세 질문에 서로 다른 각도에서 답하는 글입니다. 그래서 한 번에 다 읽지 않아도 괜찮습니다.</p>'+
   callout('이 책을 읽는 방법','<p>여기 적힌 문장은 정답이 아니라 <b>질문</b>입니다. “내가 왜 이 자리에서 지치는지”, “왜 같은 관계를 반복하는지”에 대한 하나의 설명으로 읽어주세요. 맞지 않는 문장은 넘기시면 됩니다. 마음에 걸리는 장부터 펼치는 것이 가장 좋은 읽기입니다.</p>')+
   '<p class="small">※ 본 책자는 사주명리 상징을 생활의 언어로 옮긴 참고 해석입니다. 의학적 진단, 법률·투자 판단을 대신하지 않습니다.</p>';
  push(page('PROLOGUE',body,{spread:true}));
}

/* ---------------- 목차 ---------------- */
/* 목차 위에는 제목 대신 한 줄 안내만 — ‘이 책의 지도’ 같은 큰 제목은 두지 않는다 */
function tocIntro(){
  return '<p class="toc-lede">__CHCNT__ 개의 장이 네 부분으로 이어집니다. 관심 있는 장부터 펼쳐 보세요.</p>';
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

/* ---------------- 1단 · 내 사주 원국 (v105 · 심화 4장 압축 이전) ----------------
   기존 12~18(11개)을 4개로 압축해 ‘01 총평’ 바로 뒤로 올렸다.
   02 여덟 글자 · 네 자리의 관계   — 템플릿 A : 4×2 글자 블록 + 관계 뱃지
   03 다섯 기운 · 기운의 결        — 템플릿 B : 가로 막대 그래프 + 5칸 미니 카드
   04 시기별 네 기둥               — 템플릿 C : 점-선 인생 타임라인 (4쪽 → 1쪽)
   05 12운성 · 내 네 자리 현대어   — 템플릿 D : 2×2 에너지 카드
   기존 16 ‘필요한 기운’은 뒤 ‘개운 처방’과 겹쳐 삭제. */
var GM_ANIMAL=['쥐','소','호랑이','토끼','용','뱀','말','양','원숭이','닭','개','돼지'];
var P8_ELCLS=['e-mok','e-hwa','e-to','e-geum','e-su'];
var P8_DEFS=[['년주','0~15세'],['월주','16~30세'],['일주','31~45세'],['시주','46세 이후']];
var STEM_REL_SHORT={
 '천간합':'두 자리의 일이 한 덩어리로 움직입니다',
 '천간충':'겉으로 드러나는 태도와 속의 계산이 어긋나 보입니다',
 '동일':'같은 글자가 두 자리에 나란히 서 있어, 같은 성향이 두 번 드러납니다'
};
function p8Cat(type){
  if(type==='육합'||type==='삼합'||type==='방합'||type==='천간합'||type==='동일') return 'good';
  if(type==='충'||type==='형'||type==='파'||type==='해'||type==='원진'||type==='천간충') return 'clash';
  return '';
}
function p8Cell(god,han,ko,el){
  return '<div class="p8-b '+P8_ELCLS[el]+'"><span class="p8-g">'+god+'</span><b class="p8-han">'+han+'</b><span class="p8-ko">'+ko+'</span><span class="p8-el">'+S.EL_KO[el]+'</span></div>';
}
function eightRelPage(){
  var R=B.R,c=B.c,d=S.deep(R);
  var h='<div class="p8">';
  P8_DEFS.forEach(function(df,i){
    var p=d.pillars[i];
    h+='<div class="p8-col'+(i===2?' p8-me':'')+'">'+
       '<div class="p8-hd"><b>'+df[0]+'</b><span>'+df[1]+'</span></div>';
    if(p.ix==null){
      h+='<div class="p8-miss"><b>—</b><span>시간을 몰라 비워 둡니다</span></div>';
    } else {
      h+=p8Cell(i===2?'일간':p.sGod, S.STEM_HAN[p.stem], S.STEM_KO[p.stem], p.sEl);
      h+=p8Cell(p.bGod, S.BR_HAN[p.branch], S.BR_KO[p.branch], p.bEl);
    }
    h+='</div>';
  });
  h+='</div>';
  h+='<p class="p8-sum">여덟 글자 <b>'+S.eightChars(R)+'</b> — 나를 대표하는 중심 글자는 <b>'+stemS(R.dStem)+'</b>, 그 아래 <b>'+brS(R.dBranch)+'</b>'+(R.hasTime?'가 내가 앉는 자리이자 배우자 자리입니다.':'가 내가 앉는 자리이자 배우자 자리이고, 태어난 시각을 몰라 시주는 비워 두었습니다.')+'</p>';

  var good=[],clash=[];
  d.branchRels.forEach(function(r){
    var isGood=p8Cat(r.type)==='good';
    var it='<li><span class="p8-tag '+(isGood?'t-good':'t-clash')+'">'+r.type+'</span><span class="p8-pair">'+(POS_SOFT[r.a]||r.a)+' '+S.BR_KO[r.aBr]+' × '+(POS_SOFT[r.b]||r.b)+' '+S.BR_KO[r.bBr]+'</span><span class="p8-mn">'+r.mean+'</span></li>';
    (isGood?good:clash).push(it);
  });
  d.stemRels.forEach(function(r){
    var isGood=p8Cat(r.type)==='good';
    var it='<li><span class="p8-tag '+(isGood?'t-good':'t-clash')+'">'+r.type+'</span><span class="p8-pair">'+r.a+' · '+r.b+' 천간 '+r.pair+'</span><span class="p8-mn">'+(STEM_REL_SHORT[r.type]||r.mean)+'</span></li>';
    (isGood?good:clash).push(it);
  });
  h+='<div class="p8-rels">';
  h+='<div class="p8-rc good"><div class="p8-rh"><span class="p8-badge">어울림</span><span>서로 힘을 보태는 자리</span></div>'+
     (good.length?'<ul>'+good.join('')+'</ul>':'<p class="p8-none">이 사주는 네 자리 사이에 뚜렷한 어울림(합)이 없습니다 — 글자들이 서로 간섭하지 않고 각자 제 몫을 합니다.</p>')+'</div>';
  h+='<div class="p8-rc clash"><div class="p8-rh"><span class="p8-badge">부딪힘</span><span>판이 흔들리는 자리</span></div>'+
     (clash.length?'<ul>'+clash.join('')+'</ul>':'<p class="p8-none">네 자리 사이에 정면으로 부딪히는 자리는 없습니다 — 흐름이 한쪽으로 크게 꺾이지 않는 구조입니다.</p>')+'</div>';

  var gm=d.gmDay, gmHits=d.gmHits.filter(function(x){return x.from==='일주';});
  var gmPair='<b>'+S.BR_KO[gm[0]]+'('+S.BR_HAN[gm[0]]+'·'+GM_ANIMAL[gm[0]]+')·'+S.BR_KO[gm[1]]+'('+S.BR_HAN[gm[1]]+'·'+GM_ANIMAL[gm[1]]+')</b>';
  var gmBody;
  if(gmHits.length){
    gmBody='일주('+S.STEM_KO[R.dStem]+S.BR_KO[R.dBranch]+') 기준 공망은 '+gmPair+' — 내 네 자리 중 <b>'+gmHits.map(function(x){return POS_SOFT[x.pos]||x.pos;}).join(' · ')+'</b>에 걸려 있습니다. 그 자리의 일은 늦게 채워지거나 마음처럼 남지 않기 쉬우니, 한 박자 여유를 두고 확인하세요.';
  } else {
    gmBody='일주('+S.STEM_KO[R.dStem]+S.BR_KO[R.dBranch]+') 기준 공망은 '+gmPair+' — 내 네 자리에는 걸린 곳이 없습니다. 공망은 “없다”가 아니라 기대보다 비기 쉬운 자리라, 그 자리의 약속은 말보다 종이로 한 번 더 확인하면 흔들리지 않습니다.';
  }
  h+='<div class="p8-rc gm"><div class="p8-rh"><span class="p8-badge">공망</span><span>기대보다 비기 쉬운 자리</span></div><p class="p8-gm-t">'+gmBody+'</p></div>';
  h+='</div>';

  var hasChung=d.branchRels.some(function(r){return r.type==='충';});
  var hasGood=d.branchRels.some(function(r){return r.type==='육합'||r.type==='삼합';});
  var useTxt='글자끼리 <b>어울리면 사람을 거치는 일</b>에 힘이 실리고, <b>부딪히면 판을 바꾸는 일</b>에 힘이 실립니다. 그래서 이 사주는 '+
    (hasChung?'큰 결정을 혼자 밀지 말고, 부딪힘이 걸린 자리의 일은 3개월 단위로 나눠 확인해야 합니다.'
     :(hasGood?'중개·소개·동업처럼 사람을 거치는 구조에서 빨라집니다.':'결정의 속도를 스스로 정하는 편이 좋습니다.'));

  var body=secLabel('02','FOUR PILLARS · 여덟 글자의 관계')+
    '<h1>여덟 글자 · <span class="accent">네 자리의 관계</span></h1>'+
    '<p class="lead">여덟 글자는 혼자 있지 않습니다. 위는 하늘 글자(천간), 아래는 땅 글자(지지) — 네 자리가 어디에 앉았고, 서로 어떻게 어울리거나 부딪히는지 한눈에 봅니다.</p>'+
    h+
    '<p class="p8-use"><b>이 관계를 쓰는 법</b> '+useTxt+'</p>'+
    callout('한 줄','<p>어울림과 부딪힘은 좋고 나쁨이 아니라 <b>어느 일에 힘이 실리는지</b>를 알려주는 표시입니다.</p>');
  chapter('eightRel','02','여덟 글자 · 네 자리의 관계','자리 사이의 어울림 · 부딪힘 · 공망');
  push(page('02 / PILLARS',body,{spread:true}));
}

/* 03 · 다섯 기운 · 기운의 결 — 템플릿 B (가로 비율 막대 + 5칸 미니 카드) */
function fiveGodsPage(){
  var R=B.R,c=B.c;
  var GNAME={'비겁':'나·동료','식상':'표현·재능','재성':'돈·현실','관성':'자리·책임','인성':'배움·보호'};
  var FG=[['식상','표현'],['재성','돈'],['관성','자리'],['인성','배움'],['비겁','동료']];
  var h='<div class="fx-bars">';
  for(var i=0;i<5;i++){
    var chips='';
    if(i===c.mostI) chips+='<span class="fx-chip c-most">넉넉</span>';
    if(i===c.leastI) chips+='<span class="fx-chip c-least">얇음</span>';
    if(i===c.yongEl) chips+='<span class="fx-chip c-yong">채울 기운</span>';
    h+='<div class="fx-b'+(i===c.mostI?' on-most':'')+(i===c.leastI?' on-least':'')+'">'+
      '<span class="fx-n"><b>'+S.EL_HAN[i]+'</b> '+S.EL_KO[i]+'</span>'+
      '<span class="fx-track"><i style="width:'+Math.max(2,R.pct[i])+'%;background:'+S.EL_COLOR[i]+'"></i></span>'+
      '<span class="fx-v">'+R.pct[i].toFixed(1)+'%</span>'+
      '<span class="fx-cnt">'+R.count[i]+'개</span>'+
      '<span class="fx-chips">'+chips+'</span>'+
    '</div>';
  }
  h+='</div>';
  h+='<div class="fx-notes">'+
    '<p class="fx-say"><b>가장 두터운 기운 · '+elK(c.mostI)+' '+R.pct[c.mostI].toFixed(1)+'%</b> '+EL_CITE[c.mostI].over+'.</p>'+
    '<p class="fx-say"><b>가장 얇은 기운 · '+elK(c.leastI)+' '+R.pct[c.leastI].toFixed(1)+'%</b> '+EL_CITE[c.leastI].lack+'.</p>'+
  '</div>';
  var ch='<div class="fx-cards">';
  FG.forEach(function(x){
    var k=x[0], n=c.grp[k]||0, hn=(c.hid&&c.hid.grp)?(c.hid.grp[k]||0):0;
    var desc=n>=3?'두터움 — 삶의 중심':(n===0?(hn>0?'숨은 뿌리 '+hn+'개':'의식적으로 채울 자리'):'고른 편');
    ch+='<div class="fx-mc'+(k===c.topGrp?' fx-top':'')+'">'+
      '<span class="fx-ck">'+x[1]+'</span>'+
      '<div class="fx-cg"><b>'+n+'</b><i>개</i></div>'+
      '<span class="fx-ch">겉 '+n+' · 숨은 '+hn+'</span>'+
      '<p>'+desc+'</p></div>';
  });
  ch+='</div>';
  var present=[]; S.GODS.forEach(function(g){ if(c.gc[g]>0) present.push(g+' '+c.gc[g]+'개'); });
  var hidArr=[]; S.GODS.forEach(function(g){ if(c.hid&&c.hid.gc&&c.hid.gc[g]>0) hidArr.push(g+' '+c.hid.gc[g]); });
  var body=secLabel('03','FIVE ELEMENTS · 다섯 기운과 열 가지 별')+
    '<h1>다섯 기운 · <span class="accent">기운의 결</span></h1>'+
    '<p class="lead">여덟 글자를 다섯 기운으로 환산해 무게를 재고, 그 기운이 열 가지 별로 어떤 결을 이루는지 한눈에 봅니다. 합계 '+R.total+'개 중 가장 넉넉한 기운은 '+elS(c.mostI)+' '+R.pct[c.mostI].toFixed(1)+'%, 가장 적은 기운은 '+elS(c.leastI)+' '+R.pct[c.leastI].toFixed(1)+'%입니다.</p>'+
    h+
    '<p class="fx-head">열 가지 별 — 이 사주에 실제로 있는 결</p>'+
    ch+
    '<p>이 사주에서 가장 두꺼운 쪽은 <b>'+GNAME[c.topGrp]+'</b> — '+plainGrp(c.topGrp)+' '+c.grp[c.topGrp]+'개이고, 그 안에서 가장 강한 별은 <b>'+godC(c.topGodInGrp).role+'</b>입니다. 실제로 있는 별은 <b>'+present.join(' · ')+'</b>'+(hidArr.length?', 품고 있는 기운(숨은 별)에는 <b>'+hidArr.join(' · ')+'</b>':'')+'입니다.</p>'+
    '<p>이 사주의 재료는 '+grpC(c.topGrp).keys+'이고, “'+godC(c.topGodInGrp).todo+'”가 습관이 될 때 가장 오래 빛납니다.</p>'+
    callout('이 기운을 쓰는 법','<p>이 사주는 <b>'+godP(c.topGodInGrp)+'</b>이 쓰이는 자리에서 오래 갑니다. 반대로 '+GNAME[c.topGrp]+' 쪽이 무시당하는 자리에 오래 있으면 능력과 별개로 몸이 먼저 지칩니다. 그 감각이 들면 자리를 바꿀 신호로 보세요.</p>');
  chapter('fiveGods','03','다섯 기운 · 기운의 결','오행의 무게와 열 가지 별');
  push(page('03 / FIVE ELEMENTS',body,{spread:true}));
}

/* 04 · 시기별 네 기둥 — 템플릿 C (점-선 인생 타임라인, 4쪽 → 1쪽) */
var REPEAT_NOTE={
  '년주+월주':'집안의 분위기와 사회에 나갈 때의 방식이 같습니다. 그래서 이 사람은 회사에서도 집에서 배운 태도를 그대로 씁니다. 좋게 쓰면 “일관된 사람”, 나쁘게 쓰면 “집에서 하던 방식을 직장에서도 하는 사람”이 됩니다.',
  '월주+일주':'일과 가까운 관계의 경계가 흐려지기 쉽습니다. 일로 만난 사람이 가족처럼 가까워지거나, 가족 같은 사람과 일을 하게 됩니다. 경계를 긋는 연습이 이 사주의 숙제입니다.',
  '일주+시주':'나와 자녀(또는 후배)가 닮습니다. 내가 싫어했던 습관을 아이에게서 발견하게 되고, 반대로 내 장점이 아이에게 그대로 나타납니다. 말년에도 지금의 방식이 그대로 이어집니다.',
  '년주+일주':'어릴 때의 환경이 성격의 바탕에 깔려 있습니다. 집안에서 배운 것이 지금의 선택 기준이 되어, 중요한 순간마다 “어릴 때 그랬던 것처럼” 움직입니다.',
  '월주+시주':'부모에게서 받은 것과 자녀에게 주는 것이 같습니다. 이 사람의 가족은 세대를 건너 같은 주제를 반복합니다. 그 고리를 끊고 싶다면, 지금 한 번 다르게 말해보는 것으로 시작하세요.',
  '년주+시주':'초년과 말년이 같은 결로 돌아옵니다. 젊을 때 미뤄둔 것이 늦게 다시 올라오고, 말년에 그때의 취미나 재능이 다시 살아납니다.',
  '세 자리 이상':'같은 글자가 세 자리 이상 겹치는 사주는 드물고 강합니다. 한 가지 주제가 인생 전체를 관통합니다. 장점은 한 우물을 깊게 판다는 것이고, 약점은 다른 방식으로 사는 법을 늦게 배운다는 것입니다.'
};
function tlSummary(idx,p){
  var g=p.sGod, b=p.branch;
  if(idx===0){
    var keys=grpC(S.GOD_GROUP[g]).keys;
    return '집안에서 '+keys+S.josaP(keys,'을를')+' 다루는 방식을 먼저 배웠고, 그 방식이 지금도 낯선 자리에서 먼저 나옵니다. '+brC(b).persona;
  }
  if(idx===1) return '사회에 처음 나갈 때의 재료가 된 기운은 '+g+' — '+godC(g).work+' 쪽이 이 시기의 일과 맞습니다. '+brC(b).relation;
  if(idx===2) return godC(g).role+'이 겉으로 나오고, '+godC(g).shadow+'이 뒤에서 힘을 씁니다. '+S.SPOUSE[b]+' 유형이 내가 앉는 자리이자 배우자 자리에 앉습니다.';
  return '나이가 들면 '+godP(g)+'이 관심사의 중심으로 올라옵니다. “'+godC(g).todo+'”가 습관이 되면 그 뒤의 10년이 편해집니다. '+brC(b).family;
}
function fourTimesPage(){
  var R=B.R,c=B.c,d=S.deep(R);
  var DEF=[
    {i:0, age:'0~15세', nm:'태어난 해', kw:'뿌리'},
    {i:1, age:'16~30세', nm:'태어난 달', kw:'사회 초년'},
    {i:2, age:'31~45세', nm:'일주', kw:'나와 배우자'},
    {i:3, age:'46세 이후', nm:'태어난 시간', kw:'결실'}
  ];
  var h='<div class="tl">';
  DEF.forEach(function(df){
    var p=d.pillars[df.i];
    h+='<div class="tl-i'+(df.i===2?' tl-me':'')+(p.ix==null?' tl-miss':'')+'"><div class="tl-rail"><span class="tl-dot"></span></div><div class="tl-card">';
    if(p.ix==null){
      h+='<div class="tl-h"><span class="tl-age">'+df.age+'</span><span class="tl-name">'+df.nm+'</span><span class="tl-kw">'+df.kw+'</span><span class="tl-gz">시간 미상</span></div>'+
         '<p class="tl-t">태어난 시각을 몰라 이 자리는 세우지 않습니다. 태어난 시간은 자녀와 말년, 내가 남기는 것 — 시각을 알게 되면 이 칸이 살아나고 말년의 그림이 더 정밀해집니다.</p>';
    } else {
      var rlist=d.branchRels.filter(function(r){return r.a===p.pos||r.b===p.pos;});
      var rels=rlist.map(function(r){ return (POS_SOFT[r.a===p.pos?r.b:r.a]||'다른 자리')+' '+r.type+'('+r.pair+')'; });
      var gmN=d.gmHits.filter(function(x){return x.pos===p.pos;}).length;
      h+='<div class="tl-h"><span class="tl-age">'+df.age+'</span><span class="tl-name">'+df.nm+'</span><span class="tl-kw">'+df.kw+'</span><span class="tl-gz">'+gzP(p.stem,p.branch)+' · '+(df.i===2?'일간':p.sGod)+'</span></div>'+
         '<p class="tl-t">'+tlSummary(df.i,p)+'</p>'+
         ((rels.length||gmN)?'<div class="tl-rel"><b>다른 자리와의 관계</b> '+(rels.length?rels.join(' · '):'뚜렷한 어울림·부딪힘이 없습니다')+(gmN?' · 공망':'')+'</div>':'');
    }
    h+='</div></div>';
  });
  h+='</div>';

  /* 겹치는 기둥이 있으면(예: 일주=시주) 한 상자로 한 번만 짚는다 — 예전 ‘네 기둥이 겹칠 때’ 장을 압축 */
  var cols=[['년주',R.yIdx],['월주',R.mIdx],['일주',R.dIdx],['시주',R.hIdxP]];
  var groups={}; cols.forEach(function(x){ if(x[1]==null) return; (groups[x[1]]=groups[x[1]]||[]).push(x[0]); });
  var reps=[]; for(var k in groups){ if(groups[k].length>1) reps.push({ix:parseInt(k,10),pos:groups[k]}); }
  var repH='';
  if(reps.length){
    reps.sort(function(a,b){ return b.pos.length-a.pos.length; });
    repH='<div class="tl-rep"><b>같은 글자가 두 번 올 때</b><ul>';
    reps.forEach(function(r){
      var note=REPEAT_NOTE[r.pos.join('+')]||(r.pos.length>=3?REPEAT_NOTE['세 자리 이상']:'같은 글자가 겹쳐 그 주제가 삶에서 여러 번 되풀이됩니다.');
      var first=String(note).split('. ')[0]; if(first.charAt(first.length-1)!=='.') first+='.';
      repH+='<li><b>'+r.pos.join(' · ')+' — 모두 '+gzP(r.ix%10,r.ix%12)+'</b> '+first+'</li>';
    });
    repH+='</ul><p>겹침은 흠이 아니라, 같은 주제를 남보다 깊게 이해하는 사람이라는 표시입니다. 같은 장면이 다시 오면 한 번은 일부러 다르게 해보세요.</p></div>';
  }

  var body=secLabel('04','FOUR PILLARS · 시기별 네 기둥')+
    '<h1>시기별 네 기둥</h1>'+
    '<p class="lead">인생을 네 칸으로 나누면 뿌리(0~15세) · 사회 초년(16~30세) · 나와 배우자(31~45세) · 결실(46세 이후)입니다. 네 기둥을 네 시기의 문장으로 압축했습니다.</p>'+
    h+repH+
    callout('네 기둥을 읽는 한 줄','<p><b>태어난 해는 뿌리, 태어난 달은 사회 초년의 재료</b>, 일주는 나와 배우자, 태어난 시간은 결실입니다. 지금 어느 칸에 씨를 뿌리고 있는지가 10년 뒤를 정합니다.</p>');
  chapter('fourTimes','04','시기별 네 기둥','0~15세 뿌리 → 46세 이후 결실');
  push(page('04 / FOUR PILLARS',body,{spread:true}));
}

/* 05 · 12운성 · 내 네 자리 현대어 — 템플릿 D (2×2 에너지 카드) */
var ST12_HAN=['長生','沐浴','冠帶','臨官','帝王','衰','病','死','墓','絶','胎','養'];
var MOD12={
 '장생':{t:'새로 배우고 자라나는 시기', d:'처음은 느리지만 배운 것이 오래 남습니다. 사람을 믿고 배움을 이어가는 힘이 있습니다.'},
 '목욕':{t:'시선과 감성이 살아나는 시기', d:'감정이 먼저 움직이고 사람에게 끌리는 힘이 큽니다. 중심을 잡는 연습이 함께 필요합니다.'},
 '관대':{t:'사람 앞에 서는 힘이 살아나는 시기', d:'사회성이 살아나고, 나를 갖춰 보여주는 일에서 평가받습니다.'},
 '임관':{t:'자리를 맡고 책임이 붙는 시기', d:'책임과 권한이 함께 오고, 조직과 절차 안에서 말의 무게가 생깁니다.'},
 '제왕':{t:'기운이 정점에 오르는 시기', d:'밀어붙이는 힘이 가장 세고, 고집도 함께 커집니다.'},
 '쇠':{t:'경험으로 속도를 늦추고 살피는 시기', d:'한 번 꺾여 본 자리라, 사람을 보는 눈이 먼저 자랍니다.'},
 '병':{t:'예민함이 배려로 바뀌는 시기', d:'기운이 가라앉고 예민해지지만, 남의 아픔을 읽는 마음이 깊어집니다.'},
 '사':{t:'군더더기를 정리하고 결단이 빠른 시기', d:'끝을 맺는 데 망설임이 적고 미련을 빨리 털어냅니다. 다만 차갑게 보일 수 있습니다.'},
 '묘':{t:'에너지를 안으로 모으고 깊어지는 시기', d:'생각이 깊어지고 혼자 있는 시간이 재료가 됩니다.'},
 '절':{t:'끊고 새 판을 여는 시기', d:'변화가 잦지만, 새로 시작하는 힘이 있습니다.'},
 '태':{t:'드러나지 않은 가능성이 자라는 시기', d:'씨앗의 자리라 아직 남이 알아보지 못하지만 가능성이 큽니다.'},
 '양':{t:'받아들이고 돌보는 시기', d:'돌보는 힘이 크고, 자기 몫은 뒤로 미루는 편입니다.'}
};
function stage12ModernPage(){
  var R=B.R,d=S.deep(R);
  var DEF=[
    {i:0, nm:'년주', long:'0~15세', key:'year', sal:['년지']},
    {i:1, nm:'월주', long:'16~30세', key:'month', sal:['월지']},
    {i:2, nm:'일주', long:'나 · 31~45세', key:'day', sal:['일지','일주']},
    {i:3, nm:'시주', long:'46세 이후', key:'hour', sal:['시지']}
  ];
  var ST=S.STAGE12||['장생','목욕','관대','임관','제왕','쇠','병','사','묘','절','태','양'];
  var mine=[];
  var h='<div class="stc-grid">';
  DEF.forEach(function(df){
    var p=d.pillars[df.i];
    if(p.ix==null){
      h+='<div class="stc stc-miss"><div class="stc-h"><span class="stc-pos">'+df.nm+'</span><span class="stc-long">'+df.long+'</span><span class="stc-term">시간 미상</span></div><p class="stc-d">태어난 시각을 몰라 이 자리는 비워 둡니다. 시각을 알게 되면 말년과 자녀·숨은 재능까지 더 정밀해집니다.</p></div>';
      return;
    }
    var st=p.stage, m=MOD12[st]||{t:st,d:''};
    var sals=d.sals.filter(function(x){ return df.sal.indexOf(x.pos)>=0; }).map(function(x){return x.name;});
    mine.push({nm:df.nm, st:st, p:p});
    h+='<div class="stc stc-'+df.key+'"><div class="stc-h"><span class="stc-pos">'+df.nm+'</span><span class="stc-long">'+df.long+'</span><span class="stc-term">'+st+'('+(ST12_HAN[ST.indexOf(st)]||'')+')</span></div>'+
      '<div class="stc-gz">'+gzP(p.stem,p.branch)+' · '+(df.i===2?'일간':p.sGod)+'</div>'+
      '<div class="stc-mod">'+m.t+'</div>'+
      '<p class="stc-d">'+m.d+'</p>'+
      (sals.length?'<div class="stc-sal"><b>타고난 표시</b> '+sals.join(' · ')+'</div>':'')+
      '</div>';
  });
  h+='</div>';
  var order=['제왕','임관','관대','장생','사','쇠','양','태','묘','절','병','목욕'];
  var strongest=null,bv=-1;
  mine.forEach(function(x){ var v=order.length-order.indexOf(x.st); if(v>bv){bv=v;strongest=x;} });
  var mineTxt=mine.map(function(x){return x.nm+' '+x.st;}).join(' · ');
  var repSt={}; mine.forEach(function(x){ (repSt[x.st]=repSt[x.st]||[]).push(x.nm); });
  var dup=null; for(var k in repSt){ if(repSt[k].length>1) dup=repSt[k].join('·'); }
  var sum='내 네 자리의 단계는 <b>'+mineTxt+'</b>입니다.'+(dup?' <b>'+dup+'</b>에 같은 단계가 두 번 나와, 그 성향이 삶에서 두 번 되풀이됩니다.':'')+
    (strongest?' 가장 힘이 센 자리는 <b>'+strongest.nm+' — “'+((MOD12[strongest.st]||{}).t||strongest.st)+'”</b>입니다.':'');
  var ref=ST.map(function(s,i){ return s+(ST12_HAN[i]?'('+ST12_HAN[i]+')':''); }).join(' · ')+' — 기운이 태어나 자라고 잠드는 열두 단계';
  var body=secLabel('05','TWELVE STAGES · 12운성')+
    '<h1>12운성 · <span class="accent">내 네 자리</span> 현대어</h1>'+
    '<p class="lead">사람의 기운은 태어나 자라고, 정점을 찍은 뒤 다시 잠드는 열두 단계를 돕니다. 어려운 한자 이름 대신, 내 네 자리가 지금 어떤 계절을 지나는지 쉬운 말로 적었습니다.</p>'+
    h+
    '<p class="stc-sum">'+sum+'</p>'+
    '<p class="stc-ref"><b>열두 단계 참고</b> '+ref+'</p>';
  chapter('stage12','05','12운성 · 내 네 자리 현대어','내 네 자리가 앉은 열두 단계의 현대어');
  push(page('05 / 12 STAGES',body,{spread:true}));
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
  chapter('personality','06','성격과 기질','겉과 속, 그리고 무기');
  pages.forEach(function(p,i){
    push(page('06 / PERSONALITY',secLabel('06','PERSONALITY · 성격 '+(i+1))+'<h1>'+p.t+'</h1>'+p.body,{spread:true}));
  });
}

/* ---------------- 5장 관계 ---------------- */
function relationPages(){
  chapter('relations','07','관계와 귀인','사람 사이의 방식');
  var R=B.R,c=B.c;
  push(page('07 / RELATIONS',secLabel('07','RELATIONS · 관계')+'<h1>사람 사이에서<br><span class="accent">어떤 사람인가</span></h1>'+
    '<p class="lead">관계는 운이 아니라 습관입니다. 그리고 그 습관은 대부분 어릴 때 배운 방식입니다. 이 장은 이 사람이 사람에게 다가가는 순서를 풉니다.</p>'+
    '<p>이 사주의 대인관계는 <b>'+S.josaRo(grpC(c.topGrp).name)+'</b> 만들어집니다. 이 기운은 '+S.josaRo(grpC(c.topGrp).keys)+' 움직이므로, 사람 사이에서도 이 셋이 기준이 됩니다.</p>'+
    '<table><tr><th>관계</th><th>이 사주가 하는 방식</th></tr>'+
    '<tr><td class="k">처음 만날 때</td><td>'+DM_ALT[R.dStem].first+'</td></tr>'+
    '<tr><td class="k">가까워질 때</td><td>'+brC(R.dBranch).relation+'</td></tr>'+
    '<tr><td class="k">부딪힐 때</td><td>'+S.CONFLICT_BY_EL[R.dayEl]+'</td></tr>'+
    '<tr><td class="k">회복할 때</td><td>'+(S.GOD_GROUP[c.topGodInGrp]==='인성'?'시간을 두고 스스로 정리한 뒤, 조용히 다시 말을 겁니다.':'행동으로 먼저 다가갑니다. 말보다 밥과 일정으로 마음을 보여줍니다.')+'</td></tr></table>'+
    '<h3>이 사주가 사람에게 주는 것</h3><p>'+S.ENV_BY_EL[R.dayEl]+'에서 이 사람은 가장 자연스러워집니다. 사람들은 이 사주 곁에서 <b>자기 속도를 인정받는 느낌</b>을 받습니다.</p>'+
    '<h3>이 사주가 사람에게 바라는 것</h3><p>'+godP(c.topGodInGrp)+'이 <b>당연하게 여겨지는 것</b>입니다. 이 부분이 무시당하면 조용히 거리를 둡니다.</p>',{spread:true}));
  push(page('07 / RELATIONS',secLabel('07','RELATIONS · 관계 2')+'<h1>오래 가는 관계의<br><span class="accent">조건</span></h1>'+
    '<p class="lead">이 사주는 사람이 많은 자리보다 <b>한두 명의 깊은 관계</b>에서 힘을 얻습니다. 일지 '+brS(R.dBranch)+S.josaP(S.BR_KO[R.dBranch],'이가')+' 그 이유를 보여줍니다.</p>'+
    '<ul><li><b>말의 속도</b>가 맞는 사람 — 이 사주는 결론을 서두르는 사람에게 지칩니다.</li>'+
    '<li><b>기억해주는 사람</b> — 사소한 것을 기억했다가 꺼내는 사람에게 마음이 열립니다.</li>'+
    '<li><b>자기 자리가 있는 사람</b> — 이 사주는 상대가 자기 생활을 가진 사람을 편하게 여깁니다.</li></ul>'+
    '<h3>피해야 할 관계</h3><p>'+godC(c.topGodInGrp).love+' 이 패턴은 연애에서도, 친구·동료 사이에서도 반복됩니다.</p>'+
    '<h3>관계를 정리하는 방식</h3><p>이 사주는 싸워서 정리하지 않습니다. 조용히 연락을 줄이고, 상대는 이유를 모릅니다. 정리해야 한다면 <b>한 문장</b>은 남기세요. 그것이 이 사주 자신을 위한 일입니다.</p>',{spread:true}));
  push(page('07 / BENEFACTOR',secLabel('07','BENEFACTOR · 귀인')+'<h1>이 사람을<br><span class="accent">도와주는 사람</span></h1>'+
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
  chapter('wealth','08','재물과 자산','그릇·새는 곳·문서·10년');
  var R=B.R,c=B.c,d=S.deep(R),w=d.docu;
  var jeong=c.gc['정재'],pyeon=c.gc['편재'];
  var jaeWhere=[];
  d.live.forEach(function(p){
    if(S.GOD_GROUP[p.sGod]==='재성') jaeWhere.push(p.pos+' 천간 '+stemS(p.stem)+' '+p.sGod);
    if(S.GOD_GROUP[p.bGod]==='재성') jaeWhere.push(p.pos+' 지지 '+brS(p.branch)+' '+p.bGod);
  });
  var jaeHidTxt=S.hid(R,'재성')?S.hidWhere(R,'재성'):'';
  var cmh=S.careerMap(R).hiddenBlocks||[];
  push(page('08 / WEALTH',secLabel('08','(1) 돈의 그릇과 들어오는 문')+'<h1>돈의 그릇과<br><span class="accent">들어오는 문</span></h1>'+
    '<p class="lead">돈 이야기는 늘 두 갈래입니다. 얼마를 버느냐, 그리고 얼마를 남기느냐. 이 사주는 후자에서 갈립니다.</p>'+
    '<p>돈의 기운은 <b>'+(jeong+pyeon)+'개</b>(쌓는 돈 '+jeong+' · 도는 돈 '+pyeon+')입니다. '+(pyeon>jeong?'변동형 수입에 강하고 큰 판을 보는 눈이 있습니다.':(jeong>pyeon?'고정형 수입에 강하고 관리에 능합니다.':'고정과 변동이 반반이라 균형 잡힌 운영이 맞습니다.'))+'</p>'+
    '<p>재성이 놓인 자리는 '+(jaeWhere.length?jaeWhere.join(', '):'천간·지지 본기에 뚜렷하지 않음')+'입니다.'+(jaeHidTxt?' 품고 있는 기운에도 재성이 '+S.hid(R,'재성')+'개('+jaeHidTxt+') 숨어 있습니다.':'')+' 어느 기둥에 있느냐가 돈의 성질을 정합니다 — 년주는 자라온 환경, 월주는 직업, 일주는 내 손, 시주는 말년과 자녀입니다.</p>'+
    '<p>중심 글자의 힘과 필요한 기운은 <b>3장(다섯 기운)</b>과 <b>16장(개운 처방)</b>에서 이미 봤으니, 여기서는 돈에만 적용합니다.</p>'+
    '<table><tr><th>구분</th><th>이 사주의 결</th></tr>'+
    '<tr><td class="k">그릇</td><td>'+(S.WEALTH_VESSEL_GOD[c.topGodInGrp]||'성실함이 그대로 재산이 되는 구조')+'</td></tr>'+
    '<tr><td class="k">새는 곳</td><td>'+(S.WEALTH_LEAK_GOD[c.topGodInGrp]||'사람을 통한 지출에서 계산이 흐려집니다.')+'</td></tr>'+
    '<tr><td class="k">맞는 일</td><td>'+S.careerMap(R).roles[0]+' · '+S.careerMap(R).roles[1]+(cmh.length?'<br>숨은 직무: '+cmh[0].roles[0]+' · '+cmh[0].roles[1]:'')+'</td></tr>'+
    '<tr><td class="k">공망</td><td>'+(d.gmHits.length?d.gmHits.map(function(x){return x.pos;}).join('·')+' — 들어온 돈이 늦게 정산됩니다':(w.gmIn.length?'인성 공망 — 서류·등기에서 한 번 더 확인':'걸린 자리 없음'))+'</td></tr></table>'+
    '<p>'+(c.grp['재성']>=3?'이 사주는 현실적인 계산이 빠릅니다. 다만 사람이 앞서면 계산이 흐려지니, 큰 결정은 혼자 숫자로 확인하는 시간을 두세요.':(c.grp['식상']>=3?'아이디어가 돈이 되는 구조입니다. 검증 없이 뛰어들지 말고 작은 금액으로 먼저 확인하세요.':(c.grp['인성']>=3?'공부하고 확신이 생겨야 움직입니다. 확신이 늦어 기회를 놓치지 않도록 기한을 정하세요.':(c.grp['관성']>=3?'안정형입니다. 원금과 절차를 중요하게 보고, 급한 제안에 흔들리지 않습니다.':'내 판단을 믿는 편입니다. 손실 한도를 먼저 정하는 것이 가장 중요합니다.'))))+'</p>',{spread:true}));
  push(page('08 / WEALTH',secLabel('08','(2) 돈이 새는 세 구멍')+'<h1>돈이 새는<br><span class="accent">세 개의 구멍</span></h1>'+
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
  push(page('08 / WEALTH',secLabel('08','(3) 10년마다 바뀌는 돈의 크기')+'<h1>10년마다 바뀌는<br><span class="accent">돈의 그릇</span></h1>'+
    '<p class="lead">같은 노력도 대운의 결에 따라 결과가 달라집니다. 이 사주의 재물은 아래 구간에서 크기가 달라집니다.</p>'+
    '<table><colgroup><col style="width:14%"><col style="width:26%"><col></colgroup><tr><th>나이</th><th>10년의 글자</th><th>재물의 결</th></tr>'+rows+'</table>'+
    '<p>이 사주에게 가장 중요한 것은 <b>들어오는 구간에 무엇을 남기느냐</b>입니다. 돈이 도는 10년에 크게 벌어도, 배움과 정리의 10년에 지키지 못하면 손에 남지 않습니다.</p>'+
    callout('10년의 규칙','<p>재성이 오는 10년에는 <b>벌이는 크게, 지출은 작게</b>. 인성이 오는 10년에는 <b>실력과 문서에 투자</b>. 비겁이 오는 10년에는 <b>내 이름을 걸되 몫을 문서로</b>.</p>'),{spread:true}));
  push(page('08 / WEALTH',secLabel('08','(4) 한 달의 금전 루틴')+'<h1>한 달의<br><span class="accent">금전 루틴</span></h1>'+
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
  chapter('docu','08-1','문서와 부동산','계약·등기·매매의 문');
  push(page('08 / DOCUMENT',secLabel('08-1','(5) 문서와 부동산 — 취득의 문')+'<h1>문서와 부동산<br><span class="accent">취득의 문</span></h1>'+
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
  push(page('08 / DOCUMENT',secLabel('08-1','(6) 시기와 함정')+'<h1>언제,<br><span class="accent">무엇을 조심할까</span></h1>'+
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
  push(page('08 / DOCUMENT',secLabel('08-1','(7) 계약 전 확인 목록')+'<h1>계약 전<br><span class="accent">확인 목록</span></h1>'+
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
  chapter('career','09','직업과 커리어','천직·직군·이직·조건');
  var R=B.R,c=B.c,cm=S.careerMap(R),d=S.deep(R);
  push(page('09 / CAREER',secLabel('09','CAREER · 직업')+'<h1>천직의<br><span class="accent">방향</span></h1>'+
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
  push(page('09 / CAREER',secLabel('09','CAREER · 직업 (1-b) · 숨은 기운')+'<h1>숨은 천직과<br><span class="accent">합격운</span></h1>'+
    '<p class="lead">겉으로 크게 보이는 직업만 전부가 아닙니다. 안에 품고 있는 기운과 지금 흐르는 10년이 무엇을 열어 주는지 봅니다.</p>'+
    S.careerHidden(R),{spread:true}));
  var gy=[];
  for(var i=0;i<R.seun.length;i++){ var g=S.tenGod(R.dStem,R.seun[i].idx%10); if(S.GOD_GROUP[g]==='관성') gy.push(R.seun[i].year+'년('+g+')'); }
  push(page('09 / CAREER',secLabel('09','CAREER · 직업 (2)')+'<h1>옮길까,<br><span class="accent">남을까</span></h1>'+
    '<p class="lead">'+S.orgStandText(R,c)+'</p>'+
    '<p>이직의 문은 <b>자리와 책임의 기운</b>이 그해로 들어오는 때 열립니다. '+(gy.length?('앞으로 5년 중 <b>'+gy.join(', ')+'</b>이 그 해입니다.'):'앞으로 5년에는 그 문이 뚜렷하지 않아, 지금은 준비의 시기입니다.')+'</p>'+
    '<h3>퇴사 판단 기준</h3><ol><li>생활비 6개월이 확보되었는가</li><li>그만두는 이유가 <b>사람</b>인가 <b>일</b>인가 — 사람 때문이라면 옮겨도 반복될 수 있습니다</li><li>다음 자리에서 내 '+S.GOD_KEY[c.topGodInGrp]+'이 쓰이는가</li></ol>'+
    '<h3>남기로 했다면</h3><p>6개월 안에 <b>하나</b>를 바꾸세요. 업무 범위, 보고 방식, 근무 시간 중 하나입니다. 아무것도 바뀌지 않으면 1년 뒤 같은 자리에서 같은 고민을 합니다.</p>'+
    callout('한 줄','<p>퇴사는 <b>감정</b>이 아니라 <b>숫자</b>로 결정하세요. 이 사주는 감정이 앞서면 6개월 계산을 건너뜁니다.</p>'),{spread:true}));
  push(page('09 / CAREER',secLabel('09','CAREER · 직업 (3)')+'<h1>일의<br><span class="accent">조건</span></h1>'+
    '<p class="lead">이 사주는 연봉만 보고 자리를 고르면 1년 안에 지칩니다. 시간과 관계가 맞아야 오래 갑니다.</p>'+
    '<table><tr><th>조건</th><th>이 사주에게</th></tr>'+
    '<tr><td class="k">시간</td><td>'+(c.grp['인성']>=3?'혼자 정리하는 시간이 보장되어야 합니다. 회의가 많은 자리는 소모가 큽니다.':'속도가 분명한 자리가 맞습니다. 마감이 흐릿한 조직에서는 에너지가 새어 나갑니다.')+'</td></tr>'+
    '<tr><td class="k">관계</td><td>'+(c.grp['관성']>=3?'위계가 분명한 곳에서 안정됩니다.':(S.hid(R,'관성')>0?'겉으로는 수평적인 곳에서 힘이 나지만, 품고 있는 기운에 자리의 기운이 '+S.hid(R,'관성')+'개 숨어 있어 규칙과 책임이 주어질 때도 조용히 자리를 잡습니다.':'수평적인 곳에서 힘이 납니다.'))+'</td></tr>'+
    '<tr><td class="k">평가</td><td>결과보다 <b>과정의 기록</b>이 인정되는 곳</td></tr>'+
    '<tr><td class="k">역할</td><td>'+S.WORK_BY_GRP[c.topGrp]+'</td></tr></table>'+
    '<h3>협상의 순서</h3><ol><li>원하는 숫자를 먼저 말하기</li><li>근거는 시장가와 내가 만든 결과 두 가지로만</li><li>양보는 한 번만</li></ol>'+
    '<p>이 사주는 조건을 말할 때 감정이 섞입니다. 협상 전에 <b>세 줄</b>로 적어가세요. 적은 사람은 흔들리지 않습니다.</p>',{spread:true}));
  push(page('09 / CAREER',secLabel('09','CAREER · 직업 (4)')+'<h1>5년의<br><span class="accent">자리</span></h1>'+
    '<table><tr><th>해</th><th>간지</th><th>십성</th><th>일의 결</th></tr>'+
    (function(){var h='';for(var i=0;i<R.seun.length;i++){var sn=R.seun[i],g=S.tenGod(R.dStem,sn.idx%10);h+='<tr><td class="k">'+sn.year+'</td><td>'+gzP(sn.idx%10,sn.idx%12)+'</td><td>'+g+'</td><td style="font-size:12px">'+godC(g).work+'</td></tr>';}return h;})()+'</table>'+
    '<h3>이 5년의 순서</h3><ul><li><b>1년차</b> — 실력을 정리하고 기록으로 남기기</li><li><b>2~3년차</b> — 자리 또는 이름을 하나 얻기</li><li><b>4~5년차</b> — 얻은 자리에서 사람을 만들기</li></ul>'+
    '<p>이 사주는 <b>기록</b>이 남을 때 다음 자리로 이어집니다. 머릿속에 있는 것을 문서와 말로 꺼내는 습관이 커리어의 속도를 바꿉니다.</p>'+
    callout('한 줄','<p>커리어는 재능이 아니라 <b>남긴 기록</b>으로 이어집니다.</p>'),{spread:true}));
}

/* ---------------- 8장 사랑·결혼 ---------------- */
function lovePages(){
  var married=C_marry();
  chapter('love','10',married?'사랑과 결혼생활':'사랑과 결혼','사랑의 결·배우자·유지');
  var R=B.R,c=B.c;
  push(page('10 / LOVE',secLabel('10','LOVE · 사랑')+'<h1>사랑할 때의<br><span class="accent">결</span></h1>'+
    '<p class="lead">좋아하는 마음에도 모양이 있습니다. 어떤 사람은 먼저 다가가고, 어떤 사람은 상대가 다가올 때까지 기다립니다. 이 사주는 어느 쪽인지 봅니다.</p>'+
    '<p>이 사주는 좋아할 때 <b>'+S.GOD_KEY[c.topGodInGrp]+'</b>으로 다가갑니다. '+S.loveSignal(R,c)+'</p>'+
    '<h3>사랑의 언어</h3><p>'+S.LOVE_LANG[R.dayEl]+'</p>'+
    '<h3>끌리는 사람</h3><p>'+S.LOVE_ATTRACT[R.dayEl]+'</p>'+
    '<h3>오래 가는 사람</h3><p>'+S.LOVE_FIT[R.dayEl]+'</p>'+
    '<p>'+(married?'이 사주는 <b>끌림</b>과 <b>맞음</b>이 다를 수 있습니다. 이미 함께라면 오래 가는 쪽은 맞음입니다.':'이 사주는 <b>끌림</b>으로 시작해 <b>맞음</b>으로 결정해야 오래 갑니다.')+'</p>',{spread:true}));
  push(page('10 / LOVE',secLabel('10','LOVE · 사랑 2')+'<h1>반복되는<br><span class="accent">장면</span></h1>'+
    '<p class="lead">'+(married?'마음이 반복해서 걸리는 자리는 취향이 아니라 구조입니다.':'연애 패턴은 취향이 아니라 구조입니다.')+' 이 사주는 나의 자리 '+brS(R.dBranch)+'에서 그 이유를 찾습니다.</p>'+
    '<p>'+brC(R.dBranch).love+'</p>'+
    '<h3>반복하는 실수</h3><p>'+S.LOVE_MISTAKE_GOD[c.topGodInGrp]+'</p>'+
    '<h3>무너지는 지점</h3><p>'+S.LOVE_SHADOW[R.dayEl]+'</p>'+
    '<h3>끊는 세 가지</h3><ul><li><b>사흘 규칙</b> — 흔들린 일은 사흘 뒤에 결론</li><li><b>한 문장</b> — 하고 싶은 말을 한 문장으로 적기</li><li><b>한 번</b> — 연락은 한 번만</li></ul>'+
    '<p>이 사주에게 사랑은 <b>표현의 연습</b>입니다. 마음이 커질수록 표현이 줄어드는 습관을 알아차리는 것만으로 절반이 달라집니다.</p>',{spread:true}));
  // 결혼 (context-aware)
  var head=married?secLabel('10','MARRIAGE · 결혼생활')+'<h1>부부 사이의<br><span class="accent">결</span></h1>':secLabel('10','MARRIAGE · 결혼')+'<h1>결혼의 문과<br><span class="accent">조건</span></h1>';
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
  push(page('10 / MARRIAGE',head+lead+
    '<h3>배우자궁</h3><p>나의 자리 '+brS(R.dBranch)+'는 <b>'+S.SPOUSE[R.dBranch]+'</b>을 가리킵니다. '+brC(R.dBranch).spouse+' 유형이 이 자리에 앉기 때문에, 그런 사람 앞에서 표정이 편해집니다.</p>'+
    '<h3>'+doorH+'</h3>'+doorP+
    '<h3>생활 리듬</h3><p>'+S.MARR_HABIT_BR[R.dBranch]+'</p>'+
    '<h3>정서 온도</h3><p>'+S.MARR_TEMP[R.dayEl]+'</p>'+
    callout(checkTitle,checkBody),{spread:true}));
  push(page('10 / MARRIAGE',secLabel('10','MARRIAGE · 관계의 유지')+'<h1>오래 가는<br><span class="accent">방식</span></h1>'+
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
  chapter('family','11','가족과 자녀','자녀성·관계·10년');
  var R=B.R,c=B.c;
  var hasKid=(B.input.ctx&&B.input.ctx.kid)==='have';
  var cc=null; try{ cc=S.childChart(B.input); }catch(e){}
  push(page('11 / FAMILY',secLabel('11','FAMILY · 가족')+'<h1>가족 안에서의<br><span class="accent">자리</span></h1>'+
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
    push(page('11 / FAMILY',secLabel('11','PREGNANCY · 임신 준비')+'<h1>아이를 맞는<br><span class="accent">때와 띠</span></h1>'+
      '<p class="lead">이 사주는 화(火) '+x.f+' · 수(水) '+x.w+'의 구조입니다. '+(x.f>=x.w+2?'열이 먼저 오르는 사주라 <b>몸을 식히는 시간</b>이 중요합니다.':(x.w>=x.f+2?'물이 강해 몸이 차기 쉬운 사주라 <b>몸을 데우는 시간</b>이 중요합니다.':'물과 불이 고른 편이라 계절에 따라 흔들립니다.'))+'</p>'+
      '<h3>아이가 들어오는 해 — 띠와 열리는 운</h3>'+
      (kidTbl||'<p>앞으로 6년 안에는 자녀의 문이 뚜렷하게 서는 해가 없습니다. 이때는 몸과 생활의 조건을 먼저 세우는 쪽이 맞습니다.</p>')+
      '<p>같은 부모 밑에서도 해의 글자가 아이의 타고난 기질과 부모에게 열리는 운을 정합니다. 해마다 띠를 풀어 쓴 전체 내용은 임신·자녀 탭의 <b>임신운</b>에서 볼 수 있습니다.</p>'+
      pregWindow(R,c)+
      '<h3>명리와 의학의 경계</h3><p>사주는 몸의 리듬과 시기를 보여줄 뿐 임신 가능성이나 건강을 진단하지 않습니다. 실제 계획은 산부인과 상담과 검사 결과를 먼저 두세요.</p>'+
      callout('준비의 순서','<p>아이가 들어오는 해의 띠를 가족이 같이 확인 → 비워둘 달은 일정을 비우기 → 배우자와 역할 하나씩 나누기. 특히 이 사주는 <b>혼자 다 감당하려는 습관</b>이 있어, 한 가지는 반드시 배우자에게 맡기세요.</p>'),{spread:true}));
  } else {
    push(page('11 / FAMILY',secLabel('11','CHILD · 자녀와의 관계')+'<h1>아이와의<br><span class="accent">거리</span></h1>'+
      '<p class="lead">'+(cc?'아이의 일주는 '+gzP(cc.R.dStem,cc.R.dBranch)+'입니다. ':'')+'이 사주는 아이에게 <b>'+S.EL_PERSON[R.dayEl]+'</b> 같은 인상을 줍니다.</p>'+
      '<h3>아이에게 해야 할 말</h3><ul><li>“너는 네 속도로 자라도 괜찮아.”</li><li>“오늘 끝까지 해본 것이 제일 좋았어.”</li><li>“네가 말해줘서 고마워.”</li></ul>'+
      '<h3>조심할 것</h3><p>이 사주는 '+S.GOD_KEY[c.topGodInGrp]+'이 강해 아이를 가르치려는 마음이 앞섭니다. 가르침이 길어지면 아이는 닫힙니다. <b>질문 하나</b>로 끝내세요.</p>'+
      '<h3>부부의 역할</h3><p>역할을 반으로 나누되, 한 달에 한 번은 서로 바꿔보세요. 아이가 두 사람을 다르게 보지 않습니다.</p>',{spread:true}));
  }
  push(page('11 / FAMILY',secLabel('11','FAMILY · 가족의 시간')+'<h1>가족의<br><span class="accent">10년</span></h1>'+
    '<p class="lead">가족의 흐름도 대운을 탑니다. 이 사주는 아래 구간에서 가족의 역할이 달라집니다.</p>'+
    '<table><colgroup><col style="width:14%"><col style="width:24%"><col></colgroup><tr><th>나이</th><th>기운</th><th>가족의 결</th></tr>'+
    (function(){var h='';R.daeun.forEach(function(d){var g=S.tenGod(R.dStem,d.idx%10),grp=S.GOD_GROUP[g];
      var note=((S.DAEUN10||{})[g]||{}).family||{'인성':'부모·자녀와의 정이 깊어지고 돌봄이 늘어납니다.','관성':'가족의 책임과 역할이 무거워집니다.','식상':'자녀가 자기 색을 드러내고, 부모는 기다리는 법을 배웁니다.','재성':'살림의 현실(돈·집)이 중심이 됩니다.','비겁':'가족 안에서 각자의 자리를 확인하는 시기입니다.'}[grp];
      h+='<tr><td class="k">'+d.from+'~'+d.to+'</td><td><span class="tw">'+g+'</span></td><td style="font-size:12px">'+note+'</td></tr>';});return h;})()+'</table>'+
    '<p>가족은 <b>역할</b>로 유지되고 <b>감정</b>으로 깊어집니다. 이 사주는 역할을 잘하지만 감정을 말로 옮기는 데 서툽니다. 한 달에 한 번, 가족에게 고마운 일을 한 가지씩 말해보세요.</p>',{spread:true}));
}

/* ---------------- 10장 건강 ---------------- */
function healthPages(){
  chapter('health','12','건강과 체질','체질·계절·처방');
  var R=B.R,c=B.c;
  push(page('12 / HEALTH',secLabel('12','HEALTH · 건강')+'<h1>몸의<br><span class="accent">체질</span></h1>'+
    '<p class="lead">몸은 거짓말을 하지 않습니다. 다만 늘 조용히 말하다가, 어느 날 크게 말합니다. 이 장은 그 조용한 신호를 먼저 읽는 법입니다.</p>'+
    '<p>이 사주의 중심 글자는 '+stemS(R.dStem)+S.josaP(S.STEM_KO[R.dStem],'이가')+'고, 가장 적은 기운은 '+elK(c.leastI)+'입니다. 그 기운이 비면 '+S.EL_DEEP[c.leastI].organ+' 쪽이 먼저 예민해지고, '+S.EL_DEEP[c.leastI].part+'에서 신호가 옵니다.</p>'+
    '<table><tr><th>오행</th><th>장부</th><th>먼저 신호가 오는 곳</th></tr>'+
    '<tr><td class="k">'+elK(c.leastI)+'</td><td>'+S.EL_DEEP[c.leastI].organ+'</td><td>'+S.EL_DEEP[c.leastI].part+'</td></tr>'+
    '<tr><td class="k">'+elK(c.mostI)+'</td><td>'+S.EL_DEEP[c.mostI].organ+'</td><td>'+S.EL_DEEP[c.mostI].part+' (넘치는 쪽)</td></tr></table>'+
    '<h3>체질의 결</h3><p>이 사주는 '+elK(R.dayEl)+'이 바탕이라, '+EL_CITE[R.dayEl].over+'. 그래서 '+S.EL_DEEP[R.dayEl].part+' 쪽이 가장 먼저 신호를 보냅니다.</p>'+
    '<p>'+S.SEASON_RHYTHM[c.leastI][0]+'에 몸이 먼저 반응합니다. 그 계절에는 일정을 20% 먼저 비워두세요.</p>',{spread:true}));
  push(page('12 / HEALTH',secLabel('12','HEALTH · 건강 2')+'<h1>계절과<br><span class="accent">몸의 달력</span></h1>'+
    '<p class="lead">오행의 계절은 몸의 계절이기도 합니다. 이 사주는 아래 시기에 먼저 피로가 옵니다.</p>'+
    '<table><tr><th>계절</th><th>몸의 결</th><th>이 사주에게</th></tr>'+
    '<tr><td class="k">봄 2~4월</td><td>간·눈·근육</td><td>'+(c.leastI===0?'가장 조심할 계절 — 결단이 늦고 눈이 피로합니다':'새 일을 시작하기 좋은 계절')+'</td></tr>'+
    '<tr><td class="k">여름 5~7월</td><td>심장·수면·혈압</td><td>'+(c.leastI===1?'가장 조심할 계절 — 잠이 얕고 얼굴이 붉어집니다':'열을 식히는 습관이 필요합니다')+'</td></tr>'+
    '<tr><td class="k">환절기 8~9월</td><td>소화·피부</td><td>'+(c.leastI===2?'가장 조심할 계절 — 소화와 피부가 예민해집니다':'식사 시간을 고정하세요')+'</td></tr>'+
    '<tr><td class="k">가을 10~11월</td><td>코·기관지·피부</td><td>'+(c.leastI===3?'가장 조심할 계절 — 기관지가 건조해집니다':'정리와 결단에 좋은 계절')+'</td></tr>'+
    '<tr><td class="k">겨울 12~1월</td><td>허리·골반·방광</td><td>'+(c.leastI===4?'가장 조심할 계절 — 허리와 손발이 시립니다':'몸을 데우고 안으로 모으는 계절')+'</td></tr></table>'+
    '<p>'+S.SEASON_RHYTHM[c.leastI][0]+'에 몸이 먼저 반응하고, 그 계절에는 일정을 20% 먼저 비워두세요. 색·음식·공간까지 묶은 처방은 <b>16장</b>에 한 번만 적어 두었습니다.</p>'+
    callout('한 줄','<p>이 사주의 몸은 <b>'+S.EL_DEEP[c.leastI].part+'</b>에서 먼저 신호를 보냅니다. 그 부위가 불편하면 다른 것을 미루고 잠부터 챙기세요.</p>')+
    '<p class="note">※ 본 장은 사주 상징을 생활 습관으로 옮긴 참고 내용입니다. 진단과 치료는 의료기관의 몫입니다.</p>',{spread:true}));

}

B.coreSections=[summaryPage,introPage,tocPages,personalityPages,relationPages,moneyPages,docuPages,careerPages,lovePages,familyPages,healthPages,eightRelPage,fiveGodsPage,fourTimesPage,stage12ModernPage];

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
    '<p class="small l5-note">다섯 줄은 차례로 타고난 결 · 가장 센 힘 · 채울 기운 · 되풀이되는 자리 · 지금의 10년입니다. 2장(여덟 글자)·3장(다섯 기운)·6장(성격)·13장(평생 10년)·16장(개운 처방)에서 같은 근거를 더 자세히 풉니다.</p>';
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
    '<p class="small pat-note">반복되는 장면을 알아차리는 것만으로 절반은 달라집니다. 세부 처방은 7장(관계) · 8~9장(재물과 일) · 12장(건강)에 더 적어 두었습니다.</p>';
  push(page('BEFORE READING · PATTERNS',body,{spread:true}));
}

/* ---------- 장 도입 쪽 — v105 · A안 에디토리얼 ----------
   상단 CHAPTER 번호 + LIFE SAJU REPORT + 1px 연베이지 선 → 중앙 작은 명조 제목/부제
   → 테두리·그림자 없는 수묵담채(가장자리 페더) → 남색 얇은 세로선 → 이름을 부르는 두 줄.
   말풍선(꼬리 달린 흰 박스)은 v105에서 완전히 걷어냈다. */
var CH_OPENERS={
 summary:   {img:'ch-intro',     say:'첫 장은 이 사주의 큰 그림부터 보여드릴게요.'},
 personality:{img:'ch-nature',   say:'이제 당신이 어떤 사람인지 한 겹씩 열어 볼게요.'},
 relations: {img:'ch-relations', say:'사람 사이에서 되풀이되는 장면부터 짚어 볼게요.'},
 wealth:    {img:'ch-wealth',    say:'돈이 들어오는 문과 새는 곳을 같이 봅니다.'},
 career:    {img:'ch-career',    say:'어떤 자리에서 오래 버틸 수 있는지 찾아볼게요.'},
 love:      {img:'ch-relations', say:'좋아할 때의 당신과 오래 가는 방식을 봅니다.'},
 family:    {img:'ch-relations', say:'가족 안에서 맡게 되는 자리를 조용히 살펴볼게요.'},
 daeun:     {img:'ch-daeun',     say:'이제 10년씩 끊어 볼게요.'},
 sewoon:    {img:'ch-daeun',     say:'앞으로 다섯 해를 한 해씩 펼쳐 볼게요.'},
 calendar:  {img:'ch-newyear',   say:'2027년 열두 달을 달력처럼 펼쳐드릴게요.'},
 finale:    {img:'ch-spring',    say:'이 사주의 봄날이 언제 오는지 정리해 볼게요.'},
 review:    {img:'ch-spring',    say:'이제 읽은 것을 확인하고 책을 덮을 준비를 해요.'}
};
function chapterOpenPage(ch,o){
  var who=readerName();
  var isAnon=(who==='당신');
  var line1=isAnon?'당신께,':(who+',');
  var say=String(o.say||'').replace(/^\s*\{who\}\s*,\s*/,'').replace(/\{who\}/g,who);
  var sub=String(ch.sub||'').replace(/\s*·\s*/g,' · ');
  var body='<div class="co-tt"><h1>'+ch.title+'</h1><p class="co-sub">'+sub+'</p></div>'+
    '<figure class="co-art"><img src="./assets/chapter/'+o.img+'.jpg?v=105" alt=""></figure>'+
    '<span class="co-vline" aria-hidden="true"></span>'+
    '<p class="co-say">'+line1+'<br>'+say+'</p>';
  return '<section class="pg ch-open"><div class="pg-hd"><span class="l">CHAPTER '+ch.no+'</span><span class="r">LIFE SAJU REPORT</span></div>'+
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

/* ---------------- 목차 4단 그룹 (v105) ---------------- */
var TOC_STAGES=[
  {id:'s1', label:'1단 · 한눈에 + 내 사주 원국', note:'총평 → 여덟 글자 관계 → 다섯 기운 → 시기별 네 기둥 → 12운성', keys:['summary','eightRel','fiveGods','fourTimes','stage12']},
  {id:'s2', label:'2단 · 내 인생', note:'성격 → 관계 → 재물 → 직업 → 사랑 → 가족·자녀 → 건강', keys:['personality','relations','wealth','docu','career','love','family','health']},
  {id:'s3', label:'3단 · 시간의 흐름', note:'10년 → 5년 → 2027년 12달, 차례로 줌인', keys:['daeun','sewoon','calendar']},
  {id:'s4', label:'4단 · 마무리', note:'개운 처방 → 봄날 → 맺음말 → 30일 실천', keys:['remedy','finale','review','appendix2']}
];
function tocStageOf(key){
  for(var si=0;si<TOC_STAGES.length;si++){ if(TOC_STAGES[si].keys.indexOf(key)>=0) return si; }
  return TOC_STAGES.length-1;
}

/* ---------------- build ---------------- */
B.build=function(R,input,name){
  B.pages=[];B.chapters=[];B.R=R;B.c=S.chartCtx(R);B.input=input;B.name=name||'고객';
  /* v105 · 4단 흐름: 1단 한눈에 + 내 사주 원국 → 2단 내 인생 → 3단 시간의 흐름 → 4단 마무리 */
  B.pages.push(coverPage());
  fiveLinePage();
  patternPage();
  var tocStart=B.pages.length;
  B.pages.push('__TOC1__');B.pages.push('__TOC2__');
  introPage();
  /* 1단 · 한눈에 + 내 사주 원국 (v105 · 심화 4장을 01 총평 바로 뒤로) */
  summaryPage();
  eightRelPage();fiveGodsPage();fourTimesPage();stage12ModernPage();
  /* 2단 · 내 인생 */
  personalityPages();relationPages();moneyPages();docuPages();careerPages();lovePages();familyPages();healthPages();
  /* 3단 · 시간의 흐름 — 대운(10년) → 향후 5년 → 2027년 12달 */
  if(window.BOOKM&&window.BOOKM.sections) window.BOOKM.sections();
  /* 4단 · 마무리 — 개운 처방 → 봄날 → 맺음말 → 30일 실천 */
  if(window.BOOKM&&window.BOOKM.closing) window.BOOKM.closing();
  insertChapterOpeners();
  var html=B.pages.join('');
  var total=B.pages.length;
  html=html.replace('__TOT__',String(total));
  /* 목차 — 1~4단 소그룹 라벨과 함께, 줄을 누르면 그 장으로 이동 */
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
  /* 1쪽 = 1~2단, 2쪽 = 3~4단 (단 경계에서 나눈다) */
  var t1=page('CONTENTS 01','<div class="sec-label"><span>00</span>목차 · CONTENTS</div>'+tocIntro()+'<div class="toc-list">'+rowsHtml(rows,0,1)+'</div>',{spread:true});
  var t2=page('CONTENTS 02','<div class="sec-label"><span>00</span>목차 · CONTENTS</div><h2 class="toc-more">목차 이어서</h2><div class="toc-list">'+rowsHtml(rows,2,TOC_STAGES.length-1)+'</div>',{spread:true});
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
