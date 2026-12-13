import { EP2_SONGS, GRADES_ORDER } from '../data/episodes';
import { GameState, RegionCode, StoryLine, Trainee } from '../types/game';
import { tr } from '../i18n';

const getRegionLabel = (cat: RegionCode) => {
  if (cat === 'K') return tr('Korea (K-Group)', 'Korea (K-Group)', '한국 (K-그룹)');
  if (cat === 'J') return tr('Jepang (J-Group)', 'Japan (J-Group)', '일본 (J-그룹)');
  return tr('Global (G-Group)', 'Global (G-Group)', '글로벌 (G-그룹)');
};

export function buildAuditionStory(
  bias: Trainee,
  auditionMates: Trainee[]
): StoryLine[] {
  const matesText = auditionMates.map((m) => m.name).join(', ');
  const groupLabel = getRegionLabel(bias.cat);

  return [
    {
      scene: 'practice',
      speaker: bias.name,
      text: tr(
        'Hari pertama sebagai trainee... Banyak sekali orang berbakat dan cantik di sini.',
        'First day as an idol trainee... There are so many talented and good looking people here.',
        '연습생으로서의 첫날... 여기엔 재능 있고 예쁜 사람이 정말 많아.'
      ),
    },
    {
      scene: 'practice',
      speaker: bias.name,
      text: tr(
        'Aku terlihat biasa saja dibanding mereka... Apa aku bisa bertahan?',
        'I look so mediocre compared to them... Will I be able to survive?',
        '그들에 비하면 난 너무 평범해 보여... 나, 살아남을 수 있을까?'
      ),
    },
    {
      scene: 'stage',
      speaker: 'MC Kenny',
      text: tr(
        `Selamat datang di National Producer : XI! Malam ini kita membuka audisi perdana. Kamu memilih mendukung ${groupLabel} dengan Bias pilihanmu: ${bias.name}!`,
        `Welcome to National Producer : XI! Tonight we kick off the grand premiere auditions. You chose to support ${groupLabel} with your 1-Pick Bias: ${bias.name}!`,
        `National Producer : XI에 오신 것을 환영합니다! 오늘 밤 대망의 첫 오디션이 열립니다. ${groupLabel} 소속의 최애 연습생 ${bias.name}님을 선택하셨습니다!`
      ),
    },
    {
      speaker: tr('Narator', 'Narrator', '내레이터'),
      text: tr(
        `Saat ini belum ada peringkat maupun voting penonton. Untuk audisi evaluasi awal, ${bias.name} diacak satu grup bersama ${matesText} (${auditionMates.length + 1} anggota ${groupLabel}).`,
        `There are no rankings or audience votes yet. For the initial evaluation audition, ${bias.name} has been grouped with ${matesText} (${auditionMates.length + 1} members of ${groupLabel}).`,
        `아직 순위나 관객 투표는 시작되지 않았습니다. 첫 등급 평가 오디션을 위해 ${bias.name}님은 ${matesText}님과 한 팀(${groupLabel} ${auditionMates.length + 1}인조)으로 배정되었습니다.`
      ),
    },
    {
      speaker: bias.name,
      text: tr(
        `"Aku gugup sekaligus bersemangat tampil bareng ${matesText}! Tolong percaya dan dukung tim ${groupLabel} kami, National Producer!"`,
        `"I'm both nervous and excited to perform alongside ${matesText}! Please believe in us and support our ${groupLabel} team, National Producer!"`,
        `"${matesText} 언니·동생들과 함께 무대에 서니 떨리면서도 설레요! 국민 프로듀서님, 저희 ${groupLabel} 팀을 믿고 응원해 주세요!"`
      ),
    },
    {
      speaker: tr('Mentor Utama', 'Head Mentor', '수석 멘토'),
      text: tr(
        `Tunjukkan kemampuan grup ${bias.cat} kalian. Mainkan panggung audisi sekarang untuk menentukan penempatan Kelas A, B, C, D, atau F!`,
        `Show us what ${bias.cat}-Group is made of. Play the audition stage now to earn your initial placement in Class A, B, C, D, or F!`,
        `${bias.cat}-그룹의 실력을 보여주세요. 지금 오디션 무대를 플레이하고 A, B, C, D, F 초기 등급을 결정하세요!`
      ),
    },
  ];
}

