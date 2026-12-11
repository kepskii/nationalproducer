import test from 'node:test';
import assert from 'node:assert/strict';
import { buildHeadlineForTag } from './headlines';
import { buildSocialCaption } from '../utils/shareCard';
import { buildRankingComments } from './netizen';
import { detectBrowserLang, setLang } from '../i18n';
import { Trainee } from '../types/game';

const sampleTrainee: Trainee = {
  id: 't-sample',
  name: 'Hana',
  age: 19,
  cat: 'K',
  country: 'KR',
  pos: 'Main Vocal',
  grade: 'A',
  oldGrade: 'A',
  gradeShift: 0,
  arch: 'Leader',
  bio: 'Warm leader',
  points: 8200,
  playerPoints: 4000,
  prevRank: 5,
  lastEvent: '',
  eliminated: false,
  appearance: {
    skinTone: '#f4c7a5',
    hairColor: '#1f2937',
    hairHighlight: '#374151',
    hairStyle: 1,
    eyeColor: '#111827',
    outfitAccent: '#ec4899',
    accessory: 'none',
    lipTone: '#f43f5e',
  },
};

test('buildHeadlineForTag generates localized portal headlines for each tag', () => {
  setLang('ko');
  const evil = buildHeadlineForTag('EVIL_EDIT', sampleTrainee, 3);
  assert.equal(evil.tag, 'EVIL_EDIT');
  assert.equal(evil.episode, 3);
  assert.ok(evil.headline.includes('Hana'));
  assert.ok(evil.headline.includes('악마의 편집'));

  setLang('en');
  const angel = buildHeadlineForTag('ANGEL_EDIT', sampleTrainee, 4);
  assert.equal(angel.tag, 'ANGEL_EDIT');
  assert.ok(angel.headline.includes('ANGEL EDIT'));
  setLang('id');
});

test('buildSocialCaption includes fandom hashtag and debut group name', () => {
  setLang('en');
  const caption = buildSocialCaption({
    debutName: 'LUMINA',
    fandomName: 'STARLIGHT',
    biasName: 'Hana',
    biasRank: 1,
    songTitle: 'Crown',
  });
  assert.ok(caption.includes('LUMINA'));
  assert.ok(caption.includes('#STARLIGHT'));
  assert.ok(caption.includes('#1'));
  setLang('id');
});

test('buildRankingComments prioritizes portalTag buzz when provided', () => {
  setLang('ko');
  const posts = buildRankingComments({
    bias: sampleTrainee,
    biasRank: 3,
    episode: 5,
    dramaEvents: [],
    top1Name: 'Hana',
    portalTag: 'VIRAL_FANCAM',
  });
  assert.ok(posts.length >= 2);
  assert.ok(posts[0].text.includes('Hana'));
  setLang('id');
});

test('detectBrowserLang falls back safely in non-browser environment', () => {
  const detected = detectBrowserLang();
  assert.ok(['id', 'en', 'ko', 'ja'].includes(detected));
});
