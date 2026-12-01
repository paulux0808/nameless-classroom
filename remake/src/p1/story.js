// All words and puzzle rules of Part 1. Answers are checked with light obfuscation
// only: this is a classroom game, not a secret store.

/** The six frames on the front wall, in the order they hang (three above, three below). */
export const SCIENTISTS = [
  { id: 'newton', seed: 11, emblem: 'apple', name: '뉴턴', latin: 'Isaac Newton', years: '1643. 1. 4 – 1727. 3. 31', note: ['떨어지는 사과를 보고', '달을 붙드는 힘을 떠올렸다'] },
  { id: 'archimedes', seed: 12, emblem: 'pi', name: '아르키메데스', latin: 'Archimedes', years: '기원전 287년쯤 – 212년', note: ['넘치는 목욕물을 보고', '왕관의 비밀을 풀었다고 한다'] },
  { id: 'abel', seed: 13, emblem: 'root', name: '아벨', latin: 'Niels Henrik Abel', years: '1802. 8. 5 – 1829. 4. 6', note: ['오차방정식에는 근의 공식이', '없다는 것을 증명했다'] },
  { id: 'einstein', seed: 14, emblem: 'mc2', name: '아인슈타인', latin: 'Albert Einstein', years: '1879. 3. 14 – 1955. 4. 18', note: ['시간과 공간이 함께', '휘어진다고 말했다'] },
  { id: 'galilei', seed: 15, emblem: 'sun', name: '갈릴레이', latin: 'Galileo Galilei', years: '1564. 2. 15 – 1642. 1. 8', note: ['망원경으로 목성 곁의', '작은 별 넷을 처음 보았다'] },
  { id: 'gauss', seed: 16, emblem: 'compass', name: '가우스', latin: 'Carl Friedrich Gauss', years: '1777. 4. 30 – 1855. 2. 23', note: ['컴퍼스와 자만으로 정17각형을', '그릴 수 있음을 밝혔다'] },
];

/** Words every chapter shares. */
export const TEXT = {
  series: '네임리스 1편 · 교수의 이름',
  title: '네임리스 클래스룸',
  will: '“이름은 적지 않겠습니다.\n내 삶을 여덟 조각으로 나눠\n이 교실에 두었습니다.\n조각을 모두 모아\n내 이름을 불러 주는 사람에게\n내 장학금을 맡기겠습니다.”',
  lead: '유언장 한 장이 남았습니다.',
  help: '반짝이는 별을 누르면 다가가요. 화면을 밀면 둘러보고, 두 손가락으로 확대해요.',
  start: '교실에 들어가기',
  resume: '이어서 하기',
  restart: '처음부터',
  startTip: '일기장부터 살펴보세요.',
  resumeTip: '이어서 시작해요.',
  chapter: '첫 번째 조각',
  chapterTitle: '별이 된 지 삼백 년',
  hintLabel: '선생님',
  hintTitle: '감독 선생님',
  moreHint: '힌트 하나 더',
  noMoreHint: '내가 해 줄 말은 여기까지일세.',
  progress: (count) => `찾은 조각 ${count}개, 모두 8개`,
  looks: {
    board: '분필 그림. 줄무늬 행성 곁에 작은 점이 넷. “누가 가장 먼저 보았을까?”',
    frames: '여섯 사람의 액자. 누르면 크게 볼 수 있어요.',
    teacher: '컴퓨터는 아직 켜지지 않아요. 다른 조각에서 쓰게 될 거예요.',
    stars: '오리온자리, 큰곰자리, 카시오페이아. 겨울 밤하늘 그림이에요.',
    diary: '펼쳐진 공책. 만년필이 옆에 놓여 있어요.',
    box: '여덟 칸 자물쇠가 달린 호두나무 상자.',
    telescope: '황동 망원경. 접안렌즈 안에서 뭔가 어른거려요.',
    sweets: '사탕 한 봉지. 누가 내기에 걸었나 봐요.',
  },
  actions: {
    diary: '일기 읽기',
    telescope: '들여다보기',
    turnPage: '다음 장 넘기기',
  },
  scope: {
    label: '망원경',
    caption: '렌즈 안에 유리 그림 한 장이 끼워져 있어요.\n줄무늬 목성, 그 곁에 작은 별 넷.',
    close: '눈 떼기',
  },
  card: { kicker: '네임리스 클래스룸', ok: '교실로' },
};