export function buildThemeSongStory(
  bias: Trainee,
  _auditionMates?: Trainee[]
): StoryLine[] {
  return [
    {
      speaker: 'MC Kenny',
      text: tr(
        'Selamat datang di Episode 2: Evaluasi Theme Song "PICK THE XI"! Di misi ini seluruh 96 peserta dinilai ulang secara individu dan kelas A–F akan diatur kembali.',
        'Welcome to Episode 2: Theme Song Evaluation "PICK THE XI"! In this mission all 96 trainees are re-assessed individually and Classes A–F will be reshuffled.',
        '2화 테마송 평가 "PICK THE XI"에 오신 것을 환영합니다! 이번 미션에서는 96명의 모든 참가자가 개별 재평가를 받아 A–F 등급이 새롭게 재배치됩니다.'
      ),
    },
    {
      speaker: tr('Mentor Vokal & Dance', 'Vocal & Dance Mentors', '보컬·댄스 멘토'),
      text: tr(
        'Setelah kelas A–F baru diumumkan, peserta terbaik tiap grup K-J-G akan berduel untuk menjadi CENTER resmi Theme Song "PICK THE XI" (+1.000 poin)!',
        'After the new Classes A–F are announced, the top scorer in each K-J-G group will duel to become the official "PICK THE XI" CENTER (+1,000 pts)!',
        '새 A–F 등급 발표 후 K·J·G 각 그룹 최고 득점자가 대결을 펼쳐 테마송 "PICK THE XI" 공식 센터(+1,000점) 자리를 두고 맞붙습니다!'
      ),
    },
    {
      speaker: tr('Ruang Latihan Individu', 'Solo Practice Room', '개인 연습실'),
      text: tr(
        `${bias.name} (Kelas ${bias.grade}) berlatih keras seorang diri mematangkan vokal dan koreografi demi menembus Kelas A dan posisi Center PICK THE XI.`,
        `${bias.name} (Class ${bias.grade}) trains relentlessly all on her own, honing vocals and choreography to reach Class A and the PICK THE XI Center spot.`,
        `${bias.name}(${bias.grade}클래스)님은 A클래스 진입과 PICK THE XI 센터 자리를 목표로 홀로 보컬과 안무를 완벽히 갈고닦고 있습니다.`
      ),
    },
  ];
}

