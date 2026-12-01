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
    boat: '노 여덟 개가 달린 작은 배 모형. 누군가 아끼던 물건 같아요.',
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
  doneTip: '일기장의 다음 장을 넘겨 보세요.',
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
    body: '일기장의 다음 장에 세 번째 조각이 적혀 있어요.',
    next: '다음 장 넘기기',
    stay: '더 둘러보기',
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

/** The crew of the boat. Weights in kilograms, as the board has them. */
export const CREW = [
  { id: 'daniel', name: '대니얼', kg: 81 },
  { id: 'john', name: '존', kg: 79 },
  { id: 'draymond', name: '드레이먼트', kg: 84 },
  { id: 'kevin', name: '케빈', kg: 82 },
  { id: 'james', name: '제임스', kg: 76 },
  { id: 'chris', name: '크리스', kg: 72 },
  { id: 'howard', name: '하워드', kg: 91 },
  { id: 'anthony', name: '앤써니', kg: 68 },
  { id: 'me', name: '나', kg: 50 },
];

/** Seats from the bow back; two name plates were still hanging on. */
export const BOAT_SEATS = ['s1', 's2', 's3', 's4', 's5', 's6', 's7', 's8', 'cox'];
export const FIXED_PLATES = { s3: 'kevin', s6: 'daniel' };

export const CH3 = {
  n: 3,
  heading: '세 번째 조각',
  title: '대학의 스포츠팀',
  startTip: '일기장의 새 장부터 읽어 보세요.',
  doneTip: '일기장의 다음 장을 넘겨 보세요.',
  pages: {
    left: ['세 번째 조각', '', '대학에 온 지', '세 해가 됐다.', '나는 작고 가볍고', '힘이 없다.', '그런데 여기에', '가벼워야만 하는', '자리가 있었다.'],
    right: ['우리 배에는', '아홉이 탄다.', '창고 명단판에서', '이름패가 떨어졌다.', '다시 꽂는 건', '타수의 일.', '', '추신. 요즘', '신발끈이 풀린다.'],
  },
  diaryTitle: '세 번째 조각 · 대학의 스포츠팀',
  diary: [
    '1962년 4월 5일',
    '옥스퍼드에 들어온 것보다 기쁜 일이 있었다. 나처럼 약한 사람도 할 수 있는 운동을 찾았다.',
    '게다가 가장 중요한 자리를 맡겨 주었다. 몸이 평균보다 한참 가볍고, 목소리가 커서.',
    '우리 배에는 대니얼, 존, 드레이먼트, 케빈, 제임스, 크리스, 하워드, 앤써니, 그리고 나. 아홉이 함께해야 배가 나간다.',
    '어젯밤 비바람에 명단판의 이름패가 거의 다 떨어졌다. 코치의 메모를 보고 다시 꽂는 건 내 일이다.',
    '추신. 요즘 신발끈이 자꾸 풀린다. 피곤한 모양이다.',
  ],
  coach: {
    title: '코치의 메모',
    sign: '코치',
    action: '코치 메모 다시 보기',
    unfound: '코치 메모를 아직 못 읽었어요',
    lines: [
      '제임스는 타수와 무릎을 마주 대고 앉는다. 박자는 그가 잡는다.',
      '존은 제임스의 등 바로 뒤.',
      '제일 무거운 친구는 배 가운데, 4번이나 5번. 타수가 볼 때 왼쪽 물을 젓는다.',
      '드레이먼트는 그 친구와 앞뒤로 붙어 앉는다.',
      '남은 두 노잡이는 뱃머리 쪽(1·2번). 더 가벼운 쪽이 맨 앞이다.',
      '타수 자리는 노를 젓지 않는다. 가벼울수록 좋다!',
    ],
  },
  coachAction: '코치 메모 읽기',
  boardLook: '분필로 적은 체중표와 배 그림. 노잡이 평균은 79킬로그램.',
  weigh: {
    action: '체중표 크게 보기',
    title: '체중 측정 (kg)',
    mean: '노잡이 평균 79 kg',
    note: '배 그림: 뱃머리부터 1번 … 8번, 맨 뒤가 타수.\n노잡이는 뒤를 보고 앉고, 타수만 앞을 본다.',
  },
  boat: {
    action: '명단판 맞추기',
    go: '출발하기',
    look: '배 모형과 명단판. 이름패 두 개만 남아 있어요.',
    ready: '아홉 자리가 모두 찼어요. 이제 강으로!',
    done: '결승선을 지난 배.',
  },
  lineup: {
    title: '명단판 · 이름패 꽂기',
    sub: '이름패를 고르고 자리를 눌러 꽂아요.',
    bow: '뱃머리 (앞)',
    stern: '고물 (뒤)',
    facing: '노잡이는 뒤를 보고, 타수만 앞을 봐요.',
    cox: '타수',
    seat: (n) => `${n}번`,
    empty: '비어 있음',
    tray: '이름패',
    check: '명단판 확인',
    notFull: '일곱 자리를 모두 채워야 해요.',
    unread: '코치 메모부터 읽어 보세요.',
    wrong: '코치: “음, 이대로면 배가 돌겠는데. 메모를 다시 보렴.”',
  },
  river: {
    label: '타수',
    title: '타수의 자리',
    sub: '키 줄을 당겨 배를 강 가운데로 몰아요.',
    left: '◀ 왼쪽 줄',
    right: '오른쪽 줄 ▶',
    auto: '코치에게 맡기기',
    ready: '준비!',
    go: '출발!',
    calls: ['하나!', '둘!', '셋!', '넷!', '더 세게!', '좋아!', '길게!', '호흡!'],
    bump: '철썩! 둑에 닿았어요.',
    finish: '이지 올! (그만!)',
    arrived: '결승선을 지났어요.',
    close: '배 대기',
  },
  hints: [
    '칠판의 체중표와 앞자리에 놓인 코치의 메모를 먼저 읽게. 그다음 배 모형의 명단판에 이름패를 꽂는 걸세.',
    '타수와 무릎을 맞대는 자리는 8번이네. 존은 그 등 뒤 7번. 타수가 볼 때 왼쪽 노는 짝수 자리라네.',
    '1번 앤써니, 2번 크리스, 4번 하워드, 5번 드레이먼트, 7번 존, 8번 제임스, 타수 자리에는 ‘나’.',
  ],
  reward: {
    title: '세 번째 조각을 찾았어요',
    body: [
      '배가 결승선을 지나자, 타수석 밑에서 황동 별 하나가 굴러 나왔습니다.',
      '“나는 아무것도 젓지 않았다.\n그런데도 배는 내 목소리를 따라왔다.”',
      '별 뒷면에는 글자 하나가 새겨져 있어요.',
    ],
    letter: 'A',
    ok: '별 간직하기',
  },
  done: {
    title: '세 번째 조각을 마쳤어요',
    body: '일기장의 다음 장에 네 번째 조각이 적혀 있어요.',
    next: '다음 장 넘기기',
    stay: '더 둘러보기',
  },
};

