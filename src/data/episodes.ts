import { Ep2Song, Ep3Song, Ep4Concept, Ep5Song, Grade, PositionCategory } from '../types/game';

export const EP2_SONGS: Ep2Song[] = [
  { id: 0, title: 'Neon Pulse', genre: 'Girl Crush / EDM', bonus: 150, chem: 0 },
  { id: 1, title: 'Starlight Bloom', genre: 'Pure / Cute Pop', bonus: 50, chem: 10 },
  { id: 2, title: 'Velvet Echo', genre: 'Power Vocal / Ballad', bonus: 120, chem: 5 },
  { id: 3, title: 'Cyber Queen', genre: 'Futuristic Hyperpop', bonus: 140, chem: 0 },
  { id: 4, title: 'Sakura Wind', genre: 'Dreamy J-K Fusion', bonus: 80, chem: 10 },
  { id: 5, title: 'Midnight Fever', genre: 'Retro Disco', bonus: 100, chem: 5 },
  { id: 6, title: 'Crown XI', genre: 'Hip-Hop / Swag', bonus: 150, chem: 0 },
  { id: 7, title: 'Bubble Pop!', genre: 'Teen Crush / Energetic', bonus: 70, chem: 12 },
  { id: 8, title: 'Savage Heart', genre: 'Dark Rock Pop', bonus: 140, chem: 0 },
];

export const EP3_SONGS: Record<PositionCategory, Ep3Song[]> = {
  Vocal: [
    { id: 0, title: 'Before Dawn', desc: 'Ballad emosional dengan high note 3 oktaf' },
    { id: 1, title: 'Glass Melody', desc: 'Pop akustik harmonis 6 suara' },
    { id: 2, title: 'Paper Moon', desc: 'R&B vokal penuh ad-lib dramatis' },
    { id: 3, title: 'Horizon', desc: 'Anthem orkestra penuh kekuatan vokal' },
  ],
  Dance: [
    { id: 4, title: 'Ignition', desc: 'Koreografi hip-hop intens & sinkronisasi tajam' },
    { id: 5, title: 'Phantom Step', desc: 'Urban dance dengan dance break cepat' },
    { id: 6, title: 'Kryptonite', desc: 'Girl crush power dance bertenaga penuh' },
    { id: 7, title: 'Viper', desc: 'Kontemporer sensual & akrobatik panggung' },
  ],
  Rap: [
    { id: 8, title: 'Crownless', desc: 'Boom-bap keras dengan lirik pembuktian diri' },
    { id: 9, title: 'Neon Riot', desc: 'Trap tempo cepat dengan rap berantai' },
    { id: 10, title: 'Zero Mercy', desc: 'Swag hip-hop penuh hook adiktif' },
  ],
};

export const EP4_CONCEPTS: Ep4Concept[] = [
  {
    id: 0,
    title: 'Velvet Mirage',
    concept: 'Elegant / Dreamy',
    fit: ['Ice Princess', 'Shy Genius', 'Veteran'],
    desc: 'Lagu pop orkestra anggun dengan koreografi memukau.',
  },
  {
    id: 1,
    title: 'Voltage X',
    concept: 'Cyber Girl Crush',
    fit: ['Ace', 'Perfectionist', 'Ice Princess'],
    desc: 'Beat elektronik agresif dengan rap & dance break mematikan.',
  },
  {
    id: 2,
    title: 'Candy Cloud',
    concept: 'Bright / Refreshing',
    fit: ['Sunshine', 'Quirky', 'Underdog'],
    desc: 'Konsep ceria penuh warna dan fan-service manis.',
  },
  {
    id: 3,
    title: 'Crimson Crown',
    concept: 'Royal / Majestic',
    fit: ['Leader', 'Ace', 'Veteran'],
    desc: 'Aura ratu panggung yang megah dengan nada tinggi epik.',
  },
  {
    id: 4,
    title: '1000 Miles',
    concept: 'Emotional / Sentimental',
    fit: ['Shy Genius', 'Underdog', 'Leader'],
    desc: 'Pop melankolis yang menyentuh hati penonton.',
  },
  {
    id: 5,
    title: 'Tropical Rush',
    concept: 'Summer Funk / Groove',
    fit: ['Sunshine', 'Quirky', 'Perfectionist'],
    desc: 'Ritme funk enerjik penuh karisma musim panas.',
  },
];

export const EP5_SONGS: Ep5Song[] = [
  {
    id: 0,
    title: 'XI: Starlight Symphony',
    concept: 'Anthem / Inspirational',
    fit: ['Leader', 'Shy Genius', 'Veteran', 'Sunshine'],
    desc: 'Lagu perpisahan sekaligus awal baru penuh harmoni orkestra dan nada tinggi megah.',
  },
  {
    id: 1,
    title: 'XI: Crown Ignition',
    concept: 'Power Pop / Iconic',
    fit: ['Ace', 'Perfectionist', 'Ice Princess', 'Quirky', 'Underdog'],
    desc: 'Beat panggung final penuh ledakan karisma, dance break cepat, dan rap ikonik.',
  },
  {
    id: 2,
    title: 'XI: Moonlit Promise',
    concept: 'Dreamy / Fairytale',
    fit: ['Sunshine', 'Shy Genius', 'Underdog', 'Leader', 'Quirky'],
    desc: 'Melodi lembut berkilau dengan koreografi anggun dan ending yang bikin merinding.',
  },
];

export const NPC_GROUP_NAMES = [
  'Valkyrie', 'Lumina', 'Eclipse', 'Prism-6', 'Nova Rush', 'Seraphim',
  'Velvet Crown', 'Mirage', 'Blossom', 'Aether', 'Solstice', 'Ignite',
  'Siren-X', 'Starry', 'Tempest', 'Zenith', 'Celeste', 'Vortex',
  'Pixie Dust', 'Veritas', 'Crimson', 'Harmony',
];

export const GRADE_BASE_POP: Record<Grade, number> = {
  A: 2150,
  B: 1750,
  C: 1350,
  D: 1020,
  F: 760,
};

export const GRADES_ORDER: Grade[] = ['A', 'B', 'C', 'D', 'F'];