export function buildEp3BattleDrama(
  bias: Trainee,
  trainees: Trainee[],
  state: GameState
): { lines: StoryLine[]; initPatch: Partial<GameState> } {
  const song = EP2_SONGS[state.ep2SongIdx ?? 0];
  const team = [
    bias,
    ...trainees.filter((t) => state.ep2SupportIds.includes(t.id)),
  ];

  const fM = team.find((m) => m.grade === 'F') || team[team.length - 1];
  const lC =
    team.find((m) => m.id !== bias.id && m.arch === 'Leader') ||
    team.find((m) => m.id !== bias.id) ||
    bias;
  const vC =
    team
      .slice()
      .sort(
        (a, b) =>
          GRADES_ORDER.indexOf(a.grade) - GRADES_ORDER.indexOf(b.grade)
      )
      .find((m) => m.id !== bias.id) ||
    team[1] ||
    bias;
  const multi = new Set(team.map((m) => m.cat)).size > 1;

  const initPatch: Partial<GameState> = {
    phase: 'BATTLE',
    ep2Chem: 55 + song.chem,
    ep2StageBonus: song.bonus,
    ep2UnderdogViral: false,
    ep2BiasSpotlight: false,
  };

  const lines: StoryLine[] = [
    {
      speaker: tr('MC Kenny · Group Battle', 'MC Kenny · Group Battle', 'MC 케니 · 그룹 배틀'),
      text: tr(
        `Episode 3 Group Battle dimulai! Voting penonton studio & online resmi dibuka. Member dengan vote penonton terbanyak akan mendongkrak skor tim "${state.ep2GroupName}"!`,
        `Episode 3 Group Battle begins! Live studio & online voting is officially open. The member with the highest audience votes will supercharge "${state.ep2GroupName}"'s team score!`,
        `3화 그룹 배틀이 시작됩니다! 현장 관객 및 온라인 투표가 공식 오픈되었습니다. 현장 최다 득표 멤버가 "${state.ep2GroupName}" 팀의 점수를 크게 끌어올립니다!`
      ),
    },
    {
      speaker: multi
        ? tr('Kendala Bahasa K-J-G', 'K-J-G Language Barrier', 'K·J·G 언어 장벽')
        : tr('Diskusi Ruang Latihan', 'Practice Room Huddle', '연습실 팀 회의'),
      text: multi
        ? tr(
            `Latihan sempat tersendat karena perbedaan bahasa antar anggota. Siapa yang ditunjuk sebagai Leader grup ${state.ep2GroupName}?`,
            `Rehearsal hit a snag due to language differences among members. Who will be appointed Leader of ${state.ep2GroupName}?`,
            `멤버들 간의 언어 차이로 연습이 잠시 난관에 부딪혔습니다. ${state.ep2GroupName} 팀의 리더로 누구를 임명할까요?`
          )
        : tr(
            `Tekanan duel memuncak! Siapa yang memimpin sebagai Leader grup ${state.ep2GroupName}?`,
            `Duel pressure is mounting! Who steps up to lead ${state.ep2GroupName}?`,
            `배틀의 긴장감이 최고조에 달했습니다! ${state.ep2GroupName} 팀을 이끌 리더는 누구인가요?`
          ),
      choices: [
        {
          label: tr(
            `Tunjuk ${lC.name} sebagai Leader utama`,
            `Appoint ${lC.name} as main Leader`,
            `${lC.name}님을 메인 리더로 선출한다`
          ),
          effectHint: tr(
            'Menenangkan ketegangan tim (+15 Chemistry)',
            'Calms team tension (+15 Chemistry)',
            '팀 긴장 완화 (+15 케미)'
          ),
          action: (s) => ({
            ep2Roles: { ...s.ep2Roles, leader: lC.name },
            ep2Chem: s.ep2Chem + 15,
          }),
        },
        {
          label: tr(
            `Jadikan ${bias.name} (Bias) sebagai Leader`,
            `Make ${bias.name} (Bias) the Leader`,
            `${bias.name}(최애)님을 리더로 세운다`
          ),
          effectHint: tr(
            'Bias Spotlight aktif (+5 Chemistry)',
            'Bias Spotlight active (+5 Chemistry)',
            '최애 스포트라이트 발동 (+5 케미)'
          ),
          action: (s) => ({
            ep2Roles: { ...s.ep2Roles, leader: bias.name },
            ep2Chem: s.ep2Chem + 5,
            ep2BiasSpotlight: true,
          }),
        },
        {
          label: tr(
            'Terapkan sistem Co-Leader lintas negara K-J-G',
            'Use a cross-region K-J-G Co-Leader system',
            'K·J·G 다국적 공동 리더 체제를 도입한다'
          ),
          effectHint: tr(
            'Komunikasi antar-region mulus (+20 Chemistry)',
            'Smooth cross-region communication (+20 Chemistry)',
            '권역 간 원활한 소통 (+20 케미)'
          ),
          action: (s) => ({
            ep2Roles: { ...s.ep2Roles, leader: tr('Co-Leader Tim', 'Team Co-Leaders', '팀 공동 리더') },
            ep2Chem: s.ep2Chem + 20,
          }),
        },
      ],
    },
    {
      speaker: tr('Penentuan Main Vocal', 'Main Vocal Selection', '메인 보컬 결정'),
      text: tr(
        `${fM.name} (Kelas ${fM.grade}) ingin mencoba bagian nada tinggi utama, sementara ${vC.name} (Kelas ${vC.grade}) juga mengincarnya.`,
        `${fM.name} (Class ${fM.grade}) wants to try the climax high-note part, while ${vC.name} (Class ${vC.grade}) is aiming for it too.`,
        `${fM.name}(${fM.grade}클래스)님이 하이라이트 고음 파트에 도전하고 싶어 하지만, ${vC.name}(${vC.grade}클래스)님도 같은 파트를 노리고 있습니다.`
      ),
      choices: [
        {
          label: tr(
            `Percayakan pada ${vC.name} (Kelas ${vC.grade})`,
            `Entrust it to ${vC.name} (Class ${vC.grade})`,
            `안정적인 ${vC.name}(${vC.grade}클래스)님에게 맡긴다`
          ),
          effectHint: tr(
            'Stabilitas vokal tinggi (+260 Skor Grup)',
            'High vocal stability (+260 Group Score)',
            '높은 보컬 안정성 (+260 팀 점수)'
          ),
          action: (s) => ({
            ep2Roles: { ...s.ep2Roles, mainVocal: vC.name },
            ep2StageBonus: s.ep2StageBonus + 260,
          }),
        },
        {
          label: tr(
            `Beri kesempatan underdog ${fM.name} (Kelas ${fM.grade})`,
            `Give underdog ${fM.name} (Class ${fM.grade}) a shot`,
            `언더독 ${fM.name}(${fM.grade}클래스)님에게 기회를 준다`
          ),
          effectHint: tr(
            'Peluang momen viral Dark Horse (+8 Chemistry)',
            'Dark Horse viral moment chance (+8 Chemistry)',
            '다크호스 바이럴 기회 (+8 케미)'
          ),
          action: (s) => ({
            ep2Roles: { ...s.ep2Roles, mainVocal: fM.name },
            ep2UnderdogViral: true,
            ep2Chem: s.ep2Chem + 8,
          }),
        },
        {
          label: tr(
            `Dorong ${bias.name} (Bias) mengambil nada tinggi`,
            `Push ${bias.name} (Bias) to take the high note`,
            `${bias.name}(최애)님이 고음을 맡도록 추천한다`
          ),
          effectHint: tr(
            'Bias Spotlight aktif (+150 Skor Grup)',
            'Bias Spotlight active (+150 Group Score)',
            '최애 스포트라이트 발동 (+150 팀 점수)'
          ),
          action: (s) => ({
            ep2Roles: { ...s.ep2Roles, mainVocal: bias.name },
            ep2StageBonus: s.ep2StageBonus + 150,
            ep2BiasSpotlight: true,
          }),
        },
      ],
    },
    {
      speaker: tr('Perebutan Posisi Center', 'Center Position Battle', '센터 자리 쟁탈전'),
      text: tr(
        `Siapa yang berdiri di posisi Center untuk grup ${state.ep2GroupName}?`,
        `Who takes the Center spotlight for ${state.ep2GroupName}?`,
        `${state.ep2GroupName} 팀의 센터 자리에 설 멤버는 누구인가요?`
      ),
      choices: [
        {
          label: tr(
            'Voting adil bersama seluruh anggota',
            'Hold a fair vote among all members',
            '팀원 전체의 공정한 투표로 결정한다'
          ),
          effectHint: tr(
            'Harmoni tim meningkat (+15 Chemistry · +200 Skor)',
            'Team harmony boosted (+15 Chemistry · +200 Score)',
            '팀워크 상승 (+15 케미 · +200 점수)'
          ),
          action: (s) => ({
            ep2Roles: { ...s.ep2Roles, center: tr('Pilihan Tim', "Team's Pick", '팀 선택') },
            ep2Chem: s.ep2Chem + 15,
            ep2StageBonus: s.ep2StageBonus + 200,
          }),
        },
        {
          label: tr(
            `Tetapkan ${bias.name} (Bias) sebagai Center mutlak`,
            `Lock ${bias.name} (Bias) as sole Center`,
            `${bias.name}(최애)님을 단독 센터로 확정한다`
          ),
          effectHint: tr(
            '+300 potensi sorotan Bias (-8 Chemistry)',
            'Bias Spotlight boost (-8 Chemistry)',
            '최애 스포트라이트 부스트 (-8 케미)'
          ),
          action: (s) => ({
            ep2Roles: { ...s.ep2Roles, center: bias.name },
            ep2Chem: Math.max(20, s.ep2Chem - 8),
            ep2BiasSpotlight: true,
          }),
        },
      ],
    },
    {
      speaker: tr('Pelatih Koreografi', 'Choreography Coach', '안무 트레이너'),
      text: tr(
        'Formasi duel telah terkunci. Selesaikan latihan mencocokkan koreo & bahasa sebelum naik panggung duel.',
        'The duel formation is locked in. Complete the choreo & language matching drill before stepping onto the stage.',
        '배틀 포메이션이 확정되었습니다. 무대에 오르기 전 안무·언어 매칭 퍼즐 연습을 완료하세요.'
      ),
    },
  ];

  return { lines, initPatch };
}