/** True when every plate on the crew board hangs in the right place. */
export function checkCrew(seats) {
  const placed = ['s1', 's2', 's4', 's5', 's7', 's8', 'cox'].map((id) => (seats[id] || '---').slice(0, 3)).join('.');
  return rot13(placed) === 'nag.pue.ubj.qen.wbu.wnz.zr';
}

/**
 * Five galaxies on the fourth lesson's sky chart: distance in hundred millions of
 * light years, and how many ticks their dark lines have slid toward the red.
 * The cloudy one has to be worked out from the others.
 */
export const SKY = [
  { id: 'ga', name: '가', d: 2, shift: 4, angle: -2.5, tilt: 0.5 },
  { id: 'na', name: '나', d: 5, shift: 10, angle: -0.55, tilt: -0.7 },
  { id: 'da', name: '다', d: 3, shift: 6, angle: 0.75, tilt: 1.2 },
  { id: 'ra', name: '라', d: 6, shift: 12, angle: 2.4, tilt: -0.2 },
  { id: 'ma', name: '마', d: 4.5, shift: null, angle: -1.55, tilt: 0.9, cloudy: true },
];

export const CH4 = {
  n: 4,
  heading: '네 번째 조각',
  title: '한 점에 대한 연구',
  startTip: '일기장의 새 장을 읽어 보세요.',
  doneTip: '일기장의 다음 장을 넘겨 보세요.',
  pages: {
    left: ['네 번째 조각', '', '별이 무너지면', '끝내 한 점이', '된다는 증명이', '나왔다.', '그 필름을', '거꾸로 돌리면', '어떻게 될까?'],
    right: ['은하들은 지금', '서로 멀어진다.', '되감으면', '가까워진다.', '모두 같은 때에', '한곳에 모인다면', '우주에도', '첫날이 있다.'],
  },
  diaryTitle: '네 번째 조각 · 한 점에 대한 연구',
  diary: [
    '1965년 6월 1일',
    '런던의 수학자 펜로즈 선생이 놀라운 것을 증명했다. 별이 제 무게로 무너지기 시작하면 끝내 한 점에 이르고, 거기서는 시간도 공간도 끝난다고.',
    '그런데 나는 끝보다 시작이 궁금하다. 그 필름을 거꾸로 돌리면 어떻게 될까?',
    '은하들은 지금 서로 멀어지고 있다. 되감으면 점점 가까워진다. 모두 같은 순간에 한곳에 모인다면, 우주에도 첫날이 있었던 거다.',
    '교실 망원경에 분광기를 달아 두었다. 은하 빛 속의 검은 선이 붉은 쪽으로 밀린 만큼이 멀어지는 빠르기다. 다섯을 다 보려 했는데 하나는 구름이 가렸다. 그래도 알아낼 수 있을 것 같다.',
    '추신. 요즘은 지팡이를 짚는다. 생각에는 지팡이가 필요 없다.',
  ],
  scope: {
    action: '분광기로 보기',
    label: '분광기',
    title: (name) => `은하 ${name}`,
    far: (d) => `거리 ${d}억 광년`,
    lab: '실험실에서 본 검은 선',
    galaxy: (name) => `은하 ${name}의 검은 선`,
    cloud: '구름이 가려 선을 읽을 수 없어요.',
    help: '검은 선이 붉은 쪽으로 몇 칸 밀렸는지 보세요.\n한 칸은 초속 1,000 km예요.',
    unit: '밀린 칸',
    prev: '◀ 이전 은하',
    next: '다음 은하 ▶',
    close: '망원경에서 눈 떼기',
    look: '황동 망원경. 접안렌즈에 분광기가 달려 있어요.',
  },
  board: {
    action: '시간 되감기',
    look: '분필로 그린 하늘 지도. 가운데가 우리 은하예요.',
    done: '다섯 은하가 한 점에 모였던 하늘 지도.',
  },
  balloon: {
    action: '바람 빼 보기',
    toast: '바람이 빠지자 점들이 서로 가까워졌어요.',
  },
  rewind: {
    label: '하늘 지도',
    title: '시간 되감기',
    sub: '은하마다 빠르기를 맞추고 아래 손잡이를 과거로 밀어요.',
    past: '◀ 과거',
    now: '지금',
    ago: (n) => (n === 0 ? '지금' : `${n}억 년 전`),
    slider: '시간 손잡이',
    speed: (name) => `${name} 빠르기`,
    us: '우리 은하',
    peek: '관측 기록',
    note: (name, d, shift) => (shift === null ? `${name}  ${d}억 광년 · 구름` : `${name}  ${d}억 광년 · ${shift}칸`),
    unseen: (name) => `${name}  아직 못 봄`,
    notSeen: '망원경으로 다섯 은하를 먼저 살펴보세요.',
    scattered: '은하들이 같은 순간에 모이지 않아요.',
    other: '한 점에 모이긴 했지만, 망원경이 본 빛과 달라요.',
    won: '모두가 한 점에. 우주의 첫날이에요.',
    next: '별 줍기',
  },
  hints: [
    '망원경에 분광기를 달아 두었네. 은하를 하나씩 넘겨 보며 거리와 밀린 칸을 살피게.',
    '네 은하를 견주어 보게. 거리가 두 배면 밀린 칸도 두 배라네. 구름에 가린 은하도 거리는 알 수 있지.',
    '빠르기는 가 4, 나 10, 다 6, 라 12, 마 9. 맞춘 뒤에 손잡이를 ‘과거’ 끝까지 밀게.',
  ],
  reward: {
    title: '네 번째 조각을 찾았어요',
    body: [
      '다섯 은하가 한꺼번에 한 점으로 모여들자, 칠판 한가운데에서 황동 별 하나가 톡 떨어졌습니다.',
      '“끝을 거꾸로 돌렸더니 시작이 되었다.\n우주에도 첫날이 있었다.”',
      '별 뒷면에는 글자 하나가 새겨져 있어요.',
    ],
    letter: 'H',
    ok: '별 간직하기',
  },
  done: {
    title: '네 번째 조각을 마쳤어요',
    body: '일기장의 다음 장에 다섯 번째 조각이 적혀 있어요.',
    next: '다음 장 넘기기',
    stay: '더 둘러보기',
  },
};

