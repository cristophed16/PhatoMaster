// Cosmetic rewards only. Never feed these values into scores, rank, or game state.
export const gardenRewardBase=2;
export const gardenRewardVictory=5;
export const gardenRewardPageSize=40;
export const gardenGoldVersion=3;
export const hasGardenStreakRewards=version=>version===2||version===gardenGoldVersion;
export const gardenCoinStreakSize=3;
const gardenDuelQuestionLimit=40;
export const gardenPointsPerCoin=500;
const gardenMaxStreakReward=gardenDuelQuestionLimit+Math.floor(gardenDuelQuestionLimit/gardenCoinStreakSize);
export const validGardenRewardAmount=(coins,version)=>hasGardenStreakRewards(version)
 ?Number.isInteger(coins)&&coins>=1&&coins<=gardenMaxStreakReward+(version===gardenGoldVersion?Math.floor(gardenDuelQuestionLimit*100/gardenPointsPerCoin):0)
 :(version==null||version===1)&&[gardenRewardBase,gardenRewardVictory].includes(coins);
export function advanceGardenStreak(chain,bonus,correct){
 const streak=correct?chain+1:0;
 return {streak,bonus:bonus+Number(streak>0&&streak%gardenCoinStreakSize===0)};
}
export const gardenDuelId=id=>typeof id==='string'&&/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id);
export function gardenDuelReward(right,played,victory,version,bonus=0,points=0){
 if(!Number.isInteger(right)||right<=0||played<2)return {coins:0,bonus:0};
 if(!hasGardenStreakRewards(version))return {coins:victory?gardenRewardVictory:gardenRewardBase,bonus:0};
 const scoreBonus=version===gardenGoldVersion&&Number.isSafeInteger(points)&&points>0?Math.floor(points/gardenPointsPerCoin):0;
 return {coins:right+bonus+scoreBonus,bonus,scoreBonus};
}
export const gardenRewardReceipt=(kind,row,coins,version)=>validGardenRewardAmount(coins,version)&&gardenDuelId(row.id)?{id:kind+':'+row.id,at:row.created,coins,...(hasGardenStreakRewards(version)?{v:version}:{})}:null;
