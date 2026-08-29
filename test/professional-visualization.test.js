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
  for(const value of ['Investigation progress','Evidence integrity','Selected view','Decision authority','调查进度','证据完整性','当前查看','结论权限'])assert.ok(app.includes(value),`missing command metric: ${value}`);
  assert.match(app,/14 \/ 14/);
  assert.match(app,/Human only/);
  assert.match(app,/仅限人工/);
});

test('artifact source paths use a separated bilingual metadata rail',()=>{
  assert.match(app,/class="frozen-source"/);
  assert.ok(app.includes("'来源文件':'Source file'"));
  assert.match(css,/\.snapshot-card \.card-head\s*\{[^}]*border-bottom:\s*0/s);
  assert.match(css,/\.snapshot-card \.frozen-source\s*\{[^}]*margin:\s*14px 0/s);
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
  assert.match(app,/does not fill missing time segments, raw payloads, or root-cause conclusions/);
  assert.match(app,/不会补齐未提交的时间段、原始载荷或根因结论/);
});

test('responsive layout removes the former desktop-only minimum width',()=>{
  assert.match(css,/body\s*\{[^}]*min-width:\s*0/s);
  assert.match(css,/@media \(max-width: 1180px\)/);
  assert.match(css,/@media \(max-width: 760px\)/);
  assert.match(css,/@media \(max-width: 430px\)/);
  assert.match(css,/prefers-reduced-motion/);
});

test('build emits locale-specific document metadata and official-site handoff links',()=>{
  assert.match(build,/zh-CN/);
  assert.match(build,/rel="canonical"/);
  assert.match(html,/hreflang="en"/);
  assert.match(html,/hreflang="zh-CN"/);
  assert.ok(app.includes('https://sensordeck.tech/zh/demo'));
  assert.ok(app.includes('https://sensordeck.tech/en/demo'));
});