/** True when every galaxy has its own speed. */
export function checkSpeeds(speeds) {
  return SKY.map(({ id }) => ((Number(speeds[id]) || 0) * 7 + 3) % 17).join('.') === '14.5.11.2.15';
}

/**
 * The priest's map: six rows of latitude (north to south) by eight columns of
 * longitude (from 180° west). A syllable lies in every square.
 */
export const GRID = [
  ['하', '늘', '별', '빛', '길', '문', '밤', '는'],
  ['숨', '꿈', '돌', '는', '', '물', '가', '불'],
  ['흙', '바', '람', '새', '꽃', '눈', '비', '해'],
  ['달', '산', '강', '들', '숲', '섬', '장', '글'],
  ['리', '말', '자', '손', '발', '집', '방', '리'],
  ['책', '없', '점', '다', '선', '없', '자', '다'],
];
export const ROME = [1, 4];

/** Where each leg of the priest's walk starts from the last, and how it goes. */
export const LEGS = [
  [['E', 2]],
  [['S', 2]],
  [['S', 4]],
  [['W', 3]],
  [['N', 6]],
  [['E', 2], ['S', 5]],
  [['S', 1], ['E', 2]],
];

const BACK = { N: 'S', S: 'N', E: 'W', W: 'E' };

/** One square on: over a pole you keep walking, down the other side of the world. */
export function stride([row, col], heading) {
  if (heading === 'E') return [[row, (col + 1) % 8], heading];
  if (heading === 'W') return [[row, (col + 7) % 8], heading];
  const next = row + (heading === 'S' ? 1 : -1);
  if (next >= 0 && next <= 5) return [[next, col], heading];
  return [[row, (col + 4) % 8], BACK[heading]];
}

/** Every square a leg passes through, the start included. */
export function walkLeg(from, leg) {
  const path = [from];
  let at = from;
  for (const [way, count] of leg) {
    let heading = way;
    for (let i = 0; i < count; i++) {
      [at, heading] = stride(at, heading);
      path.push(at);
    }
  }
  return path;
}

/** The same leg for someone who thinks the map's edge is the world's edge. */
export function walkFlat(from, leg) {
  let [row, col] = from;
  for (const [way, count] of leg) {
    if (way === 'E') col = Math.min(7, col + count);
    if (way === 'W') col = Math.max(0, col - count);
    if (way === 'S') row = Math.min(5, row + count);
    if (way === 'N') row = Math.max(0, row - count);
  }
  return [row, col];
}

export const CH5 = {
  n: 5,
  heading: '다섯 번째 조각',
  title: '낯선 지도',
  startTip: '일기장의 새 장을 읽어 보세요.',
  doneTip: '일기장의 다음 장을 넘겨 보세요.',
  pages: {
    left: ['다섯 번째 조각', '', '여섯 해 만에', '다시 로마.', '이번엔 우주의', '처음을 말하는', '모임이었다.'],
    right: ['신부님이 준', '낯선 지도.', '납작하고', '네모나다.', '그런데 지구는', '그렇지 않다.'],
  },
  diaryTitle: '다섯 번째 조각 · 낯선 지도',
  diary: [
    '1981년 10월 3일',
    '여섯 해 전 교황청에서 메달을 받았던 로마에 다시 왔다. 우주의 처음을 이야기하는 모임이었고, 마지막 날에는 교황을 뵈었다.',
    '교황께서는 처음 뒤의 우주는 얼마든지 연구하되, 처음 그 자체는 캐묻지 말라고 하셨다.',
    '나는 방금 그 처음에 가장자리가 없을지도 모른다고 발표하고 나온 참이었다. 갈릴레이처럼 되고 싶지는 않아서 조용히 있었다.',
    '나오는 길에 신부님 한 분이 낯선 지도를 건넸다. “이 길을 따라 일곱 걸음을 모으게.”',
    '추신. 지도는 납작하고 네모나다. 지구는 그렇지 않다.',
  ],
  note: {
    title: '신부의 쪽지',
    sign: '신부',
    lines: [
      '로마에서 떠나게. 한 칸이 한 걸음일세.',
      '동·서·남·북은 나침반의 방향일세.',
      '걷다가 극에 닿아도 멈추지 말게. 가던 대로 곧장 넘어가게.',
      '일곱 번 닿는 곳의 글자를 이으면 한 마디가 되네.',
    ],
  },
  globe: { action: '지도 펴고 걷기', look: '교탁 위의 지구본. 남극까지 돌아가요.', arrived: '일곱 걸음을 마친 지구본.', pick: '별 줍기', done: '남극에 별 자국이 남은 지구본.' },
  board: '분필 지구 그림. “남극보다 남쪽은 어디일까?”',
  boardDone: '분필 지구 그림. 곁에 “가장자리는 없다”라고 적혀 있어요.',
  walk: {
    label: '낯선 지도',
    title: '낯선 지도',
    legs: ['로마에서 동쪽으로 2칸', '남쪽으로 2칸', '남쪽으로 4칸', '서쪽으로 3칸', '북쪽으로 6칸', '동쪽 2칸, 이어서 남쪽 5칸', '남쪽 1칸, 이어서 동쪽 2칸'],
    leg: (i, text) => `${'①②③④⑤⑥⑦'[i]} ${text}`,
    how: '닿을 칸을 지구본이나 지도에서 누르고 확인해요.',
    unread: '먼저 앞자리에 놓인 낯선 지도를 살펴보세요.',
    rome: '로마',
    north: '북극',
    south: '남극',
    drag: '지구본은 끌어서 돌려요.',
    here: '여기!',
    wrong: '신부: “그 자리가 아니네.”',
    edge: '신부: “지도의 끝은 세상의 끝이 아닐세. 지구본을 돌려 보게.”',
    help: '대신 걷기',
    won: '“가장자리는 없다”',
    next: '별 줍기',
    reread: '쪽지 다시 보기',
  },
  hints: [
    '지도 책상의 쪽지를 읽고, 교탁의 지구본을 돌려 보게. 동서남북을 한 칸씩 세면 되네.',
    '지도 아래 끝에서 남쪽으로 한 걸음 더 가면, 네 칸 옆 줄로 건너가 거꾸로 올라오게 되네. 북쪽 끝도 마찬가지일세.',
    '지구본을 보며 한 칸씩 짚게. 두 번 틀리면 내가 대신 걸어 줄 수도 있네.',
  ],
  reward: {
    title: '다섯 번째 조각을 찾았어요',
    body: [
      '일곱 글자를 모두 줍자 지구본이 스르르 돌더니, 남극에서 황동 별 하나가 떨어졌습니다.',
      '“남극보다 남쪽은 없다.\n그래도 거기가 끝은 아니었다.”',
      '별 뒷면에는 글자 하나가 새겨져 있어요.',
    ],
    letter: 'N',
    ok: '별 간직하기',
  },
  done: {
    title: '다섯 번째 조각을 마쳤어요',
    body: '일기장의 다음 장에 여섯 번째 조각이 적혀 있어요.',
    next: '다음 장 넘기기',
    stay: '더 둘러보기',
  },
};