export const CH1 = {
  n: 1,
  heading: '첫 번째 조각',
  title: '별이 된 지 삼백 년',
  startTip: '일기장부터 살펴보세요.',
  doneTip: '일기장의 다음 장을 넘겨 보세요.',
  pages: {
    left: ['첫 번째 조각', '어머니는 내가 태어난', '겨울 이야기를 자주 하셨다.', '전쟁 중이었고', '밤은 길었고', '그래도 나는 따뜻하게', '안겼다고.', '그리고 이야기 끝에는', '꼭 이렇게 덧붙이셨다.', '"네가 온 날은', '어떤 별지기가 눈을 감은 지', '꼭 삼백 년이 되는', '날이었단다."'],
    right: ['나는 그 별지기를', '오래 친구처럼 여겼다.', '그가 처음 본 것이 궁금해', '망원경에 담아 두었다.', '그의 이름은 벽에', '걸린 사람들 사이에 있다.', '', '상자는 내가', '세상에 온 날을', '기다린다.'],
  },
  diaryTitle: '첫 번째 조각 · 별이 된 지 삼백 년',
  diary: [
    '어머니는 내가 태어난 겨울 이야기를\n자주 하셨다. 전쟁 중이었고, 밤은 길었고,\n그래도 나는 따뜻하게 안겼다고.',
    '그리고 이야기 끝에는 꼭 덧붙이셨다.\n“네가 온 날은, 어떤 별지기가 눈을 감은 지\n꼭 삼백 년이 되는 날이었단다.”',
    '나는 그 별지기를 오래 친구처럼 여겼다.\n그가 처음 본 것이 궁금해서\n그 밤을 망원경에 담아 두었다.\n그의 이름은 벽에 걸린 사람들 사이에 있다.',
    '상자는 내가 세상에 온 날을 기다린다.',
  ],
  actions: { boxLocked: '자물쇠 돌리기', boxStar: '별 꺼내기' },
  boxOpen: '상자가 열려 있어요. 황동 별 하나.',
  boxEmpty: '첫 번째 별을 꺼낸 상자.',
  lock: {
    title: '상자의 날짜 자물쇠',
    sub: '연 · 월 · 일, 여덟 자리',
    open: '열기',
    wrong: '자물쇠는 꿈쩍도 하지 않아요.',
    deathDay: '별지기의 마지막 날이군요. 거기서 삼백 년이 더 지나야 해요.',
    noDiary: '무슨 날짜를 넣어야 할까요? 먼저 일기를 읽어 보세요.',
  },
  hints: [
    '일기 속 별지기가 처음 본 것이 무엇인지부터 알아야 하네. 별을 보는 물건을 들여다보게.',
    '목성 곁의 작은 별 넷을 처음 본 사람을 벽의 액자에서 찾아보게. 그가 눈을 감은 날도 적혀 있을 걸세.',
    '갈릴레이는 1642년 1월 8일에 눈을 감았네. 거기에 삼백 년을 더해 여덟 자리로 돌리게.',
  ],
  reward: {
    title: '첫 번째 조각을 찾았어요',
    body: [
      '상자 안에는 황동 별 하나와 접힌 쪽지가 있었습니다.',
      '“1942년 1월 8일. 옥스퍼드의 추운 아침,\n나는 처음으로 울었다.”',
      '별 뒷면에는 글자 하나가 새겨져 있어요.',
    ],
    letter: 'W',
    ok: '별 간직하기',
  },
  done: {
    title: '첫 번째 조각을 마쳤어요',
    body: '일기장의 다음 장에 두 번째 조각이 적혀 있어요.',
    next: '다음 장 넘기기',
    stay: '더 둘러보기',
  },
};

