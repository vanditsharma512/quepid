import path from 'node:path';import {JsonStore} from './store.js';import {seed,demoPassword} from './seed.js';
const store=await new JsonStore(path.resolve(process.env.DATA_FILE??'data/queueless.json')).init();const r=await store.tx(seed);console.log(JSON.stringify({...r,demoPassword},null,2));