/**
 * The manuscript behind the sixth fragment. Each page has an equation, the
 * author's own note about it in plain words, and a figure with one handle: the
 * figure has to say what the note says. `ok` is the range that does.
 */
export const BOOK_PAGES = [
  { id: 'gravity', title: '떨어지는 사과', eq: 'F = G·M·m / r²', note: '멀어지면 당기는 힘이 뚝 떨어져. 두 배 멀면 힘은 4분의 1.', handle: '먼 사과의 화살표', min: 0, max: 1.5, start: 1, ok: [0.18, 0.32] },
  { id: 'hubble', title: '달아나는 은하', eq: 'v = H₀ · d', note: '먼 은하일수록 빨리 달아나. 거리가 두 배면 빠르기도 두 배.', handle: '먼 은하의 화살표', min: 0, max: 3, start: 1, ok: [1.82, 2.18] },
  { id: 'horizon', title: '검은 별의 테두리', eq: 'r = 2GM / c²', note: '블랙홀 테두리는 무게를 따라 커져. 두 배 무거우면 반지름도 두 배.', handle: '무거운 쪽의 테두리', min: 0.5, max: 3, start: 1, ok: [1.82, 2.18] },
  { id: 'radiation', title: '새는 블랙홀', eq: 'T = ħc³ / 8πGMk', note: '블랙홀도 아주 희미하게 빛을 내. 그런데 작을수록 더 뜨거워.', handle: '작은 블랙홀의 빛', min: 0, max: 1, start: 0.2, ok: [0.68, 1] },
  { id: 'edge', title: '처음의 모양', eq: 'Ψ = ∫ e^{−I} δg', note: '우주의 처음에는 가장자리가 없어. 남극처럼 둥글게 닫혀 있어.', handle: '맨 처음의 모양', min: 0, max: 1, start: 0, ok: [0.38, 0.62] },
  { id: 'energy', title: '무게와 에너지', eq: 'E = mc²', note: '무게가 곧 에너지야. 사과 한 알에도 엄청난 힘이 숨어 있어.', handle: '튀어나오는 힘', min: 0, max: 1, start: 0.15, ok: [0.7, 1] },
];
/** The one equation everybody has seen. */
export const KEPT = 'energy';

