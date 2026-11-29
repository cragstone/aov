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

  static allStatusEffects = [
    // this one first to be extra familiar and useful
    {
      id: AOVStatusEffects.DEAD,
      name: "AOV.dead",
      img: "icons/svg/skull.svg",
    },
    {
      id: AOVStatusEffects.DEBILITATED,
      name: "AOV.debilitated",
      img: "icons/svg/degen.svg",
    },
    {
      id: AOVStatusEffects.UNCONSCIOUS,
      name: "AOV.unconscious",
      img: "icons/svg/unconscious.svg",
    },
    {
      id: AOVStatusEffects.DYING,
      name: "AOV.dying",
      img: "systems/aov/art-assets/dying.svg",
    },
    {
      id: AOVStatusEffects.BERSERK,
      name: "AOV.berserk",
      img: "systems/aov/art-assets/enrage.svg",
    },
    {
      id: AOVStatusEffects.BREATHING,
      name: "AOV.breathing",
      img: "systems/aov/art-assets/breathing.svg",
    },
    {
      id: AOVStatusEffects.DROWNING,
      name: "AOV.drowning",
      img: "systems/aov/art-assets/drowning.svg",
    },
    {
      id: AOVStatusEffects.DISEASED,
      name: "AOV.diseased",
      img: "systems/aov/art-assets/vomiting.svg",
    },
    {
      id: AOVStatusEffects.POISONED,
      name: "AOV.poisoned",
      img: "systems/aov/art-assets/poison-bottle.svg",
    }    

  ];
}
