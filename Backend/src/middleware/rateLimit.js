const client = require('../config/redis');


async function OuterRateLimit(api) {

  const count = await client.incr('ratelimit:'+api);
  if(count===1){
    await client.expire("ratelimit:"+api,60)
  }
  if(count>50){
    return false;
  }else{
    return true;
  }
  
}

async function InnerRateLimit(api,path,limit) {

  const count = await client.incr('ratelimit:'+api+":"+path);
  if(count===1){
    await client.expire("ratelimit:"+api+":"+path,60)
  }
  if(count>limit){
    return false;
  }else{
    return true;
  }
  
}


module.exports = { OuterRateLimit, InnerRateLimit };