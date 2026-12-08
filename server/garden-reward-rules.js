// Cosmetic rewards only. Never feed these values into scores, rank, or game state.
export const gardenRewardBase=2;
export const gardenRewardVictory=5;
export const gardenRewardPageSize=40;
export const gardenGoldVersion=2;
export const gardenCoinStreakSize=3;
const gardenDuelQuestionLimit=40;
const gardenMaxCoinReward=gardenDuelQuestionLimit+Math.floor(gardenDuelQuestionLimit/gardenCoinStreakSize);
export const validGardenRewardAmount=(coins,version)=>version===gardenGoldVersion
 ?Number.isInteger(coins)&&coins>=1&&coins<=gardenMaxCoinReward
 :(version==null||version===1)&&[gardenRewardBase,gardenRewardVictory].includes(coins);
export function advanceGardenStreak(chain,bonus,correct){
 const streak=correct?chain+1:0;
 return {streak,bonus:bonus+Number(streak>0&&streak%gardenCoinStreakSize===0)};
}
export const gardenDuelId=id=>typeof id==='string'&&/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id);
export function gardenDuelReward(right,played,victory,version,bonus=0){
 if(!Number.isInteger(right)||right<=0||played<2)return {coins:0,bonus:0};
 return version===gardenGoldVersion?{coins:right+bonus,bonus}:{coins:victory?gardenRewardVictory:gardenRewardBase,bonus:0};
}
export const gardenRewardReceipt=(kind,row,coins,version)=>validGardenRewardAmount(coins,version)&&gardenDuelId(row.id)?{id:kind+':'+row.id,at:row.created,coins,...(version===gardenGoldVersion?{v:gardenGoldVersion}:{})}:null;