export const CH6 = {
  n: 6,
  heading: '여섯 번째 조각',
  title: '새로운 책의 제목',
  startTip: '일기장의 새 장을 읽어 보세요.',
  doneTip: '일기장의 다음 장을 넘겨 보세요.',
  pages: {
    left: ['여섯 번째 조각', '', '누구나 읽는', '우주 책을', '쓰고 싶다.', '', '갈릴레이가', '본 하늘을.'],
    right: ['수식 하나에', '독자가 절반.', '', '그림에게', '맡겨 볼까?'],
  },
  diaryTitle: '여섯 번째 조각 · 새로운 책의 제목',
  diary: [
    '1988년 4월 1일',
    '책이 나왔다. 하필 만우절이다.',
    '몇 해 전부터 물리학을 모르는 사람도 읽는 우주 책을 쓰고 싶었다. 갈릴레이도, 뉴턴도, 아인슈타인도 올려다본 그 하늘이니까.',
    '편집자는 몇 번이고 원고를 돌려보냈다. 어렵다는 것이다. 누가 그러는데, 수식 하나를 넣을 때마다 읽을 사람이 절반으로 준다고 한다.',
    '그래서 수식이 하던 말을 그림에게 맡기기로 했다. 딱 하나, 누구나 얼굴을 알 만큼 유명한 식만 빼고.',
    '추신. 이제는 목소리 대신 컴퓨터가 말해 준다. 원고도 그 컴퓨터에 담겨 있다.',
  ],
  editor: {
    title: '편집자의 쪽지',
    sign: '편집자',
    lines: [
      '선생님, 이번 원고도 잘 읽었어요.',
      '수식 하나마다 읽는 사람이 절반이라는 말, 아시죠?',
      '쪽마다 여백에 적으신 말을 그대로 그림으로 보여 주세요.',
      '꼭 남겨야 한다면 딱 하나, 책을 안 읽는 사람도 아는 식으로요.',
      '추신. 제목의 ‘Short’는 역시 마음에 걸려요. 회의 전에 간추려 알려 주는 걸 ‘브리핑’이라 하잖아요?',
    ],
  },
  screen: ['> 원고.txt', '  시간의 역사'],
  computer: {
    action: '원고 고치기',
    look: '컴퓨터가 켜졌어요. 원고가 열려 있어요.',
    pick: '별 줍기',
    done: '원고를 보낸 컴퓨터. 곁에 새 책이 놓여 있어요.',
    busy: '책이 만들어지고 있어요.',
  },
  board: { look: '분필 낙서. “수식 하나마다, 독자는 절반!”', done: '분필 글씨. “A Brief History of Time”' },
  book: {
    label: '원고',
    title: '원고 고치기',
    page: (i, name) => `${i}쪽 · ${name}`,
    readers: (n) => `읽을 사람 ${n.toLocaleString('ko-KR')}명`,
    note: '여백 메모',
    draw: '그림으로 바꾸기',
    keep: '수식 남기기',
    undo: '수식 되살리기',
    unkeep: '남기기 취소',
    drawn: '메모랑 같은 말을 해요. 읽는 사람이 두 배!',
    wrong: '편집자: “음, 그림이 메모랑 다른 말을 하는데요?”',
    kept: '이 식은 수식 그대로 남겨요.',
    send: '편집자에게 보내기',
    left: (n) => `정하지 않은 쪽이 ${n}개 있어요.`,
    none: '편집자: “다 바꾸셨네요! 하나쯤은 남기고 싶다 하셨잖아요. 누구나 아는 걸로요.”',
    other: '편집자: “그 식은 아는 사람이 많지 않아요. 남길 거면 누구나 아는 식으로요.”',
    cover: {
      title: '이제 제목만 남았어요',
      sub: 'From the Big Bang to Black Holes',
      frame: ['A', 'History of Time'],
      words: ['Short', 'Brief', 'Quick', 'Small'],
      pick: '빈칸에 넣을 낱말을 골라요.',
      publish: '책 펴내기',
      wrong: {
        Short: '편집자: “‘짧은’ 역사라… 어쩐지 키 작은 책 같아요.”',
        Quick: '편집자: “후딱 끝내는 역사는 곤란해요.”',
        Small: '편집자: “너무 겸손한 거 아니에요?”',
      },
      unread: '편집자: “제 쪽지의 추신을 읽어 보셨어요?”',
    },
  },
  hints: [
    '교탁의 컴퓨터에 원고가 있네. 여백 메모를 읽고, 손잡이를 끌어 그림이 같은 말을 하게 해 보게.',
    '메모의 숫자를 그대로 따르게. 두 배 먼 곳의 힘은 4분의 1, 두 배 먼 은하의 빠르기는 두 배일세.',
    '남길 식은 벽의 액자에도 적힌 E = mc² 하나일세. 제목의 ‘Short’는 ‘브리핑’의 Brief로 바꾸게.',
  ],
  reward: {
    title: '여섯 번째 조각을 찾았어요',
    body: [
      '원고를 보내자, 교탁 위에 갓 찍어 낸 책 한 권이 놓였습니다.',
      '“수식 하나에 독자가 절반이라면,\n그림 한 장에는 몇 배가 될까.”',
      '책갈피의 황동 별에 글자 하나가 새겨져 있어요.',
    ],
    letter: 'K',
    ok: '별 간직하기',
  },
  done: {
    title: '여섯 번째 조각을 마쳤어요',
    body: '일기장의 다음 장에 일곱 번째 조각이 적혀 있어요.',
    next: '다음 장 넘기기',
    stay: '더 둘러보기',
  },
};


/**
 * The seventh fragment's dictionary: a Korean–English pocket dictionary with an
 * index tab for each initial. Meanings are listed in the order a real one would
 * give them; the first is the one the diary says to take.
 */
export const DICT = {
  ㄱ: [
    ['가격', ['price', 'cost']],
    ['가차없는', ['relentless', 'merciless', 'ruthless']],
    ['감사', ['thanks', 'gratitude']],
    ['개인', ['individual', 'person', 'private']],
    ['개인적인', ['personal', 'private']],
    ['거리', ['street', 'distance']],
    ['고요한', ['quiet', 'calm', 'still']],
    ['급진적인', ['radical', 'drastic', 'extreme']],
    ['기쁨', ['joy', 'delight']],
  ],
  ㄴ: [
    ['나무', ['tree', 'wood']],
    ['낙관적인', ['optimistic', 'hopeful', 'upbeat']],
    ['날씨', ['weather']],
    ['낯선', ['strange', 'unfamiliar']],
    ['노래', ['song', 'singing']],
  ],
  ㄷ: [
    ['다정한', ['affectionate', 'warm']],
    ['동요하지 않는', ['unmoved', 'steady', 'unshaken']],
    ['두려움', ['fear', 'dread', 'awe']],
    ['둥근', ['round', 'circular']],
  ],
  ㄹ: [
    ['라디오', ['radio']],
    ['레몬', ['lemon']],
    ['로켓', ['rocket']],
  ],
  ㅁ: [
    ['마을', ['village', 'town']],
    ['맑은', ['clear', 'bright']],
    ['먼지', ['dust']],
    ['모험', ['adventure']],
    ['미소', ['smile']],
  ],
  ㅂ: [
    ['바다', ['sea', 'ocean']],
    ['별', ['star']],
    ['보물', ['treasure']],
    ['부드러운', ['soft', 'gentle']],
  ],
  ㅅ: [
    ['사과', ['apple', 'apology']],
    ['산술', ['arithmetic', 'calculation', 'reckoning']],
    ['수심 어린', ['pensive', 'worried', 'sorrowful']],
    ['시간', ['time', 'hour']],
  ],
  ㅇ: [
    ['아침', ['morning', 'breakfast']],
    ['열광적인', ['enthusiastic', 'frenzied', 'fervent']],
    ['우주', ['universe', 'space']],
    ['웃음', ['laughter', 'laugh', 'smile']],
    ['의자', ['chair', 'seat']],
  ],
  ㅈ: [
    ['자애로운', ['benevolent', 'merciful', 'kindly']],
    ['절충적인', ['eclectic', 'compromising', 'mixed']],
    ['정직한', ['honest', 'upright']],
    ['질서 있는', ['orderly', 'regular', 'systematic']],
  ],
  ㅊ: [
    ['차', ['tea', 'car']],
    ['창문', ['window']],
    ['책', ['book']],
    ['친절한', ['kind', 'friendly', 'helpful']],
  ],
  ㅋ: [
    ['카메라', ['camera']],
    ['커튼', ['curtain']],
    ['콩', ['bean', 'pea']],
  ],
  ㅌ: [
    ['탑', ['tower', 'pagoda']],
    ['태양', ['sun']],
    ['토끼', ['rabbit', 'hare']],
  ],
  ㅍ: [
    ['파도', ['wave', 'surf']],
    ['편지', ['letter']],
    ['풍선', ['balloon']],
  ],
  ㅎ: [
    ['하늘', ['sky', 'heaven']],
    ['한국', ['Korea']],
    ['협력하는', ['cooperative', 'collaborative', 'joint']],
    ['호수', ['lake']],
    ['희망', ['hope', 'wish']],
  ],
};
export const TABS = Object.keys(DICT);

