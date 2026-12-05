import fs from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
export const collections=['users','customerProfiles','organizations','branches','categories','categoryTemplates','departments','services','queues','resources','tokens','counters','appointments','visits','queueEvents','predictions','notifications','auditLogs','feedback','modelMetadata','idempotency','sessions'];
export const empty=()=>Object.fromEntries(collections.map(k=>[k,[]]));
// Local demo adapter. MongoStore implements the same synchronous callback boundary.
export class JsonStore {
 constructor(file){this.file=file;this.tail=Promise.resolve();this.state=empty();}
 async init(){if(this.file){try{this.state={...empty(),...JSON.parse(await fs.readFile(this.file,'utf8'))};}catch(e){if(e.code!=='ENOENT')throw e;}}return this;}
 read(fn){return fn(structuredClone(this.state));}
 tx(fn){const p=this.tail.then(async()=>{const draft=structuredClone(this.state);const result=fn(draft);if(result?.then)throw Error('transaction callback must be synchronous');if(this.file){await fs.mkdir(path.dirname(this.file),{recursive:true});const tmp=this.file+'.'+randomUUID()+'.tmp';await fs.writeFile(tmp,JSON.stringify(draft,null,2),{mode:0o600});await fs.rename(tmp,this.file);}this.state=draft;return structuredClone(result);});this.tail=p.catch(()=>{});return p;}
}
