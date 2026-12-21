// Publish only reviewed changes. A retry must not consume a second number.
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {archiveRelease,versionOf} from './history.mjs';

const git=(...args)=>execFileSync('git',args,{encoding:'utf8',maxBuffer:32*1024*1024}).trim();
const node=(...args)=>execFileSync(process.execPath,args,{stdio:'inherit'});
const read=file=>readFileSync(file,'utf8').replaceAll('\r\n','\n');

function publish(){
  if(git('branch','--show-current')!=='main'||git('status','--porcelain'))throw Error('Commit the intended changes on main first');
  if(git('remote','get-url','origin')!=='https://github.com/peterkuo/typing-test-zh.git')throw Error('Check release destination');
  git('fetch','origin','main');
  const remote=git('rev-parse','FETCH_HEAD');
  if(remote===git('rev-parse','HEAD'))return console.log('Already published',remote);
  git('merge-base','--is-ancestor',remote,'HEAD');
  const prior=versionOf(git('show',remote+':index.html'));
  const version='v'+String(Number(prior.slice(1))+1).padStart(3,'0');
  if(versionOf(read('index.html'))!==version)throw Error('Preview the next release first');
  node('tools/prepare-preview.mjs','--check');
  node('--test');
  const files=archiveRelease(remote);
  node('--test');
  if(files.length && git('status','--porcelain','--',...files)){
    git('add','--',...files);
    git('diff','--cached','--check');
    if(git('diff','--name-only')||git('ls-files','--others','--exclude-standard'))throw Error('Review unexpected build changes');
    const identity=git('config','--name-only','--list').split('\n');
    const options=[];
    if(!identity.includes('user.name'))options.push('-c','user.name=Codex');
    if(!identity.includes('user.email'))options.push('-c','user.email=codex@users.invalid');
    git(...options,'commit','-m','release: '+version,'--',...files);
  }
  git('push','-u','origin','main');
  const sha=git('rev-parse','HEAD');
  if(git('ls-remote','origin','refs/heads/main').split(/\s/)[0]!==sha)throw Error('Check remote main');
  console.log(version,sha);
}
publish();
