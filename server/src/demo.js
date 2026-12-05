// Local-only development runner. Never use this mode for a public deployment.
process.env.DEMO_MODE='true';process.env.HOST='127.0.0.1';
const {createApp}=await import('./server.js');
const app=await createApp({storage:'json',demo:true,mlUrl:process.env.ML_SERVICE_URL??'http://127.0.0.1:8001'});
const port=Number(process.env.PORT??5000);
app.server.listen(port,'127.0.0.1',()=>console.log(`QueueLess demo: http://127.0.0.1:${port}/api/health | ${app.express?'Express':'native HTTP'} | ${app.socketIO?'Socket.IO + SSE':'SSE'} | local JSON`));
for(const signal of ['SIGINT','SIGTERM'])process.on(signal,()=>app.close().then(()=>process.exit(0)));
