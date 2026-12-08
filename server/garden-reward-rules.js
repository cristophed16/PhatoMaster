// Cosmetic rewards only. Never feed these values into scores, rank, or game state.
export const gardenRewardBase=2;
export const gardenRewardVictory=5;
export const gardenRewardPageSize=40;
export const gardenDuelId=id=>typeof id==='string'&&/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id);
export const gardenDuelReward=(right,played,victory)=>right>0&&played>=2?(victory?gardenRewardVictory:gardenRewardBase):0;
export const gardenRewardReceipt=(kind,row,coins)=>coins&&gardenDuelId(row.id)?{id:kind+':'+row.id,at:row.created,coins}:null;