/** The words the interpreter underlined, in the order they appear on the note. */
export const WORDS = ['급진적인', '열광적인', '수심 어린', '동요하지 않는', '자애로운', '웃음', '개인', '협력하는', '낙관적인', '두려움', '친절한', '질서 있는', '가차없는', '절충적인', '산술'];

/** The note itself: strings are plain text, numbers point into WORDS. */
export const MEMO = [
  ['박사님, 처음 오시는 나라가 궁금하시다기에 몇 자 적습니다.'],
  ['이곳에는 ', 0, ' 사람들이 많습니다. 동시에 아주 뜨겁고 ', 1, ' 나라이기도 하지요. 걱정이 많아 가끔은 ', 2, ' 목소리를 내지만, 막상 일이 닥치면 ', 3, ' 모습을 보여 줍니다.'],
  [4, ' 미소를 띠고 ', 5, '이 많기도 합니다. ', 6, '의 일에도 힘쓰지만 서로 ', 7, ' 모습도 보여 줍니다.'],
  [8, ' 사람들이라 별로 ', 9, '이 없어 보입니다. ', 10, ', ', 11, ' 사람들입니다. 옳지 않은 일에는 ', 12, ' 모습을 보이지만, 대부분의 일에는 ', 13, ' 모습을 보이기도 합니다.'],
  ['아, ', 14, '도 아주 잘해요!'],
];

/** The letter a meaning gives: its first. */
export const initial = (meaning) => meaning[0].toUpperCase();
export const meaningsOf = (word) => {
  for (const tab of TABS) for (const [head, means] of DICT[tab]) if (head === word) return means;
  return null;
};
export const COUNTRY = 'REPUBLICOFKOREA';

export const CH7 = {
  n: 7,
  heading: '일곱 번째 조각',
  title: '더 넓은 세계로',
  startTip: '일기장의 새 장을 읽어 보세요.',
  doneTip: '일기장의 다음 장을 넘겨 보세요.',
  pages: {
    left: ['일곱 번째 조각', '', '처음 가는', '나라로', '떠난다.', '', '온통 한글!', '', '한영사전이', '있어 다행.'],
    right: ['밑줄 친 말을', '찾아보자.', '', '뜻이 여러 개면', '제일 처음 것.'],
  },
  diaryTitle: '일곱 번째 조각 · 더 넓은 세계로',
  diary: [
    '1990년 9월 7일',
    '내일 아침, 처음 가 보는 나라로 떠난다. 3박 4일 동안 환영 만찬에도 가고, ‘우주의 기원’을 주제로 강연도 한다.',
    '어떤 나라인지 궁금해서 통역을 맡아 줄 분께 물었더니 쪽지를 보내왔다. 그런데 이게 웬일인가. 온통 한글이다. 나는 한글을 읽을 줄 모른다!',
    '다행히 책상 위에 한영사전이 놓여 있다. 밑줄 친 말만이라도 찾아보자. 뜻이 여러 개일 때는 제일 처음 나오는 뜻이 맞겠지 뭐.',
    '추신. 쪽지 끝에 ‘작은 장난을 숨겨 놓았다’고 적혀 있다. 무슨 장난일까.',
  ],
  memo: {
    title: '통역사의 쪽지',
    sign: '통역 담당',
    post: '추신. 박사님이 수수께끼를 좋아하신다기에 밑줄 친 말들에 작은 장난을 숨겨 놓았습니다. 심심하실 때 풀어 보세요.',
    open: '사전 펴기',
  },
  board: { look: '분필 글씨. “9월 10일 · 우주의 기원”, 그리고 물음표.', done: '분필 글씨. “REPUBLIC OF KOREA”' },
  dict: {
    label: '한영사전',
    title: '한영사전',
    unread: '찾아볼 말이 아직 없어요. 앞자리에 놓인 통역사의 쪽지를 먼저 보세요.',
    tabs: '초성 찾아보기',
    hint: '찾을 말을 누르면 지울 수 있어요. 낱말의 뜻을 눌러 고르세요.',
    notUnderlined: (word) => `‘${word}’은(는) 쪽지에서 밑줄 친 말이 아니에요.`,
    found: (word, meaning) => `${word} → ${meaning}`,
    muddled: '글자는 다 모였는데 말이 되지 않아요. 일기에는 뭐라고 적혀 있었죠?',
    assist: '나머지는 사전을 훑어 찾기',
    solved: '통역사가 숨겨 놓은 장난은 이 나라의 이름이었어요.',
    close: '사전 덮기',
    empty: '비어 있어요',
  },
  hints: [
    '앞자리에 통역사의 쪽지가 있고, 맞은편 책상에 한영사전이 놓여 있네. 쪽지의 밑줄 친 말을 사전에서 하나씩 찾아보게.',
    '일기에 적어 두었지. 뜻이 여러 개면 제일 처음 나오는 것을 고르게. 그렇게 모이는 글자들의 모양을 눈여겨보게.',
    '처음 여덟 글자는 REPUBLIC일세. 쪽지가 이야기하던 그 나라의 이름이지. 나머지도 같은 방식으로 이어진다네.',
  ],
  reward: {
    title: '일곱 번째 조각을 찾았어요',
    body: [
      '사전을 덮자 책장 사이에서 황동 별이 올라왔습니다.',
      '“이름을 알고 나니,\n처음 가는 길이 덜 낯설었다.”',
      '별에 글자 하나가 새겨져 있어요.',
    ],
    letter: 'G',
    ok: '별 간직하기',
  },
  done: {
    title: '일곱 번째 조각을 마쳤어요',
    body: '일기장의 다음 장에 여덟 번째 조각이 적혀 있어요.',
    next: '다음 장 넘기기',
    stay: '더 둘러보기',
  },
};

