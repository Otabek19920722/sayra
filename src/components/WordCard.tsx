// So‘z kartochkasi (dizayndagi "family" kartochkasi asosida).
import { useState } from 'preact/hooks';
import { tts } from '../lib/speech';
import type { Word } from '../lib/types';
import { IMic, ISlow, ISpeaker, IWarn } from './Icons';
import { SpeakCheck } from './Speech';
import { Highlight, SayBtn } from './ui';

export function WordCard({ word, voice = true, hideMeaning = false }: { word: Word; voice?: boolean; hideMeaning?: boolean }) {
  const [speak, setSpeak] = useState(false);
  const [reveal, setReveal] = useState(!hideMeaning);
  return (
    <div class="stack" style={{ gap: '12px' }}>
      <div class="stack" style={{ gap: '6px' }}>
        <div class="row" style={{ gap: '8px', flexWrap: 'wrap' }}>
          {word.posUz && <span class="pill">{word.posUz}</span>}
          {word.level && <span class="pill plain">{word.level}</span>}
        </div>
        <div class="word-big" lang="en">{word.en}</div>
        {(word.ipa || word.read) && (
          <div class="row" style={{ gap: '10px', flexWrap: 'wrap', fontSize: '17px' }}>
            {word.ipa && <span class="ipa muted" lang="en">{word.ipa}</span>}
            {word.read && <span><span class="muted small">o‘qilishi: </span><b>{word.read}</b></span>}
          </div>
        )}
      </div>

      {voice && (
        <div class="audio-row">
          <button type="button" class="btn btn-soft" onClick={() => tts.speak(word.en)}><ISpeaker size={18} />Tinglash</button>
          <button type="button" class="btn btn-soft" onClick={() => tts.speak(word.en, { slow: true })}><ISlow size={18} />Sekin</button>
          <button type="button" class="btn btn-soft" aria-pressed={speak} onClick={() => setSpeak(!speak)}><IMic size={18} />Ayting</button>
        </div>
      )}
      {voice && speak && <div class="card flat"><SpeakCheck target={word.en} autoFocus /></div>}

      {reveal ? (
        <div class="stack" style={{ gap: '4px' }}>
          <span class="small muted">Ma’nosi</span>
          <div class="h2">{word.uz}</div>
          {word.forms && <div class="small muted">{word.forms}</div>}
        </div>
      ) : (
        <button type="button" class="btn btn-outline btn-block" onClick={() => setReveal(true)}>Ma’nosini ko‘rsatish</button>
      )}

      {word.ex && (
        <div class="example">
          <div class="grow">
            <div lang="en" style={{ fontSize: '17px' }}><Highlight text={word.ex} word={word.en.split(' ')[0]} /></div>
            {word.exUz && reveal && <div class="small muted" style={{ marginTop: '2px' }}>{word.exUz}</div>}
          </div>
          {voice && <SayBtn text={word.ex} label="Misolni tinglash" />}
        </div>
      )}

      {word.ff && (
        <div class="ff" role="note">
          <IWarn size={20} />
          <div><b>Diqqat: </b>{word.ff}</div>
        </div>
      )}
      {word.tip && <div class="tip small"><b>Talaffuz: </b>{word.tip}</div>}
    </div>
  );
}
