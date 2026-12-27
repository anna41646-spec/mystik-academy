// All inventory and plot changes share the hero's one atomic storage write.
window.GardenStore = (() => {
  const crops = new Set(['alchemy_009','training_flower','alchemy_008','alchemy_010','alchemy_012']);
  function read() {
    return structuredClone(player?.garden || {});
  }
  function stock(id) {
    return player?.inventory.find(e=>e.id===id)?.quantity || 0;
  }
  function save(next,reward) {
    if(!player || !next || !Array.isArray(player.inventory)) return false;
    const prev = player.garden || {};
    const rev = prev.revision ?? 0;
    if((next.revision ?? 0)!==rev || !Number.isSafeInteger(rev)) return false;
    const garden = structuredClone(next);
    garden.revision = rev+1;
    const claims = {...player.gardenClaims};
    const inventory = structuredClone(player.inventory);
    if(reward) {
      const {id,claimId} = reward;
      if(!crops.has(id) || typeof claimId!=='string' || !claimId.length ||
         claimId.length>256 || Object.hasOwn(claims,claimId)) return false;
      const item = inventory.find(e=>e.id===id);
      if(item) {
        if(!Number.isSafeInteger(item.quantity+1) || item.quantity<0)return false;
        item.quantity++;
      } else inventory.push({id,quantity:1});
      Object.defineProperty(claims,claimId,{value:id,enumerable:true});
    }
    const candidate={...player,garden,gardenClaims:claims,inventory,lastSaved:new Date().toISOString()};
    if(!persistHero(candidate)) return false;
    Object.assign(player,candidate);
    next.revision=garden.revision;
    return true;
  }
  return Object.freeze({read,stock,save,now:()=>Date.now()});
})();