export function buildEp4PositionDrama(
  bias: Trainee,
  trainees: Trainee[],
  state: GameState
): { lines: StoryLine[]; initPatch: Partial<GameState> } {
  const myT = state.ep3Teams.find((t) => t.isPlayer)!;
  const teamObjs = myT.members
    .map((id) => trainees.find((t) => t.id === id))
    .filter((t): t is Trainee => Boolean(t));
  const matchCount = teamObjs.filter(
    (t) => t.pos.includes(state.ep3Pos) || t.pos.includes('All-Rounder')
  ).length;

  const rMate = teamObjs.find((t) => t.id !== bias.id) || teamObjs[1] || bias;
  const uMate =
    teamObjs.find(
      (t) => t.id !== bias.id && ['C', 'D', 'F'].includes(t.grade)
    ) || rMate;

  const initPatch: Partial<GameState> = {
    phase: 'POSITION',
    ep3Chem: 55 + matchCount * 5,
    ep3StageBonus: matchCount * 90,
    ep3BiasSpotlight: false,
    ep3AngelEdit: false,
    ep3EvilEdit: false,
  };

  const lines: StoryLine[] = [
    {
      speaker: tr('MC Kenny · Position Evaluation', 'MC Kenny · Position Evaluation', 'MC 케니 · 포지션 평가'),
      text: tr(
        `Di Episode 4 ini, Peringkat #1 tiap grup meraih bonus +5.000 poin, dan Peringkat #1 keseluruhan tiap kategori (${state.ep3Pos}/Vocal/Dance/Rap) meraih bonus raksasa +100.000 poin!`,
        `In Episode 4, #1 in each unit earns +5,000 points, and the #1 overall winner in each category (${state.ep3Pos}/Vocal/Dance/Rap) claims a massive +100,000-point bonus!`,
        `4화 포지션 평가에서는 각 유닛 1위가 +5,000점을, 각 포지션(${state.ep3Pos}/보컬/댄스/랩) 전체 1위는 무려 +100,000점의 초대형 베네핏을 획득합니다!`
      ),
    },
    {
      speaker: tr(
        `Drama Killing Part (${state.ep3Pos})`,
        `Killing Part Drama (${state.ep3Pos})`,
        `킬링 파트 신경전 (${state.ep3Pos})`
      ),
      text: tr(
        `Pelatih meminta penentuan Killing Part di "${myT.name}". ${rMate.name} menawarkan ide aransemen baru, sementara ${bias.name} juga mengincar bagian klimaks.`,
        `The trainer asks "${myT.name}" to decide the Killing Part. ${rMate.name} pitches a fresh arrangement idea, while ${bias.name} also eyes the climax.`,
        `트레이너가 "${myT.name}" 팀의 킬링 파트를 정하라고 지시했습니다. ${rMate.name}님이 새로운 편곡 아이디어를 낸 가운데, ${bias.name}님도 하이라이트 파트를 원합니다.`
      ),
      choices: [
        {
          label: tr(
            `Kolaborasi penuh: ${bias.name} & ${rMate.name} berbagi sorotan`,
            `Full collaboration: ${bias.name} & ${rMate.name} share the spotlight`,
            `완벽한 협업: ${bias.name} & ${rMate.name} 공동 하이라이트`
          ),
          effectHint: tr(
            '+20 Chemistry · +220 Skor Unit',
            '+20 Chemistry · +220 Unit Score',
            '+20 케미 · +220 유닛 점수'
          ),
          action: (s) => ({
            ep3Chem: s.ep3Chem + 20,
            ep3StageBonus: s.ep3StageBonus + 220,
          }),
        },
        {
          label: tr(
            `Jadikan ${bias.name} (Bias) pengambil Killing Part tunggal`,
            `Make ${bias.name} (Bias) the sole Killing Part`,
            `${bias.name}(최애)님이 단독 킬링 파트를 맡는다`
          ),
          effectHint: tr(
            'Bias Spotlight aktif · +150 Skor (-5 Chemistry)',
            'Bias Spotlight active · +150 Score (-5 Chemistry)',
            '최애 스포트라이트 발동 · +150 점수 (-5 케미)'
          ),
          action: (s) => ({
            ep3BiasSpotlight: true,
            ep3Chem: Math.max(20, s.ep3Chem - 5),
            ep3StageBonus: s.ep3StageBonus + 150,
          }),
        },
        {
          label: tr(
            `Beri panggung ke ${uMate.name} (Kelas ${uMate.grade}) untuk kejutan emosional`,
            `Give the spotlight to ${uMate.name} (Class ${uMate.grade}) for an emotional twist`,
            `감동적인 반전을 위해 ${uMate.name}(${uMate.grade}클래스)님에게 양보한다`
          ),
          effectHint: tr(
            '+15 Chemistry · +180 Skor Unit',
            '+15 Chemistry · +180 Unit Score',
            '+15 케미 · +180 유닛 점수'
          ),
          action: (s) => ({
            ep3Chem: s.ep3Chem + 15,
            ep3StageBonus: s.ep3StageBonus + 180,
          }),
        },
      ],
    },
    {
      speaker: tr(
        'Dilema Siaran Reality Show (Angel Edit vs Evil Edit)',
        'Broadcast Dilemma (Angel Edit vs Evil Edit)',
        '방송 편집의 기로 (천사 편집 vs 악마의 편집)'
      ),
      text: tr(
        `Saat latihan larut malam, ${uMate.name} menangis kelelahan karena koreo sulit. Kamera produksi mendekat dan merekam respon ${bias.name}. Bagaimana strategi siaranmu?`,
        `During a late-night rehearsal, ${uMate.name} breaks down in tears from the grueling routine. Production cameras zoom in on ${bias.name}'s reaction. What's your broadcast play?`,
        `심야 연습 중 고된 안무에 지친 ${uMate.name}님이 눈물을 흘립니다. 제작진 카메라가 ${bias.name}님의 반응을 클로즈업합니다. 어떤 선택을 하시겠습니까?`
      ),
      choices: [
        {
          label: tr(
            '😇 Tampilkan empati & bimbing privat semalaman (Angel Edit)',
            '😇 Show empathy & coach her privately overnight (Angel Edit)',
            '😇 따뜻하게 위로하고 밤새 1:1로 도와준다 (천사 편집)'
          ),
          effectHint: tr(
            '+25 Chemistry · Memicu simpati besar netizen (+550 Poin Angel Edit)',
            '+25 Chemistry · Sparks huge viewer sympathy (+550 Angel Edit Pts)',
            '+25 케미 · 시청자 감동 유발 (+550 천사 편집 점수)'
          ),
          action: (s) => ({
            ep3AngelEdit: true,
            ep3Chem: s.ep3Chem + 25,
            ep3StageBonus: s.ep3StageBonus + 120,
          }),
        },
        {
          label: tr(
            '😈 Bersikap tegas & dingin demi hasil panggung sempurna (Evil Edit)',
            '😈 Stay strict & blunt for perfection on stage (Evil Edit)',
            '😈 완벽한 무대를 위해 냉정하고 단호하게 다그친다 (악마의 편집)'
          ),
          effectHint: tr(
            'Viral di medsos! +380 Skor Panggung tapi risiko polemik (-8 Chemistry)',
            'Goes viral! +380 Stage Score, risks backlash (-8 Chemistry)',
            '화제성 폭발! +380 무대 점수, 논란 위험 (-8 케미)'
          ),
          action: (s) => ({
            ep3StageBonus: s.ep3StageBonus + 380,
            ep3Chem: Math.max(20, s.ep3Chem - 8),
            ep3BiasSpotlight: true,
            ep3EvilEdit: true,
          }),
        },
        {
          label: tr(
            '⚖️ Alihkan kamera & diskusikan istirahat bersama (Netral)',
            '⚖️ Deflect the camera & call a team break (Neutral)',
            '⚖️ 카메라를 피하고 다 함께 휴식을 취한다 (중립)'
          ),
          effectHint: tr(
            '+15 Chemistry · Suasana tim tenang',
            '+15 Chemistry · Calm team atmosphere',
            '+15 케미 · 안정적인 팀 분위기'
          ),
          action: (s) => ({
            ep3Chem: s.ep3Chem + 15,
            ep3StageBonus: s.ep3StageBonus + 160,
          }),
        },
      ],
    },
    {
      speaker: tr('Mentor Position', 'Position Mentor', '포지션 멘토'),
      text: tr(
        `Persiapan selesai. Sebelum tampil membawakan "${myT.title}", uji kekompakan formasi tim pada tantangan Beat Sequence 3×3.`,
        `Preparation complete. Before performing "${myT.title}", test your formation sync in the 3×3 Beat Sequence challenge.`,
        `준비가 끝났습니다. "${myT.title}" 본 무대 전에 3×3 비트 시퀀스 챌린지로 팀 호흡을 맞춰보세요.`
      ),
    },
  ];

  return { lines, initPatch };
}

