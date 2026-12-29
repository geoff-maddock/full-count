// how the voice engine will read a line, as sounds: node tools/ipa.mjs "Some words" ...
import {KokoroTTS} from 'kokoro-js';
export async function raw(t,voice='am_michael'){let out='';await KokoroTTS.prototype.generate.call({_validate_voice:v=>v[0],tokenizer:n=>{out=n;return{};},generate_from_ids:()=>0},t,{voice});return out;}
if(process.argv[1].endsWith('ipa.mjs'))for(const t of process.argv.slice(2))console.log(t,' ',await raw(t));
