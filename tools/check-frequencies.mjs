import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
import {read} from './prepare-preview.mjs';

const [tw,cn]=runInNewContext(read('simplified.js')+'\n;[twPractice,cnPractice]');
for(const [bank,file,hash] of [
  [tw,process.argv[2],'a16fb2136770b8430d338573b528c63c8798bbf21373dfd6c8f9ea88ad6d0ca3'],
  [cn,process.argv[3],'7197c3211ddd98962b036cdf40324d1ea2bfaa12bd028e68faa70111a88e12a8']
]){
  assert(file,'Pass the original phrase.occ and dict.txt files in this order');
  const raw=readFileSync(file);
  assert.equal(createHash('sha256').update(raw).digest('hex'),hash);
  const counts=new Map();
  for(const row of raw.toString().split(/\r?\n/)){
    const [word,count]=row.split(' ');
    counts.set(word,Number(count));
  }
  for(const [word,count] of Object.entries(bank.frequency))assert.equal(counts.get(word),count,word);
  console.log(bank===tw?'McBopomofo':'jieba',Object.keys(bank.frequency).length,'verified');
}