export function buildEp5ConceptDrama(
  bias: Trainee,
  trainees: Trainee[],
  state: GameState
): { lines: StoryLine[]; initPatch: Partial<GameState> } {
  const myT = state.ep4Teams.find((t) => t.isPlayer)!;
  const teamObjs = myT.members
    .map((id) => trainees.find((t) => t.id === id))
    .filter((t): t is Trainee => Boolean(t));
  const fitCount = teamObjs.filter((t) => myT.fit.includes(t.arch)).length;

  const mate1 = teamObjs.find((t) => t.id !== bias.id) || teamObjs[1] || bias;
  const mismatchMate =
    teamObjs.find((t) => t.id !== bias.id && !myT.fit.includes(t.arch)) ||
    mate1;

  const initPatch: Partial<GameState> = {
    phase: 'CONCEPT',
    ep4Chem: 58 + fitCount * 6,
    ep4StageBonus: fitCount * 130,
    ep4BiasSpotlight: false,
    ep4ViralClip: false,
  };

  const lines: StoryLine[] = [
    {
      speaker: tr('MC Kenny · Concept Evaluation', 'MC Kenny · Concept Evaluation', 'MC 케니 · 콘셉트 평가'),
      text: tr(
        `Selamat datang di Episode 5! Tim Peringkat #1 di Concept Evaluation ini akan memboyong total 130.000 poin (50.000 untuk #1 & 20.000 untuk tiap anggota lainnya)!`,
        `Welcome to Episode 5! The #1 Concept Evaluation team takes home 130,000 bonus points (50,000 for #1 and 20,000 for each remaining member)!`,
        `5화 콘셉트 평가에 오신 것을 환영합니다! 1위 팀에게는 총 130,000점(팀 내 1위 50,000점, 나머지 팀원 각 20,000점)의 베네핏이 수여됩니다!`
      ),
    },
    {
      speaker: tr('Drama Adaptasi Konsep', 'Concept Adaptation Struggle', '콘셉트 소화 난관'),
      text: tr(
        `${mismatchMate.name} (arketipe ${mismatchMate.arch}) kesulitan menangkap nuansa ${myT.concept} untuk lagu "${myT.title}".`,
        `${mismatchMate.name} (${mismatchMate.arch} archetype) is struggling to capture the ${myT.concept} vibe of "${myT.title}".`,
        `${mismatchMate.name}(${mismatchMate.arch})님이 "${myT.title}"의 ${myT.concept} 콘셉트 표현에 어려움을 겪고 있습니다.`
      ),
      choices: [
        {
          label: tr(
            'Latih ekspresi bersama di depan cermin ruang latihan',
            'Coach expressions together in front of the studio mirror',
            '연습실 거울 앞에서 표정 연기를 함께 연습한다'
          ),
          effectHint: tr(
            '+20 Chemistry · Memicu Klip Latihan Viral',
            '+20 Chemistry · Triggers Viral Practice Clip',
            '+20 케미 · 바이럴 연습 영상 탄생'
          ),
          action: (s) => ({
            ep4Chem: s.ep4Chem + 20,
            ep4ViralClip: true,
          }),
        },
        {
          label: tr(
            `Ubah aransemen agar ${bias.name} mengambil part klimaks paling sulit`,
            `Re-arrange the track so ${bias.name} carries the hardest climax`,
            `${bias.name}님이 가장 어려운 클라이맥스 파트를 맡도록 편곡한다`
          ),
          effectHint: tr(
            'Bias Spotlight aktif · +260 Skor Konsep',
            'Bias Spotlight active · +260 Concept Score',
            '최애 스포트라이트 발동 · +260 콘셉트 점수'
          ),
          action: (s) => ({
            ep4BiasSpotlight: true,
            ep4StageBonus: s.ep4StageBonus + 260,
          }),
        },
      ],
    },
    {
      speaker: tr('Tawaran Transfer Tim Sebelah', 'Rival Team Member Offer', '타 팀 이적 제안'),
      text: tr(
        `Tim konsep lain kekurangan anggota dan meminta ${mate1.name} pindah. Jika bertahan, kalian harus berlatih lebih keras.`,
        `A rival concept team is short on members and asks for ${mate1.name} to transfer. Staying intact means doubling down on rehearsal.`,
        `다른 콘셉트 팀이 인원 부족을 이유로 ${mate1.name}님의 영입을 요청했습니다. 팀을 지킨다면 더 혹독한 연습이 필요합니다.`
      ),
      choices: [
        {
          label: tr(
            'Pertahankan formasi utuh bersama tim',
            'Keep the full team united together',
            '완전체 팀 포메이션을 그대로 지킨다'
          ),
          effectHint: tr(
            '+18 Chemistry · +240 Skor Konsep',
            '+18 Chemistry · +240 Concept Score',
            '+18 케미 · +240 콘셉트 점수'
          ),
          action: (s) => ({
            ep4Chem: s.ep4Chem + 18,
            ep4StageBonus: s.ep4StageBonus + 240,
          }),
        },
        {
          label: tr(
            'Latihan intensif mengejar Juara #1 demi Benefit 130.000 pts',
            'Intensive bootcamp chasing #1 for the 130,000-pt Benefit',
            '130,000점 베네핏을 향해 1위 목표 특훈에 돌입한다'
          ),
          effectHint: tr(
            '+380 Skor Konsep (-6 Chemistry)',
            '+380 Concept Score (-6 Chemistry)',
            '+380 콘셉트 점수 (-6 케미)'
          ),
          action: (s) => ({
            ep4StageBonus: s.ep4StageBonus + 380,
            ep4Chem: Math.max(25, s.ep4Chem - 6),
          }),
        },
      ],
    },
    {
      speaker: tr('Produser Studio', 'Studio Producer', '스튜디오 프로듀서'),
      text: tr(
        `Saatnya masuk ruang rekaman! Rekam 5 Take vokal untuk lagu "${myT.title}".`,
        `Time to step into the recording booth! Nail 5 vocal takes for "${myT.title}".`,
        `녹음실에 들어갈 시간입니다! "${myT.title}" 보컬 5테이크를 완벽히 녹음하세요.`
      ),
    },
  ];

  return { lines, initPatch };
}

