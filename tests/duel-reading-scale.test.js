import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
test('the final typography cascade scales the duel stem without scaling the clock or scoreboard',()=>{
 const ui=readFileSync('src/ui-system.css','utf8');
 const layout=readFileSync('src/components/duel-layout.css','utf8');
 const stem=ui.match(/\.pm-redesign \.duel-question \.duel-case-text\s*\{([^}]+)\}/)?.[1];
 assert.ok(stem);
 assert.match(stem,/font-size:\s*calc\(clamp\([^)]*\)\s*\*\s*var\(--duel-reading-scale,1\)\)/);
 assert.doesNotMatch(stem,/(?:^|;)\s*font\s*:/);
 assert.match(layout,/\.duel-answer-text[\s\S]{0,400}font-size:calc\(1rem \* var\(--duel-reading-scale,1\)\)/);
 for(const css of [ui,layout])assert.doesNotMatch(css,/(?:clock|points)[^{}]*\{[^}]*var\(--duel-reading-scale/);
});
