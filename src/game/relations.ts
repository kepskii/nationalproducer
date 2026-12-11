import { GameState, StoryLine, Trainee } from '../types/game';
import { tr } from '../i18n';

/** Satu sahabat dan satu rival untuk bias, diacak tiap musim. */
export function pickRelations(trainees: Trainee[], biasId: string, rng: () => number = Math.random) {
  const others = trainees.filter((t) => t.id !== biasId);
  const bias = trainees.find((t) => t.id === biasId)!;
  // Sahabat dari region yang sama, rival dari region lain.
  const near = others.filter((t) => t.cat === bias.cat);
  const far = others.filter((t) => t.cat !== bias.cat);
  return {
    friendId: near[Math.floor(rng() * near.length)].id,
    rivalId: far[Math.floor(rng() * far.length)].id,
    friendBond: 0,
    rivalBond: 0,
  };
}

type Scene = {
  who: 'friend' | 'rival';
  text: (b: string, o: string) => string;
  gone: (b: string, o: string) => string;
  warm: () => string;
  cool: () => string;
};

// Satu adegan per episode, berurutan sehingga ceritanya bersambung.
const SCENES: Record<number, Scene> = {
  1: {
    who: 'friend',
    text: (b, o) => tr(`${o} meminjamkan handuknya ke ${b} di hari pertama. "Kita sama-sama gugup. Mau jadi teman latihan?"`, `${o} lends her towel to ${b} on day one. "We're both nervous. Want to be practice partners?"`, `첫날 ${o}님이 ${b}님에게 수건을 건넵니다. "우리 둘 다 떨리네. 같이 연습 메이트 할래?"`),
    gone: (b, o) => tr(`${b} menemukan catatan dari ${o}.`, `${b} finds a handwritten note left behind by ${o}.`, `${b}님이 ${o}님이 남긴 쪽지를 발견했습니다.`),
    warm: () => tr('Terima ajakannya dengan senang', 'Happily accept her offer', '기쁘게 제안을 수락한다'),
    cool: () => tr('Jawab sopan, fokus latihan dulu', 'Reply politely and focus on drills', '정중히 답하고 연습에 집중한다'),
  },
  2: {
    who: 'rival',
    text: (b, o) => tr(`${o} terang-terangan bilang, "Kursi yang kamu incar itu juga incaranku." ${b} terdiam.`, `${o} says point-blank, "The seat you're aiming for—I'm taking it too." ${b} falls silent.`, `${o}님이 단호하게 말합니다. "네가 노리는 그 자리, 나도 똑같이 노리고 있어." ${b}님이 잠시 침묵합니다.`),
    gone: (b, o) => tr(`${o} sudah gugur, tapi tantangannya masih terngiang di kepala ${b}.`, `${o} has been eliminated, yet her challenge still echoes in ${b}'s mind.`, `${o}님은 탈락했지만, 그녀가 던진 도전장은 여전히 ${b}님의 머릿속에 맴돕니다.`),
    warm: () => tr('Ulurkan tangan: bersaing sehat', 'Extend a hand for fair rivalry', '선의의 경쟁을 하자며 악수를 청한다'),
    cool: () => tr('Balas: "Buktikan di panggung"', 'Reply: "Prove it on stage"', '"무대에서 실력으로 증명하자"고 맞받아친다'),
  },
  3: {
    who: 'friend',
    text: (b, o) => tr(`Peringkat ${o} merosot dan dia mulai menjauh dari ${b}. "Aku cuma jadi beban buatmu."`, `${o}'s rank slips and she pulls away from ${b}. "I'm only holding you back."`, `${o}님의 순위가 떨어지자 ${b}님을 피하기 시작합니다. "나 때문에 너까지 피해 볼까 봐 그래."`),
    gone: (b, o) => tr(`${o} sudah pulang. ${b} menatap ranjang kosong di sebelahnya.`, `${o} has gone home. ${b} stares at the empty bed next to hers.`, `${o}님은 집으로 돌아갔습니다. ${b}님이 옆의 빈 침대를 바라봅니다.`),
    warm: () => tr('Temani dia sampai tertawa lagi', 'Stay by her side until she smiles', '다시 웃을 때까지 곁을 지켜준다'),
    cool: () => tr('Beri dia waktu sendiri', 'Give her space to breathe', '혼자 정리할 시간을 준다'),
  },
  4: {
    who: 'rival',
    text: (b, o) => tr(`${b} mendapati ${o} cedera diam-diam. Rivalnya itu memohon, "Jangan bilang mentor."`, `${b} catches ${o} hiding an injury. Her rival whispers, "Don't tell the mentors."`, `${b}님이 몰래 다친 채 버티던 ${o}님을 발견합니다. 라이벌이 애원합니다. "멘토님껜 말하지 마."`),
    gone: (b, o) => tr(`Sebuah pesan dari ${o} masuk: "Jangan kalah. Cuma aku yang boleh mengalahkanmu."`, `A text arrives from ${o}: "Don't lose. Only I'm allowed to beat you."`, `${o}님에게 문자가 옵니다. "절대 지지 마. 널 이길 수 있는 건 나뿐이니까."`),
    warm: () => tr('Bantu dia, rival juga teman', 'Help her—rivals are teammates too', '라이벌도 동료니까 조용히 도와준다'),
    cool: () => tr('Lapor mentor demi keselamatannya', 'Alert the mentor for her safety', '안전을 위해 멘토에게 알린다'),
  },
  5: {
    who: 'friend',
    text: (b, o) => tr(`Di ruang Concept Evaluation, ${o} menyodorkan botol air ke ${b}. "Konsep kali ini berat, ayo saling jaga sampai 22 besar."`, `In the Concept room, ${o} hands ${b} a water bottle. "This concept is tough—let's make Top 22 together."`, `콘셉트 평가 연습실에서 ${o}님이 ${b}님에게 물을 건넵니다. "이번 콘셉트 힘들지만 꼭 같이 TOP 22 가자."`),
    gone: (b, o) => tr(`${o} mengirim pesan suara sebelum tampil: "Jangan ragu di panggung Concept!"`, `${o} sends a voice memo before showtime: "Don't hold back on the Concept stage!"`, `${o}님이 무대 직전 음성 메시지를 보냅니다. "콘셉트 무대에서 망설이지 말고 다 쏟아부어!"`),
    warm: () => tr('Tos penyemangat bersama', 'Share an energizing high-five', '힘찬 하이파이브로 화답한다'),
    cool: () => tr('"Kita kejar skor tim #1"', '"Let’s chase that #1 team score"', '"우리 팀 1위 점수만 보고 달리자"'),
  },
  6: {
    who: 'rival',
    text: (b, o) => tr(`Menjelang Special Comeback, ${o} berbisik ke ${b}, "2 peserta akan kembali. Peta 24 besar bakal berubah!"`, `Ahead of Special Comeback, ${o} whispers to ${b}, "Two trainees are coming back. The Top 24 race is about to shake up!"`, `스페셜 컴백을 앞두고 ${o}님이 ${b}님에게 속삭입니다. "2명이 돌아온대. 24강 판도가 완전히 바뀔 거야!"`),
    gone: (b, o) => tr(`${o} menyaksikan pengumuman comeback dari monitor studio.`, `${o} watches the comeback announcement from the studio monitor.`, `${o}님이 스튜디오 모니터 너머로 컴백 발표를 지켜봅니다.`),
    warm: () => tr('Sambut siapa pun yang kembali secara adil', 'Welcome whoever returns fairly', '누가 돌아오든 공정하게 환영한다'),
    cool: () => tr('"Aku fokus menjaga posisiku sendiri"', '"I’ll focus on guarding my own rank"', '"나는 내 자리를 지키는 데 집중할래"'),
  },
  7: {
    who: 'friend',
    text: (b, o) => tr(`Malam final, ${o} menggenggam tangan ${b}. "Apa pun hasilnya, janji kita tetap berteman?"`, `On Finale night, ${o} squeezes ${b}'s hand. "No matter the result, promise we stay friends?"`, `파이널 밤, ${o}님이 ${b}님의 손을 꼭 잡습니다. "결과가 어떻든 우리 계속 친구 하기로 약속해."`),
    gone: (b, o) => tr(`${o} duduk di bangku penonton membawa papan bertuliskan nama ${b}.`, `${o} sits in the audience holding a cheering banner with ${b}'s name.`, `${o}님이 객석에서 ${b}님의 이름이 적힌 응원 피켓을 흔들고 있습니다.`),
    warm: () => tr('Janji kelingking', 'Pinky promise', '새끼손가락 걸고 약속한다'),
    cool: () => tr('"Kita bicarakan setelah debut"', '"Let’s talk once we debut"', '"데뷔 무대 끝내고 나서 얘기하자"'),
  },
};