export function buildEp7FinalDrama(
  bias: Trainee,
  trainees: Trainee[],
  state: GameState
): { lines: StoryLine[]; initPatch: Partial<GameState> } {
  const myT = state.ep5Teams.find((t) => t.isPlayer)!;
  const teamObjs = myT.members
    .map((id) => trainees.find((t) => t.id === id))
    .filter((t): t is Trainee => Boolean(t));
  const fitCount = teamObjs.filter((t) => myT.fit.includes(t.arch)).length;

  const rivalA =
    teamObjs.find((t) => t.id !== bias.id && t.grade === 'A') ||
    teamObjs[1] ||
    bias;

  const initPatch: Partial<GameState> = {
    phase: 'FINAL',
    ep5Chem: 65 + fitCount * 4,
    ep5StageBonus: fitCount * 100,
    ep5BiasCenter: false,
    ep5HeartfeltSpeech: false,
  };

  // Malam sebelum Final: adegan sinematik pribadi bias
  const alive = trainees.filter((t) => !t.eliminated);
  const myRank = Math.max(1, [...alive].sort((a, b) => b.points - a.points).findIndex((t) => t.id === bias.id) + 1);
  const journey = (bias.gradeLog && bias.gradeLog.length ? bias.gradeLog : [bias.oldGrade ?? bias.grade]).join(' › ');
  const missed = (state.lostBiases ?? []).map((b) => b.name);
  const preFinal: StoryLine[] = [
    {
      scene: 'dorm',
      speaker: tr('🌙 Malam Sebelum Final', '🌙 The Night Before the Finale', '🌙 파이널 전날 밤'),
      text: tr(
        `Asrama sunyi. Tinggal ${alive.length} nama yang masih bertahan, dan besok hanya 11 yang debut. ${bias.name} duduk sendirian di tepi ranjang, menatap jadwal yang ditempel di dinding.`,
        `The dorm is quiet. Only ${alive.length} names remain, and tomorrow just 11 will debut. ${bias.name} sits alone on the edge of the bed, staring at the schedule taped to the wall.`,
        `기숙사가 조용합니다. 이제 ${alive.length}명만 남았고, 내일 데뷔하는 건 11명뿐. ${bias.name}님은 침대 끝에 홀로 앉아 벽에 붙은 일정표를 바라봅니다.`
      ),
    },
    {
      scene: 'dorm',
      speaker: bias.name,
      text: tr(
        `Mulai dari Kelas ${journey}… sekarang peringkat ${myRank}. Dulu aku cuma ingin tidak jadi yang pertama pulang. ${missed.length ? `Aku juga masih kepikiran ${missed[0]}, yang sudah tidak ada di sini.` : 'Aku tidak percaya sudah sejauh ini.'}`,
        `From Class ${journey} to rank ${myRank} now… I only wanted to avoid being the first to go home. ${missed.length ? `I still think about ${missed[0]}, who isn't here anymore.` : "I can't believe I made it this far."}`,
        `${journey} 클래스에서 시작해 지금은 ${myRank}위… 처음엔 제일 먼저 집에 가지만 않기를 바랐어요. ${missed.length ? `여기 없는 ${missed[0]} 생각이 아직도 나요.` : '여기까지 왔다는 게 믿기지 않아요.'}`
      ),
    },
    {
      scene: 'dorm',
      speaker: tr('Pesan Masuk · Grup Chat Trainee', 'New Message · Trainee Group Chat', '새 메시지 · 연습생 단톡방'),
      text: tr(
        `"Besok apa pun hasilnya, kita sudah menang melawan diri sendiri. Tidur ya, ${bias.name}!" Kamu mau melakukan apa malam ini?`,
        `"Whatever happens tomorrow, we already beat ourselves. Get some sleep, ${bias.name}!" What will you do tonight?`,
        `"내일 결과가 어떻든 우린 이미 우리 자신을 이겼어. 푹 자, ${bias.name}!" 오늘 밤 무엇을 할까요?`
      ),
      choices: [
        {
          label: tr('Tidur lebih awal dan menenangkan diri', 'Sleep early and calm down', '일찍 자고 마음을 가라앉힌다'),
          effectHint: tr('+10 Chemistry · suara lebih stabil', '+10 Chemistry · steadier voice', '+10 케미 · 안정적인 컨디션'),
          action: (s) => ({ ep5Chem: s.ep5Chem + 10 }),
        },
        {
          label: tr('Latihan sekali lagi di ruang latihan kosong', 'One more run in the empty practice room', '빈 연습실에서 한 번 더 연습한다'),
          effectHint: tr('+200 Skor Panggung Final', '+200 Final Stage Score', '+200 파이널 무대 점수'),
          action: (s) => ({ ep5StageBonus: s.ep5StageBonus + 200 }),
        },
      ],
    },
    {
      scene: 'stage',
      speaker: tr('Menjelang Fajar', 'Before Dawn', '동트기 전'),
      text: tr(
        `Panggung utama masih kosong, hanya lampu kerja yang menyala. Besok malam tempat ini penuh lightstick, dan satu nama akan mengubah hidup ${bias.name}.`,
        `The main stage is empty, only work lights on. Tomorrow night it will be full of lightsticks, and one name will change ${bias.name}'s life.`,
        `메인 무대는 비어 있고 작업등만 켜져 있습니다. 내일 밤 이곳은 응원봉으로 가득 차고, 한 이름이 ${bias.name}님의 인생을 바꿀 거예요.`
      ),
    },
  ];

  const lines: StoryLine[] = [
    ...preFinal,
    {
      speaker: tr(
        'MC Kenny (Siaran Langsung Episode 7)',
        'MC Kenny (Episode 7 Live Broadcast)',
        'MC 케니 (7화 파이널 생방송)'
      ),
      text: tr(
        `Malam Final Penentuan ${state.ep5DebutName} telah tiba! 24 finalis (termasuk 2 peserta Special Comeback) siap memperebutkan 11 kursi debut resmi!`,
        `The Finale Night to crown ${state.ep5DebutName} has arrived! 24 finalists (including 2 Special Comeback returnees) battle for the 11 official debut seats!`,
        `${state.ep5DebutName}의 운명을 결정지을 파이널 생방송의 밤이 밝았습니다! 스페셜 컴백 부활자 2명을 포함한 24인의 파이널리스트가 단 11개의 데뷔석을 두고 격돌합니다!`
      ),
    },
    {
      speaker: tr(
        `Perebutan Center "${myT.title}"`,
        `Center Battle: "${myT.title}"`,
        `"${myT.title}" 파이널 센터 쟁탈전`
      ),
      text: tr(
        `Untuk lagu final beranggotakan 8 orang ini, ${bias.name} dan ${rivalA.name} bersaing menjadi Center Killing Part.`,
        `For this 8-member debut anthem, ${bias.name} and ${rivalA.name} compete for the Center Killing Part.`,
        `8인조 파이널 데뷔곡 무대에서 ${bias.name}님과 ${rivalA.name}님이 킬링 파트 센터 자리를 놓고 맞붙습니다.`
      ),
      choices: [
        {
          label: tr(
            `Dorong ${bias.name} (Bias) sebagai Center Final mutlak`,
            `Back ${bias.name} (Bias) as the sole Final Center`,
            `${bias.name}(최애)님을 단독 파이널 센터로 밀어준다`
          ),
          effectHint: tr(
            'Bias Center Spotlight aktif · +300 Skor',
            'Bias Center Spotlight active · +300 Score',
            '최애 센터 스포트라이트 발동 · +300 점수'
          ),
          action: (s) => ({
            ep5BiasCenter: true,
            ep5StageBonus: s.ep5StageBonus + 300,
          }),
        },
        {
          label: tr(
            `Dual Center ${bias.name} & ${rivalA.name} demi harmoni tim`,
            `Dual Center ${bias.name} & ${rivalA.name} for team harmony`,
            `팀 조화를 위해 ${bias.name} & ${rivalA.name} 더블 센터로 간다`
          ),
          effectHint: tr(
            '+20 Chemistry · +350 Skor Tim',
            '+20 Chemistry · +350 Team Score',
            '+20 케미 · +350 팀 점수'
          ),
          action: (s) => ({
            ep5Chem: s.ep5Chem + 20,
            ep5StageBonus: s.ep5StageBonus + 350,
          }),
        },
      ],
    },
    {
      speaker: tr(
        'Surat Terakhir untuk National Producer',
        'Final Letter to National Producers',
        '국민 프로듀서에게 보내는 마지막 편지'
      ),
      text: tr(
        'Kamera menyorot ruang tunggu 24 finalis yang mengenang perjalanan panjang sejak Audisi Episode 1.',
        'Cameras sweep through the green room as all 24 finalists reflect on their journey since Episode 1.',
        '카메라가 1화 오디션부터 긴 여정을 함께해 온 24명의 파이널리스트 대기실을 비춥니다.'
      ),
      choices: [
        {
          label: tr(
            `${bias.name} membacakan surat terima kasih untuk fans K-J-G`,
            `${bias.name} reads a heartfelt letter to K-J-G fans`,
            `${bias.name}님이 K·J·G 팬들에게 진심 어린 감사 편지를 낭독한다`
          ),
          effectHint: tr(
            'Momen Viral Final · +15 Chemistry',
            'Viral Finale Moment · +15 Chemistry',
            '파이널 감동 바이럴 · +15 케미'
          ),
          action: (s) => ({
            ep5HeartfeltSpeech: true,
            ep5Chem: s.ep5Chem + 15,
          }),
        },
        {
          label: tr(
            `${bias.name} membakar semangat tim di detik terakhir`,
            `${bias.name} rallies the entire team in a fiery huddle`,
            `${bias.name}님이 마지막 순간 팀원들의 사기를 끌어올린다`
          ),
          effectHint: tr(
            '+400 Skor Panggung Final',
            '+400 Final Stage Score',
            '+400 파이널 무대 점수'
          ),
          action: (s) => ({
            ep5StageBonus: s.ep5StageBonus + 400,
          }),
        },
      ],
    },
    {
      speaker: tr('Sutradara Final Live', 'Final Live Director', '파이널 생방송 총감독'),
      text: tr(
        `Lampu panggung utama menyala. Pimpin ${bias.name} di penampilan live terakhir musim ini!`,
        `The grand stage lights ignite. Lead ${bias.name} in the final live performance of the season!`,
        `메인 무대 조명이 켜집니다. 이번 시즌 마지막 생방송 무대에서 ${bias.name}님을 이끌어 주세요!`
      ),
    },
  ];

  return { lines, initPatch };
}