export const CH2 = {
  n: 2,
  heading: '두 번째 조각',
  title: '친구들이 붙인 별명',
  startTip: '새로 펼쳐진 일기장을 읽어 보세요.',
  doneTip: '다음 조각은 만들고 있어요.',
  pages: {
    left: ['두 번째 조각', '', '열두 살 때 쓴', '일기 한 장을', '그대로 붙여 둔다.', '', '그때 우리 반에서', '유행하던 놀이가', '하나 있었다.'],
    child: ['1954년 9월 7일', '선생님, 글씨가', '또 이래요.', '우리 반은 요즘', '벽에 걸린 위인', '이름으로 불러요.', '저는 뭐라고', '불릴까요?'],
  },
  diaryTitle: '두 번째 조각 · 친구들이 붙인 별명',
  frame: '열두 살 때 쓴 일기 한 장을 그대로 붙여 둔다.',
  childDate: '1954년 9월 7일 화요일',
  child: [
    '선생님, 글씨가 또 이래요. 죄송해요.',
    '새 학기부터 우리 반 몇 명은 벽에 걸린 위인 이름으로 서로를 불러요.',
    '친구 다섯은 자기 별명 선생님 이야기를 책상 위 쪽지에 적어 놨어요.',
    '칠판 자리표에 이름표를 붙여 보세요. 여섯 장 가운데 하나가 남을 거예요. 그게 친구들이 저를 부르는 이름이에요!',
    '액자 설명은 끝까지 읽어야 해요.',
    '추신. 어떤 애는 제가 커서 아무것도 못 될 거라고 사탕 한 봉지를 걸었대요. 흥.',
  ],
  teacherMark: '글씨 연습!',
  // seats in reading order: two columns (window side first), front row first
  seats: [
    { id: 'peter', name: '피터' },
    { id: 'dave', name: '데이브' },
    { id: 'me', name: '나' },
    { id: 'andy', name: '앤디' },
    { id: 'simon', name: '사이먼' },
    { id: 'nick', name: '닉' },
  ],
  notes: {
    peter: ['내 별명 선생님은', '목욕탕에서 왕관 숙제를', '풀었대. 나도 숙제는', '목욕탕에서 할래!'],
    dave: ['우리 별명에는', '갈릴레이도 있잖아.', '내 별명 선생님은 갈릴레이가', '눈감은 바로 다음 해에', '태어났어. 바통 받았다!'],
    andy: ['내 별명 선생님은', '스물일곱 번째 생일을', '못 맞으셨대.', '그래서 부를 때마다', '조금 조용히 불러.'],
    simon: ['내 별명 선생님은', '하늘에서 새 별 넷을', '처음 만난 분이야.', '망원경 만세!'],
    nick: ['내 별명 선생님이', '태어난 해를 봐.', '행운의 7이 세 번이나', '들어 있어!'],
  },
  noteTitle: (name) => `${name}의 쪽지`,
  noteAction: '쪽지 펼치기',
  noteLook: (name) => `${name}의 책상. 접힌 쪽지가 있어요.`,
  boardAction: '자리표 붙이기',
  boardLook: '분필로 그린 우리 반 자리표. 이름표를 붙일 수 있어요.',
  boardStamped: '“참 잘했어요” 도장이 찍힌 자리표.',
  chart: {
    title: '우리 반 자리표',
    sub: '이름표를 고르고 자리를 눌러 붙여요.',
    front: '칠판',
    window: '창가',
    tray: '이름표',
    check: '선생님께 검사받기',
    notFull: '여섯 자리를 모두 채우면 검사받을 수 있어요.',
    unread: '선생님: “친구들 쪽지부터 다 읽어 보렴.”',
    wrong: '선생님: “음, 어딘가 어색하구나. 액자를 다시 읽어 보렴.”',
    peek: '쪽지 다시 보기',
    unfound: '아직 못 읽음',
    empty: '비어 있음',
  },
  hints: [
    '친구 책상마다 접힌 쪽지가 있네. 다 읽고, 벽의 액자를 하나씩 눌러 설명과 날짜를 견주어 보게.',
    '나이는 태어난 해와 눈감은 해로 셀 수 있지. 어떤 분은 다른 분이 눈감은 다음 해에 태어났고, 어떤 분은 태어난 해에 7이 많다네.',
    '피터는 아르키메데스, 데이브는 뉴턴, 앤디는 아벨, 사이먼은 갈릴레이, 닉은 가우스. 남는 하나를 ‘나’에 붙이게.',
  ],
  reward: {
    title: '두 번째 조각을 찾았어요',
    body: [
      '선생님이 자리표에 도장을 찍고, 황동 별 하나를 건넸습니다.',
      '“친구들은 나를 ‘아인슈타인’이라 불렀다.\n칭찬인지 놀림인지는 아직도 모르겠다.”',
      '별 뒷면에는 글자 하나가 새겨져 있어요.',
    ],
    letter: 'S',
    ok: '별 간직하기',
  },
  done: {
    title: '두 번째 조각을 마쳤어요',
    body: '다음 조각 “대학의 스포츠팀”은 만들고 있어요.\n문제의 흐름이 자연스러웠는지 알려 주세요.',
    stay: '더 둘러보기',
    again: '처음부터 다시',
  },
};

const ANSWER = [4, 15, 13, 14, 5, 9, 11, 12];

/** The lock wants YYYYMMDD. */
export function checkDate(digits) {
  const text = digits.join('');
  const ok = digits.length === 8 && digits.every((d, i) => (d + ((i * 3) % 10) + 3) % 16 === ANSWER[i]);
  if (ok) return 'open';
  if (text === '16420108') return 'deathDay';
  return 'wrong';
}

const rot13 = (s) => s.replace(/[a-z]/g, (c) => String.fromCharCode(((c.charCodeAt(0) - 97 + 13) % 26) + 97));

/** True when every seat on the chart carries the right name tag. */
export function checkSeats(seats) {
  return rot13(CH2.seats.map(({ id }) => (seats[id] || '---').slice(0, 3)).join('.')) === 'nep.arj.rva.nor.tny.tnh';
}