/** Sisipkan adegan relasi tepat setelah pembuka. */
export function withRelation(
  lines: StoryLine[],
  episode: number,
  bias: Trainee,
  trainees: Trainee[],
  state: GameState
): StoryLine[] {
  const scene = SCENES[episode];
  const id = scene?.who === 'friend' ? state.friendId : state.rivalId;
  const other = trainees.find((t) => t.id === id);
  if (!other) return lines;
  const gone = other.eliminated;
  const key = scene.who === 'friend' ? 'friendBond' : 'rivalBond';
  const label = scene.who === 'friend' ? tr('Sahabat', 'Best Friend', '절친') : tr('Rival', 'Rival', '라이벌');
  const choice = (text: string, delta: number) => ({
    label: text,
    effectHint:
      delta > 0
        ? tr(`Ikatan ${label} +1`, `${label} Bond +1`, `${label} 유대감 +1`)
        : tr('Ikatan tidak bertambah', 'No bond change', '유대감 변화 없음'),
    action: (s: GameState): Partial<GameState> => ({ [key]: (s[key] ?? 0) + delta }),
  });
  const line: StoryLine = {
    speaker: `${label}: ${other.name}`,
    text: (gone ? scene.gone : scene.text)(bias.name, other.name),
    choices: gone
      ? [
          choice(tr('Simpan sebagai penyemangat', 'Keep it as motivation', '마음속 응원으로 간직한다'), 1),
          choice(tr('Fokus ke panggung', 'Focus on the stage', '무대에만 집중한다'), 0),
        ]
      : [choice(scene.warm(), 1), choice(scene.cool(), 0)],
  };
  return [...lines.slice(0, 1), line, ...lines.slice(1)];
}

