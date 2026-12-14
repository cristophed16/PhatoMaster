import {renameSync,mkdirSync,copyFileSync} from 'node:fs';
renameSync('dist','dist-client-temp');
mkdirSync('dist/server',{recursive:true});
renameSync('dist-client-temp','dist/client');
copyFileSync('server/index.js','dist/server/index.js');
copyFileSync('server/sync.js','dist/server/sync.js');

for (const f of ['study-notes.js','hemostasis-matches.js','garden-rewards.js','garden-reward-rules.js','social-profile.js','social-profile-shape.js','nameplate-catalog.js','duels.js','duel-history.js','group-duels.js','library-sharing.js','share-question.js','duel-wildcards.js','clinical-clue-spans.js','duel-cases.js','duel-library.js','duel-clinical-review.js','duel-enam-text-only.js','duel-enam-aspefam-2025.js','duel-enam-aspefam-2026.js','duel-difficulty.js','duel-novelty.js','duel-bank.js','duel-topics-medicine.js','duel-topics-pedob.js','duel-topics-surgpsy.js','enam.js','enam-membership.js','enam-practice-catalog.js','enam-categories.js','enam-ciphertext.js','crimed.js','crimed-ciphertext.js','crimed-ciphertext-rev2.js','crimed-ciphertext-rev3.js'])copyFileSync('server/'+f,'dist/server/'+f);