// ----------------------------------------------------------- eighth ----
/** What has to be said, and the keys the machine lights one after another. */
export const SPEAK = 'HELP';
export const KEYS = [['A', 'B', 'C', 'D', 'E', 'F'], ['G', 'H', 'I', 'J', 'K', 'L'], ['M', 'N', 'O', 'P', 'Q', 'R'], ['S', 'T', 'U', 'V', 'W', 'X'], ['Y', 'Z', '␣', '⌫']];

/** Words the machine offers once a letter is typed: [word, how often it is used]. */
export const LEXICON = [
  ['HELP', 5], ['HOLE', 6], ['HOME', 4], ['HELLO', 3], ['HAPPY', 2], ['HEART', 2], ['HOT', 2], ['HERE', 3], ['HOW', 3],
  ['BLACK', 4], ['BANG', 3], ['BEGIN', 2], ['BOOK', 3], ['BREATH', 2], ['TIME', 6], ['THE', 8], ['THANK', 5], ['THANKS', 4], ['THIS', 3],
  ['THAT', 3], ['TO', 5], ['TODAY', 2], ['WATER', 5], ['WHY', 3], ['WHAT', 3], ['WE', 3], ['WAIT', 3], ['WITH', 3], ['YES', 5], ['YOU', 4],
  ['NO', 5], ['NOW', 3], ['NURSE', 4], ['PLEASE', 5], ['PAIN', 3], ['AIR', 5], ['AND', 6], ['ALL', 3], ['ASK', 2], ['COLD', 2], ['COME', 3],
  ['DOCTOR', 5], ['DO', 3], ['EARTH', 2], ['FAST', 2], ['FOR', 4], ['GOOD', 3], ['GO', 3], ['IT', 4], ['IS', 6], ['KEEP', 2], ['LIGHT', 3],
  ['MORE', 3], ['ME', 4], ['MY', 4], ['OK', 2], ['ON', 3], ['STAY', 2], ['STOP', 3], ['SO', 2], ['SLOW', 2], ['UP', 2], ['UNIVERSE', 3],
];

export const CH8 = {
  n: 8,
  heading: '여덟 번째 조각',
  title: '미소로 그리는 대화',
  startTip: '일기장의 새 장을 읽어 보세요.',
  doneTip: '일기장의 마지막 장을 넘겨 보세요.',
  pages: {
    left: ['여덟 번째 조각', '', '날짜는', '적지 못했다.', '', '숨 하나,', '움직임 하나,', '말 하나.'],
    right: ['2초에 한 번.', '', '도와 달라는', '한마디가', '얼마나 걸릴까.'],
  },
  diaryTitle: '여덟 번째 조각 · 미소로 그리는 대화',
  diary: [
    '(날짜는 적지 못했다.)',
    '제네바의 연구소에 갔다가 폐렴에 걸렸다. 숨을 쉬기 어려워 기계의 도움을 받아야 했고, 목에 관을 꽂는 수술을 받았다. 이제 나는 소리를 낼 수 없다.',
    '글자판이 하나 생겼다. 곁의 사람이 글자를 하나씩 짚어 가다가 내가 눈썹을 올리면 그 글자다. 한마디 하는 데 한참 걸린다.',
    '곧 새로운 기계가 온다고 한다. 화면에서 글자판이 저절로 훑고 지나가고, 내가 몸의 한 군데로 신호를 보내 글자를 고르는 방식이다. 기술자가 설명서를 놓고 갔다.',
    '숨이 짧아서 오래 걸리는 말은 하지 못한다. 한 번 움직이는 데 2초. 같은 일이 또 생기면, 나는 “도와줘요” 한마디를 하는 데 얼마나 걸릴까.',
  ],
  manual: {
    title: '기술자의 설명서',
    sign: '기술 담당',
    lines: [
      '1. 글자판은 줄을 위에서부터 차례로 비춥니다.',
      '2. 쓸 글자가 있는 줄이 비춰질 때 신호를 보내면, 그 줄의 글자를 하나씩 비춥니다.',
      '3. 쓸 글자가 비춰질 때 한 번 더 신호를 보내면 화면에 글자가 쓰입니다.',
      '4. 신호를 보낸 뒤에는 근육이 쉬도록 잠시 신호를 받지 않습니다.',
      '5. 글자를 하나라도 쓰면 맨 윗줄에 이어질 낱말들이 나타납니다. 낱말도 같은 방법으로 고릅니다.',
    ],
  },
  board: { look: '분필 그림. 글자판 카드 한 장, 그 위로 치켜 올린 눈썹.', done: '분필 글씨. “HELP”' },
  computer: {
    look: '컴퓨터 화면에 “말하는 기계”라고 떠 있어요.',
    action: '말하는 기계 켜기',
    done: '컴퓨터 화면에 “HELP”가 남아 있어요.',
    manual: '먼저 앞자리의 설명서를 읽어 보면 좋겠어요.',
  },
  scan: {
    label: '말하는 기계',
    title: '말하는 기계',
    goal: '해야 할 말: “도와줘요” (영어로)',
    start: '쓸 수 있는 신호는 아래 버튼 하나뿐이에요. 원하는 줄이 비춰질 때, 그다음 원하는 글자가 비춰질 때 눌러요.',
    press: '미소 짓기',
    rest: '쉬는 중',
    breath: '숨',
    breathOut: '숨이 차서 말을 잇지 못했어요. 숨을 고르고 다시 해 봐요.',
    solved: (seconds) => `“HELP” — 첫 글자를 쓰고 ${seconds}초 만에 말했어요.`,
    slow: '글자를 하나씩 끝까지 고르면 이 글자판으로도 스무 초가 넘게 걸려요.',
    close: '닫기',
  },
  heard: '“…듣고 있었네.” 어디선가 선생님의 목소리가 들리더니, 교탁에 응급 상자가 놓였어요.',
  kit: { look: '하얀 응급 상자. 뚜껑에 빨간 십자가 있어요.', open: '응급 상자를 열어 보기' },
  hints: [
    '앞자리에 기술자의 설명서가 놓여 있네. 기계가 글자를 어떻게 고르게 하는지 먼저 읽어 보게. 그다음 교탁의 컴퓨터를 켜 보고.',
    '글자를 하나만 써도 맨 윗줄에 이어질 낱말이 나타난다네. 낱말도 글자처럼, 줄이 비춰질 때 한 번, 낱말이 비춰질 때 한 번 누르면 되지.',
    '“도와줘요”는 영어로 HELP일세. 글자를 네 번 고르면 숨이 모자라니, H만 쓰고 맨 윗줄에서 HELP를 고르게.',
  ],
  reward: {
    title: '여덟 번째 조각을 찾았어요',
    body: [
      '응급 상자의 뚜껑을 열자 황동 별이 놓여 있었습니다.',
      '“한마디가 닿기까지 오래 걸려도,\n말은 닿는다.”',
      '별에 글자 하나가 새겨져 있어요.',
    ],
    letter: 'I',
    ok: '별 간직하기',
  },
  done: {
    title: '여덟 번째 조각을 마쳤어요',
    body: '여덟 개의 별이 모두 모였어요.\n일기장의 마지막 장을 넘겨 보세요.',
    next: '마지막 장 넘기기',
    stay: '더 둘러보기',
  },
};