/** Paragraf penutup tentang sahabat dan rival untuk layar ending. */
export function relationEpilogue(trainees: Trainee[], state: GameState): string[] {
  const out: string[] = [];
  const rankOf = (id?: string) => trainees.findIndex((t) => t.id === id) + 1;
  const friend = trainees.find((t) => t.id === state.friendId);
  const rival = trainees.find((t) => t.id === state.rivalId);
  if (friend) {
    const together = rankOf(friend.id) <= 11 && rankOf(state.biasId ?? '') <= 11;
    out.push(
      (state.friendBond ?? 0) >= 2
        ? together
          ? tr(`Bersama ${friend.name}, janji debut berdua jadi nyata.`, `Together with ${friend.name}, the promise to debut side-by-side came true.`, `${friend.name}님과 함께 데뷔하자던 약속이 현실이 되었습니다.`)
          : tr(`${friend.name} tetap jadi orang pertama yang menelepon.`, `${friend.name} was still the very first person to call.`, `${friend.name}님이 가장 먼저 전화를 걸어 축하해 주었습니다.`)
        : tr(`Dengan ${friend.name}, hubungannya pelan-pelan merenggang.`, `Over time, things quietly drifted apart with ${friend.name}.`, `${friend.name}님과는 바쁜 일정 속에 조금씩 소원해졌습니다.`)
    );
  }
  if (rival) {
    out.push(
      (state.rivalBond ?? 0) >= 1
        ? tr(`${rival.name} kini bukan sekadar rival, tapi orang yang paling dihormati.`, `${rival.name} is no longer just a rival, but her most respected peer.`, `${rival.name}님은 이제 단순한 라이벌을 넘어 가장 존경하는 동료가 되었습니다.`)
        : tr(`Persaingan dengan ${rival.name} belum selesai. Sampai musim depan.`, `The rivalry with ${rival.name} isn't over yet. See you next season.`, `${rival.name}님과의 승부는 아직 끝나지 않았습니다. 다음 시즌에 다시 만나요.`)
    );
  }
  return out;
}
