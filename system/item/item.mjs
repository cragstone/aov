import { RollType, AOVCheck, CardType } from '../apps/checks.mjs'
import { isCtrlKey } from '../apps/helper.mjs'


export class AOVItem extends Item {

  /**
   * Determine default artwork based on the provided item data.
   * @param {ItemData} itemData  The source item data.
   * @returns {{img: string}}    Candidate item image.
   */
  static getDefaultArtwork (itemData) {
    switch (itemData.type) {
      case 'armour':
        return { img: 'systems/aov/art-assets/leather-armor.svg' };
      case 'skill':
        return { img: 'systems/aov/art-assets/anvil.svg' };
      case 'divine':
        return { img: 'systems/aov/art-assets/mighty-force.svg' };
      case 'devotion':
        return { img: 'systems/aov/art-assets/viking-longhouse.svg' };
      case 'family':
        return { img: 'systems/aov/art-assets/ages.svg' };
      case 'gear':
        return { img: 'systems/aov/art-assets/knapsack.svg' };
      case 'history':
        return { img: 'systems/aov/art-assets/scroll-unfurled.svg' };
      case 'hitloc':
        return { img: 'systems/aov/art-assets/arm-bandage.svg' };
      case 'homeland':
        return { img: 'systems/aov/art-assets/iceland.svg' };
      case 'npcpower':
        return { img: 'systems/aov/art-assets/lightning-helix.svg' };
      case 'passion':
        return { img: 'systems/aov/art-assets/shining-heart.svg' };
      case 'rune':
        return { img: 'systems/aov/art-assets/rune-stone.svg' };
      case 'runescript':
        return { img: 'systems/aov/art-assets/rune-sword.svg' };                                                
      case 'seidur':
        return { img: 'systems/aov/art-assets/magic-swirl.svg' };
      case 'species':
        return { img: 'systems/aov/art-assets/embrassed-energy.svg' };
      case 'thrall':
        return { img: 'systems/aov/art-assets/person.svg' };
      case 'weapon':
        return { img: 'systems/aov/art-assets/axe-sword.svg' };
      case 'weaponcat':
        return { img: 'systems/aov/art-assets/master-of-arms.svg' };
      case 'wound':
        return { img: 'systems/aov/art-assets/cut-palm.svg' };
      default:
        return super.getDefaultArtwork (itemData);
    }
  }

  /**
   *
   */
  prepareData () {
    super.prepareData()
  }

  /**
   *
   */
  getRollData () {
    const rollData = { ...this.system }
    if (!this.actor) return rollData
    rollData.actor = this.actor.getRollData()
    return rollData
  }

  /**
   *
   * @param event
   */
  async roll (event) {
    const item = this

    // Initialize chat data.
    const speaker = ChatMessage.getSpeaker({ actor: this.actor })
    const rollMode = game.settings.get('core', 'rollMode')
    const label = `[${item.type}] ${item.name}`

    // If there's no roll data, send a chat message.
    if (!this.system.formula) {
      ChatMessage.create({
        speaker: speaker,
        rollMode: rollMode,
        flavor: label,
        content: item.system.description ?? ''
      })
    }
    // Otherwise, create a roll and send a chat message from it.
    else {
      // Retrieve roll data.
      const rollData = this.getRollData()

      // Invoke the roll and submit it to chat.
      const roll = new Roll(rollData.formula, rollData)
      // If you need to store the value first, uncomment the next line.
      // const result = await roll.evaluate();
      roll.toMessage({
        speaker: speaker,
        rollMode: rollMode,
        flavor: label
      })
      return roll
    }
  }

  /**
   *
   * @param data
   * @param createOptions
   * @param root0
   * @param root0.types
   */
  static async createDialog (data={}, createOptions={}, { types, ...options }={}) {
    //Enter the document types you want to remove from the side bar create option - 'base' is removed in the super
    const invalid = ['wound', 'family', 'runescript', 'seidur', 'thrall']

    if (!types) types = this.TYPES.filter(type => !invalid.includes(type))
    else types = types.filter(type => !invalid.includes(type))
    return super.createDialog(data, createOptions, { types, ...options })
  }

  //Handle clickable rolls from macros
  /**
   *
   */
  async roll () {
    const item = this
    const actor = this.actor
    let ctrlKey = isCtrlKey(event ?? false)
    let altKey = event.altKey
    let shiftKey = event.shiftKey
    let cardType = CardType.UNOPPOSED
    let rollType = ''
    let skillId = ''
    let itemId = ''
    switch (item.type) {
      case 'passion':
        rollType = RollType.PASSION
        skillId = item._id
        if (ctrlKey) {
          cardType = CardType.AUGMENT
        } else if(event.altKey) {
          cardType = CardType.OPPOSED
        }
        break
      case 'skill':
        rollType = RollType.SKILL
        skillId = item._id
        if (ctrlKey) {
          cardType = CardType.AUGMENT
        } else if (event.altKey) {
          cardType = CardType.OPPOSED
        }
        break
      case 'weapon':
        rollType = RollType.WEAPON
        skillId = item._id
        cardType = CardType.COMBAT
        break
      default:
        item.sheet.render(true)
        return
    }

    AOVCheck._trigger({
      rollType,
      cardType,
      shiftKey,
      skillId,
      itemId,
      event,
      actor,
      characteristic: false
    })

    return
  }

}

