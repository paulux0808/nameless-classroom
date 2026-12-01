// The record shown when Part 1 ends: who the classroom belonged to, and which
// real facts each fragment's puzzle came from. Facts were checked against
// Britannica, the University of Cambridge and Hawking's own accounts; add a motif
// when a chapter is built.

export const RECORD = {
  kicker: '네임리스 1편 · 끝맺음 기록',
  name: '스티븐 호킹',
  latin: 'Stephen Hawking',
  years: '1942. 1. 8 – 2018. 3. 14',
  about: [
    '영국의 이론물리학자. 옥스퍼드에서 태어나 케임브리지에서 우주의 시작과 블랙홀을 연구했어요.',
    '스물한 살에 근육이 점점 굳는 병을 진단받았지만 평생 연구를 이어 갔어요.',
  ],
  works: [
    '1974년, 블랙홀도 입자를 내보내며 서서히 사라질 수 있다고 내다봤어요. 지금은 ‘호킹 복사’라고 불러요.',
    '1979년부터 2009년까지 케임브리지의 루커스 수학 석좌교수였어요. 한때 뉴턴이 앉았던 자리예요.',
    '1988년에 《시간의 역사》를 펴내 우주 이야기를 많은 사람에게 들려줬어요.',
  ],
  motifs: [
    {
      title: '별이 된 지 삼백 년',
      puzzle: '망원경 속 유리 그림 → 벽의 액자 → 상자의 날짜 자물쇠',
      facts: [
        '호킹은 갈릴레이가 세상을 떠난 지 꼭 삼백 년이 되는 1942년 1월 8일에 태어났어요. 호킹 자신도 자서전에서 이 우연을 이야기했어요.',
        '갈릴레이는 1610년 1월, 직접 만든 망원경으로 목성 곁의 위성 넷을 발견했어요. 지금 이오, 유로파, 가니메데, 칼리스토라고 불러요.',
      ],
    },
    {
      title: '친구들이 붙인 별명',
      puzzle: '친구 다섯의 쪽지 → 벽의 액자 → 칠판 자리표의 남는 이름표',
      facts: [
        '호킹은 런던 북쪽 도시의 세인트올번스 학교를 다녔는데, 친구들이 그를 ‘아인슈타인’이라고 불렀어요. 글씨가 선생님들의 골칫거리였고 반에서 중간쯤이었다고 스스로 돌아봤어요.',
        '자서전에는 열두 살 때 한 친구가 다른 친구에게, 그가 커서 아무것도 못 될 거라는 데 사탕 한 봉지를 걸었다는 이야기도 있어요.',
      ],
    },
    { title: '대학의 스포츠팀' },
    { title: '한 점에 대한 연구' },
    { title: '낯선 지도' },
    { title: '새로운 책의 제목' },
    { title: '더 넓은 세계로' },
    { title: '미소로 그리는 대화' },
  ],
};
