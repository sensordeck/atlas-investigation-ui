import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const [html,app,css,build]=await Promise.all([
  readFile('public/index.html','utf8'),
  readFile('public/app.js','utf8'),
  readFile('public/styles.css','utf8'),
  readFile('scripts/build.js','utf8')
]);

test('command strip presents only snapshot-backed governance metrics',()=>{
  assert.match(html,/id="command-strip"/);
  for(const value of ['Investigation progress','Frozen manifest','Selected view','Decision authority','调查进度','冻结清单','当前查看','结论权限'])assert.ok(app.includes(value),`missing command metric: ${value}`);
  assert.match(app,/14 \/ 14/);
  assert.match(app,/Human only/);
  assert.match(app,/仅限人工/);
});

test('progress labels match five completed stages with stage six current',()=>{
  assert.match(app,/Stage 6 of 10/);
  assert.match(app,/第 6\/10 阶段/);
  assert.match(app,/5 completed/);
  assert.match(app,/已完成 5 个阶段/);
  assert.match(app,/aria-valuenow="5"/);
  assert.doesNotMatch(app,/6 \/ 10 stages completed|已完成 6 \/ 10/);
  assert.match(css,/\.scope-progress i, \.mini-progress i\s*\{[^}]*width:\s*50%/s);
});

test('manifest coverage does not claim browser-side hash verification',()=>{
  assert.match(app,/14\/14 listed in frozen manifest/);
  assert.match(app,/冻结清单已列出 14\/14 项/);
  assert.match(app,/class="hash-disclosure"/);
  assert.match(app,/View SHA-256/);
  assert.match(app,/查看 SHA-256/);
  assert.doesNotMatch(app,/14 artifacts verified|14 个工件已校验|SHA-256 ✓/);
});

test('artifact source paths use a separated bilingual metadata rail',()=>{
  assert.match(app,/class="frozen-source"/);
  assert.ok(app.includes("'来源文件':'Source file'"));
  assert.match(css,/\.snapshot-card \.card-head\s*\{[^}]*border-bottom:\s*0/s);
  assert.match(css,/\.snapshot-card \.frozen-source\s*\{[^}]*margin:\s*14px 0/s);
  assert.match(css,/\.snapshot-card \.frozen-source code\s*\{[^}]*overflow-wrap:\s*anywhere[^}]*white-space:\s*normal/s);
  assert.doesNotMatch(css,/\.snapshot-card \.frozen-source code\s*\{[^}]*(?:text-overflow:\s*ellipsis|white-space:\s*nowrap)/s);
});

test('lifecycle distinguishes completed, current, next, and pending states',()=>{
  for(const state of ['completed','current','next','pending'])assert.ok(app.includes(`'${state}'`));
  assert.match(app,/aria-current="step"/);
  assert.match(css,/data-progress-state='completed'/);
  assert.match(css,/data-progress-state='current'/);
  assert.match(css,/data-progress-state='next'/);
});

test('assistant suggestions provide bounded local review responses',()=>{
  assert.match(app,/function assistantReply/);
  assert.match(app,/data-prompt/);
  assert.match(app,/insertAdjacentHTML\('beforeend',exchange\)/);
  assert.doesNotMatch(app,/\$\('#chat'\)\.innerHTML\+=/);
  assert.match(app,/Inspect the displayed artifact fields/);
  assert.match(app,/does not fill missing time segments, raw payloads, or root-cause conclusions/);
  assert.match(app,/不会补齐未提交的时间段、原始载荷或根因结论/);
});

test('localized live regions announce concise updates only',()=>{
  assert.match(app,/\.scope-progress'\)\.ariaLabel=locale==='zh'\?'已完成阶段':'Completed stages'/);
  assert.match(html,/id="stage-status"[^>]*role="status"[^>]*aria-live="polite"/);
  assert.match(html,/id="page-content" class="page-content"><\/div>/);
  assert.match(html,/id="chat" class="chat" role="log" aria-live="polite" aria-relevant="additions text"/);
  assert.match(app,/\$\('#stage-status'\)\.textContent=/);
});

test('responsive layout removes the former desktop-only minimum width',()=>{
  assert.match(css,/body\s*\{[^}]*min-width:\s*0/s);
  assert.match(css,/@media \(max-width: 1180px\)/);
  assert.match(css,/@media \(max-width: 1180px\)[\s\S]*?\.header-actions \.official-link\s*\{[^}]*display:\s*inline-flex/s);
  assert.match(css,/@media \(max-width: 900px\) and \(min-width: 761px\)/);
  assert.match(css,/@media \(max-width: 760px\)/);
  assert.match(css,/@media \(max-width: 430px\)/);
  assert.match(css,/\.header-actions #back-link\s*\{[^}]*display:\s*inline-flex/s);
  assert.doesNotMatch(css,/\.header-actions #back-link\s*\{[^}]*display:\s*none/s);
  assert.match(css,/prefers-reduced-motion/);
});

test('build emits locale-specific document metadata and official-site handoff links',()=>{
  assert.match(build,/zh-CN/);
  assert.match(build,/rel="canonical"/);
  assert.match(build,/localizedIndex\(route==='zh'\?'zh':'en',route\)/);
  assert.match(html,/hreflang="en"/);
  assert.match(html,/hreflang="zh-CN"/);
  assert.ok(app.includes('https://sensordeck.tech/zh/demo'));
  assert.ok(app.includes('https://sensordeck.tech/en/demo'));
});
