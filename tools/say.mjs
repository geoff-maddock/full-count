// Corrections to how the voice engine reads names and tricky words. It works on the sounds (IPA), so spelling on screen never changes.
// Check a line with: node tools/ipa.mjs "the line". A changed correction re-records only the lines it touches.
const FIX=[
  [/ɹˈɜːk|ɹˈɔːk/g,'ɹˈɔːɹk'],                         // Rourke
  [/klˈɛmɛnt/g,'kləmˈɛnti'],                         // Clemente
  [/tˈævɛɹz|tˈaveəz|tˈævɛəz|tˈævɑːz/g,'təvˈɑːɹɛz'],  // Tavares
  [/kˈæsɛlən|kˈasɛlən/g,'kˈæstələn'],                // Castellan
  [/pɹˈɪjə nˈɛɹ/g,'pɹˈiːjə nˈaɪɚ'],                  // Priya Nair
  [/kjˈuːbɪˌ?æk|kjˈuːbɪˌ?ak/g,'kˈuːbiˌæk'],          // Kubiak
  [/kɹˈɑːl|kɹˈɒl/g,'kɹˈoʊl'],                        // Krol
  [/lˈɪndkvɪst/g,'lˈɪndkwɪst'],                      // Lindqvist
  [/pɹˈɪjə/g,'pɹˈiːjə'],                             // Priya
  [/pˈɪɹ[ɑɒə]ː?ɡiz/g,'pɪɹˈoʊɡiz'],                   // pierogies
  [/dʒˌ?[æa]lɐpˈiːnjoʊ|dʒˌ?[æa]lɐpˈiːnjəʊ/g,'hˌɑːləpˈeɪnjoʊ'], // jalapeño
  [/jˈɪnts/g,'jˈɪnz'],                               // yinz
  [/ɪnnˈɪŋz/g,'ˈɪnɪŋz'],                             // innings
  [/aʊtfˈiːld/g,'ˈaʊtfˌiːld'],[/ɪnfˈiːld/g,'ˈɪnfˌiːld'],
  [/ɡˈeɪtz/g,'ɡˈeɪts'],                              // gate's
  [/jˈuːzd t/g,'jˈuːst t'],                          // used to
  [/jˈuːs(?= ðə| jʊɹ)/g,'jˈuːz'],                    // use the, use your
  [/klˈoʊs(?= ðə dˈoːɹ)/g,'klˈoʊz'],                 // close the door
  [/stˈɪl lˈɪv/g,'stˈɪl lˈaɪv'],                     // still live
  [/ɹˈiːd(?= jʊɹ fˈaɪl)/g,'ɹˈɛd'],                   // read your file
  [/\.,/g,','],                                      // no double pause after D.K.
  [/tˈeɪk ɐ bˈoʊ/g,'tˈeɪk ɐ bˈaʊ'],                  // take a bow
];
export const clean=t=>t.replace(/’/g,"'").replace(/[“”]/g,'');
export const fix=s=>FIX.reduce((a,[r,b])=>a.replace(r,b),s);
