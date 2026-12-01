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
  doneTip: '다음 조각은 만들고 있어요.',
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
    body: '다음 조각 “새로운 책의 제목”은 만들고 있어요.\n문제의 흐름이 자연스러웠는지 알려 주세요.',
    stay: '더 둘러보기',
    again: '처음부터 다시',
  },
};
