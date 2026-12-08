import { GameState, StoryLine, Trainee } from '../types/game';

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

type Scene = { who: 'friend' | 'rival'; text: (b: string, o: string) => string; gone: (b: string, o: string) => string; warm: string; cool: string };

// Satu adegan per episode, berurutan sehingga ceritanya bersambung.
const SCENES: Record<number, Scene> = {
  1: {
    who: 'friend',
    text: (b, o) => `${o} meminjamkan handuknya ke ${b} di hari pertama. "Kita sama-sama gugup. Mau jadi teman latihan?"`,
    gone: (b, o) => `${b} menemukan catatan dari ${o}.`,
    warm: 'Terima ajakannya dengan senang',
    cool: 'Jawab sopan, fokus latihan dulu',
  },
  2: {
    who: 'rival',
    text: (b, o) => `${o} terang-terangan bilang, "Kursi yang kamu incar itu juga incaranku." ${b} terdiam.`,
    gone: (b, o) => `${o} sudah gugur, tapi tantangannya masih terngiang di kepala ${b}.`,
    warm: 'Ulurkan tangan: bersaing sehat',
    cool: 'Balas: "Buktikan di panggung"',
  },
  3: {
    who: 'friend',
    text: (b, o) => `Peringkat ${o} merosot dan dia mulai menjauh dari ${b}. "Aku cuma jadi beban buatmu."`,
    gone: (b, o) => `${o} sudah pulang. ${b} menatap ranjang kosong di sebelahnya.`,
    warm: 'Temani dia sampai tertawa lagi',
    cool: 'Beri dia waktu sendiri',
  },
  4: {
    who: 'rival',
    text: (b, o) => `${b} mendapati ${o} cedera diam-diam. Rivalnya itu memohon, "Jangan bilang mentor."`,
    gone: (b, o) => `Sebuah pesan dari ${o} masuk: "Jangan kalah. Cuma aku yang boleh mengalahkanmu."`,
    warm: 'Bantu dia, rival juga teman',
    cool: 'Lapor mentor demi keselamatannya',
  },
  5: {
    who: 'friend',
    text: (b, o) => `Di ruang Concept Evaluation, ${o} menyodorkan botol air ke ${b}. "Konsep kali ini berat, ayo saling jaga sampai 22 besar."`,
    gone: (b, o) => `${o} mengirim pesan suara sebelum tampil: "Jangan ragu di panggung Concept!"`,
    warm: 'Tos penyemangat bersama',
    cool: '"Kita kejar skor tim #1"',
  },
  6: {
    who: 'rival',
    text: (b, o) => `Menjelang Special Comeback, ${o} berbisik ke ${b}, "2 peserta akan kembali. Peta 24 besar bakal berubah!"`,
    gone: (b, o) => `${o} menyaksikan pengumuman comeback dari monitor studio.`,
    warm: 'Sambut siapa pun yang kembali secara adil',
    cool: '"Aku fokus menjaga posisiku sendiri"',
  },
  7: {
    who: 'friend',
    text: (b, o) => `Malam final, ${o} menggenggam tangan ${b}. "Apa pun hasilnya, janji kita tetap berteman?"`,
    gone: (b, o) => `${o} duduk di bangku penonton membawa papan bertuliskan nama ${b}.`,
    warm: 'Janji kelingking',
    cool: '"Kita bicarakan setelah debut"',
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
  const label = scene.who === 'friend' ? 'Sahabat' : 'Rival';
  const choice = (text: string, delta: number) => ({
    label: text,
    effectHint: delta > 0 ? `Ikatan ${label} +1` : 'Ikatan tidak bertambah',
    action: (s: GameState): Partial<GameState> => ({ [key]: (s[key] ?? 0) + delta }),
  });
  const line: StoryLine = {
    speaker: `${label}: ${other.name}`,
    text: (gone ? scene.gone : scene.text)(bias.name, other.name),
    choices: gone
      ? [choice('Simpan sebagai penyemangat', 1), choice('Fokus ke panggung', 0)]
      : [choice(scene.warm, 1), choice(scene.cool, 0)],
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
        ? together ? `Bersama ${friend.name}, janji debut berdua jadi nyata.` : `${friend.name} tetap jadi orang pertama yang menelepon.`
        : `Dengan ${friend.name}, hubungannya pelan-pelan merenggang.`
    );
  }
  if (rival) {
    out.push(
      (state.rivalBond ?? 0) >= 1
        ? `${rival.name} kini bukan sekadar rival, tapi orang yang paling dihormati.`
        : `Persaingan dengan ${rival.name} belum selesai. Sampai musim depan.`
    );
  }
  return out;
}
