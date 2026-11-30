export class AOVStatusEffects {
  static DEBILITATED = "debilitated";
  static UNCONSCIOUS = "unconscious";
  static DYING = "dying";
  static BERSERK = "berserk";
  static DEAD = "dead";
  static BREATHING = "breathing";
  static DROWNING = "drowning";
  static DISEASED = "diseased";
  static POISONED = "poisoned";  
  static SIFSBLESSING = "sifsblessing"
  static WEAPONMASTERY = "weaponmastery"
  static WARCRY = "warcry"  
  static ULLURSSHIELD = "ullursshield"    

  static allStatusEffects = [
    // this one first to be extra familiar and useful
    {
      id: AOVStatusEffects.DEAD,
      name: "AOV.dead",
      img: "icons/svg/skull.svg",
      visible: true,
    },
    {
      id: AOVStatusEffects.DEBILITATED,
      name: "AOV.debilitated",
      img: "icons/svg/degen.svg",
      visible: true,      
    },
    {
      id: AOVStatusEffects.UNCONSCIOUS,
      name: "AOV.unconscious",
      img: "icons/svg/unconscious.svg",
      visible: true,      
    },
    {
      id: AOVStatusEffects.DYING,
      name: "AOV.dying",
      img: "systems/aov/art-assets/dying.svg",
      visible: true,      
    },
    {
      id: AOVStatusEffects.BERSERK,
      name: "AOV.berserk",
      img: "systems/aov/art-assets/enrage.svg",
      visible: false,      
    },
    {
      id: AOVStatusEffects.BREATHING,
      name: "AOV.breathing",
      img: "systems/aov/art-assets/breathing.svg",
      visible: false,      
    },
    {
      id: AOVStatusEffects.DROWNING,
      name: "AOV.drowning",
      img: "systems/aov/art-assets/drowning.svg",
      visible: false,      
    },
    {
      id: AOVStatusEffects.DISEASED,
      name: "AOV.diseased",
      img: "systems/aov/art-assets/vomiting.svg",
      visible: false,      
    },
    {
      id: AOVStatusEffects.POISONED,
      name: "AOV.poisoned",
      img: "systems/aov/art-assets/poison-bottle.svg",
      visible: false,      
    },
    {
      id: AOVStatusEffects.SIFSBLESSING,
      name: "AOV.sifsblessing",
      img: "systems/aov/art-assets/grain-bundle.svg",
      visible: false,      
    },
    {
      id: AOVStatusEffects.WEAPONMASTERY,
      name: "AOV.weaponmastery",
      img: "systems/aov/art-assets/axe-sword.svg",
      visible: false,      
    },
    {
      id: AOVStatusEffects.WARCRY,
      name: "AOV.warcry",
      img: "systems/aov/art-assets/shouting.svg",
      visible: false,      
    },
    {
      id: AOVStatusEffects.ULLURSSHIELD,
      name: "AOV.ullursshield",
      img: "systems/aov/art-assets/viking-shield.svg",
      visible: false,      
    }     

  ];
}