// -------------------------------------------------------- the last page ----
/** Every star's letter and the fragment it came from. */
export const STARS = [CH1, CH2, CH3, CH4, CH5, CH6, CH7, CH8].map((c) => ({ n: c.n, letter: c.reward.letter, title: c.title }));

/** The last page's eight lines, top to bottom; the matching stars' letters read down to the name. */
export const LAST = [
  { n: 2, line: '“아인슈타인”이라 불리던 소년 시절' },
  { n: 4, line: '시간을 거꾸로 돌려 한 점으로 모은 우주' },
  { n: 3, line: '강 위에서 구령을 외치던 타수' },
  { n: 1, line: '갈릴레이가 떠난 지 삼백 년이 되던 날의 탄생' },
  { n: 6, line: '수식은 하나만 남기고 그림으로 푼 책' },
  { n: 8, line: '눈썹으로, 뺨으로, 한 글자씩 하던 말' },
  { n: 5, line: '끝이 없어서 경계도 없는 지도' },
  { n: 7, line: '한글 쪽지와 한영사전, 처음 가 본 나라' },
];
export const NAME = 'SHAWKING';

export const CH9 = {
  n: 9,
  heading: '마지막 장',
  title: '이름 부르기',
  startTip: '일기장의 마지막 장을 읽어 보세요.',
  doneTip: '이름을 불러 주었어요. 기록을 볼 수 있어요.',
  pages: {
    left: ['마지막 장', '', '여덟 줄에', '여덟 조각.', '', '글자를', '줄 순서대로.'],
    right: ['이름을', '불러 주세요.'],
  },
  diaryTitle: '마지막 장 · 이름 부르기',
  diary: [
    '여덟 조각을 모두 모은 분께.',
    '내 이야기를 여덟 줄로 적어 두었습니다. 줄마다 알맞은 조각이 하나씩 들어갑니다.',
    '조각에 새겨진 글자를 줄 순서대로 읽어 주세요. 그것이 내 이름입니다.',
    '그 이름을 불러 주는 분께, 약속대로 장학금을 맡기겠습니다.',
  ],
  open: '조각 놓기',
  name: {
    label: '마지막 장',
    title: '마지막 장',
    hint: '조각을 고르고, 알맞은 줄을 눌러 놓아요. 놓은 조각을 다시 누르면 돌아와요.',
    wrong: '아직 이름이 되지 않아요. 붉게 표시된 줄의 조각을 다시 살펴봐요.',
    solved: '조각의 글자를 줄 순서대로 읽으면, 이름이 돼요.',
    call: '이름 부르기',
    close: '닫기',
    empty: '비어 있어요',
  },
  board: { look: '분필 글씨. “마지막 수업” — 별 여덟 개가 줄지어 있어요.', done: '분필 글씨. “S. HAWKING”' },
  hints: [
    '마지막 장에는 내 이야기가 여덟 줄로 적혀 있다네. 줄마다 알맞은 조각을 하나씩 놓아 보게.',
    '각 줄은 자네가 지나온 조각 하나를 가리킨다네. 조각의 제목과 줄의 내용을 견주어 보게.',
    '조각마다 새겨진 글자를 위에서부터 아래로 읽으면 이름이 되지.',
  ],
  done: {
    title: '이름을 불러 주었어요',
    body: '“S. HAWKING” — 이 교실은 스티븐 호킹의 것이었어요.\n약속대로 장학금은 이름을 불러 준 당신에게 맡겨요.\n\n교탁 서랍을 열어 보니 봉투가 한 통 들어 있어요. 겉에는 “1939”라고만 적혀 있어요.',
    record: '그동안의 기록 보기',
    stay: '교실 더 둘러보기',
    again: '처음부터 다시',
  },
};
