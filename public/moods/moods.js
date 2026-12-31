'use strict';
// 무드 미터 (참고: docs/reference/mood-meter.webp). 가로는 기분 좋음, 세로는 기운. 칸마다 구의 움직임을 식으로 정함
// 맨 윗줄이 기운이 가장 높고, 왼쪽이 가장 언짢음
const MOOD_GRID = [
  ['Enraged 격분', 'Panicked 공황', 'Stressed 스트레스', 'Jittery 초조', 'Shocked 충격', 'Surprised 놀람', 'Upbeat 들뜸', 'Festive 축제 기분', 'Exhilarated 짜릿함', 'Ecstatic 황홀'],
  ['Livid 노발대발', 'Furious 격노', 'Frustrated 좌절', 'Tense 긴장', 'Stunned 얼떨떨', 'Hyper 들썩임', 'Cheerful 쾌활', 'Motivated 의욕', 'Inspired 영감', 'Elated 의기양양'],
  ['Fuming 부글부글', 'Frightened 겁먹음', 'Angry 화남', 'Nervous 불안', 'Restless 안절부절', 'Energized 기운참', 'Lively 생기', 'Enthusiastic 열정', 'Optimistic 낙관', 'Excited 신남'],
  ['Anxious 걱정 가득', 'Apprehensive 우려', 'Worried 근심', 'Irritated 짜증', 'Annoyed 거슬림', 'Pleased 흐뭇', 'Happy 행복', 'Focused 집중', 'Proud 뿌듯', 'Thrilled 설렘'],
  ['Repulsed 역겨움', 'Troubled 심란', 'Concerned 염려', 'Uneasy 찜찜', 'Peeved 언짢음', 'Pleasant 기분 좋음', 'Joyful 기쁨', 'Hopeful 희망', 'Playful 장난기', 'Blissful 더없는 행복'],
  ['Disgusted 혐오', 'Glum 침울', 'Disappointed 실망', 'Down 처짐', 'Apathetic 무심', 'At ease 편안', 'Easygoing 느긋', 'Content 만족', 'Loving 애정', 'Fulfilled 충만'],
  ['Pessimistic 비관', 'Morose 시무룩', 'Discouraged 낙담', 'Sad 슬픔', 'Bored 지루', 'Calm 차분', 'Secure 안심', 'Satisfied 흡족', 'Grateful 감사', 'Touched 뭉클'],
  ['Alienated 소외', 'Miserable 비참', 'Lonely 외로움', 'Disheartened 풀 죽음', 'Tired 피곤', 'Relaxed 이완', 'Chill 여유', 'Restful 쉼', 'Blessed 복됨', 'Balanced 균형'],
  ['Despondent 의기소침', 'Depressed 우울', 'Sullen 뚱함', 'Exhausted 기진', 'Fatigued 지침', 'Mellow 누그러짐', 'Thoughtful 생각에 잠김', 'Peaceful 평화', 'Comfy 포근', 'Carefree 걱정 없음'],
  ['Despair 절망', 'Hopeless 가망 없음', 'Desolate 쓸쓸', 'Spent 탈진', 'Drained 방전', 'Sleepy 졸림', 'Complacent 안주', 'Tranquil 고요', 'Cozy 아늑', 'Serene 평온'],
].map((row) => row.map((cell) => { const cut = cell.indexOf(' ', cell.startsWith('At ') ? 3 : 0); return { en: cell.slice(0, cut), ko: cell.slice(cut + 1) }; }));

const MOOD_SPIN_FROM = 0.2;   // 기쁨 × 기운이 이보다 클 때만 구가 돎 @user

// pleasant · energy 는 -1 ~ 1. 돌려주는 값은 orb.js 가 읽는 움직임
function moodMotion(pleasant, energy) {
  const hi = Math.max(0, energy), lo = Math.max(0, -energy), pos = Math.max(0, pleasant), neg = Math.max(0, -pleasant);
  const joy = pos * hi, lift = (energy + 1) / 2;
  return {
    spin: joy > MOOD_SPIN_FROM ? 0.25 + 1.3 * joy : 0,      // 회전: 기쁘고 신날 때만
    bounce: 0.07 * joy,                                     // 통통 튐
    jitter: 0.045 * neg * hi,                               // 잘게 떨림: 화 · 불안
    scatter: 0.05 * neg * (0.4 + 0.6 * Math.abs(energy)),   // 점이 흐트러짐: 언짢음
    droop: 0.5 * neg * lo,                                  // 가라앉음(작아지고 조금 내려감): 슬픔 · 지침
    relief: 0.03 + 0.1 * neg * hi + 0.06 * pos * lo,           // 무리가 패이고 솟음: 화 · 불안은 크게, 편안은 부드럽게
    sway: 0.16 * pos * lo,                                  // 느리게 좌우로 흔들림: 편안
    wave: 0.012 + 0.035 * hi + 0.012 * pos * lo,            // 무리가 오므라드는 정도
    rate: 0.7 + 5 * lift ** 1.5,                            // 오므라드는 빠르기
    light: 0.7 + 0.55 * lift - 0.12 * neg * lo,             // 밝기
    size: 1 + 0.05 * energy - 0.04 * neg * lo,              // 구 크기
    dot: 0.85 + 0.9 * hi,                                   // 점 크기: 기운이 높을수록 큼
    hot: 0.5 * joy,                                         // 흰빛 쪽
  };
}

const MOODS = {};
MOOD_GRID.forEach((row, r) => row.forEach((cell, c) => {
  cell.pleasant = (c - 4.5) / 4.5; cell.energy = (4.5 - r) / 4.5;
  cell.motion = moodMotion(cell.pleasant, cell.energy);
  MOODS[cell.en.toLowerCase()] = cell;
}));
