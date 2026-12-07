import pack from './voice-pack.json';
import { assetUrl } from './asset-url';
import { audioKey, type AudioKeyPart } from './audio-key';
export type WordTiming = { text: string; start: number; end: number };
export type VoiceRecording = { key: string; url: string; start: number; end: number; words: WordTiming[]; voice: string; rate: string };
const recordings = pack as VoiceRecording[];
export const VOICE_AUDIO: Record<string, VoiceRecording> = Object.fromEntries(recordings.map(row => [row.key, { ...row, url: assetUrl(row.url) }]));
const normalizedKey = (parts: AudioKeyPart[]) => audioKey(parts.map(part => ({...part, text: part.text.toLowerCase().replace(/[’‘]/g,"'").replace(/[.,!?:;]+/g,'').trim()})));
const aliases = new Map<string, VoiceRecording>();
for (const [key, row] of Object.entries(VOICE_AUDIO)) {
 const pairs = JSON.parse(key) as [string,string][];
 aliases.set(normalizedKey(pairs.map(([text,lang]) => ({text,lang}))), row);
}
export const voiceClip = (parts: AudioKeyPart[]) => parts.some(part => part.voiceRole === "conversation") ? undefined : VOICE_AUDIO[audioKey(parts)] ?? aliases.get(normalizedKey(parts));
export const voiceAudioUrls = () => [...new Set(Object.values(VOICE_AUDIO).map(row => row.url))];
/** Match display tokens to the provider's real word boundaries, including contractions and punctuation. */
export function alignDisplayWords(text: string, timings: WordTiming[]): WordTiming[] {
 const clean = (value:string) => value.toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
 let spokenCursor=0;
 const spans=timings.map(word => { const start=spokenCursor; spokenCursor+=clean(word.text).length; return {start,end:spokenCursor,word}; });
 let cursor=0;
 return text.split(/\s+/).filter(Boolean).map(token => {
  const start=cursor; cursor+=clean(token).length;
  const matches=spans.filter(span => span.end>start&&span.start<cursor);
  const adjacent=spans.filter(span => span.end <= cursor).at(-1)?.word ?? spans[0]?.word;
  const first=matches[0]?.word ?? adjacent; const last=matches.at(-1)?.word ?? adjacent;
  return {text:token,start:first?.start??timings.at(-1)?.end??0,end:last?.end??first?.end??timings.at(-1)?.end??0};
 });
}
