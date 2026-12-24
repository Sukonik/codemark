const sovereign=(kingdom,beast,follower,files={})=>({kingdom,beast,follower,group:follower?'Hidden Seven':'Sovereign Five',files});
export const SOVEREIGNS=[
 sober('K1','Arkamor','Arka Morven','arkamor.webp','ark_papercraft.webp','ark_royal_anime.webp'),
 sovereign('K2','Fenrath','Fenna Rathwyn'),
 sober('K2','Ravash','Ravan Toshin','ravash.webp','rav_papercraft.webp','rav_royal_anime.webp'),
 sovereign('K3','Tauragon','Taura Gant'),sovereign('K4','Serynth','Seraya Nyth'),
 sober('K4','Skarvok','Skara Nyth','skarvok.webp','skar_papercraft.webp','skar_royal_anime.webp'),
 sovereign('K5','Lunareth','Lunara Ethiel'),sovereign('K6','Urulok',null,{beast:'../../../art/urulok.webp'}),
 sovereign('K8','Veyron',null),sovereign('K8','Sunvar',null),
 sovereign('K9','Grand Wardok',null,{beast:'../../../docs/design/sovereign-beasts/grand_wardok.webp'}),sovereign('K9','Borugath',null)
];
function sober(k,b,f,beast,paper,anime){const root='../../../docs/design/sovereign-beasts/';return sovereign(k,b,f,{beast:root+beast,papercraft:root+paper,anime:root+anime});}
export const TSU_ROOT='../../../docs/design/royal-collection/tsu-yakushi/';
