import { AOVSelectLists } from '../../apps/select-lists.mjs'
import { AoVActorSheet } from './base-actor-sheet.mjs'
import { AOVActiveEffect } from '../../apps/active-effects.mjs'
import { AOVActiveEffectSheet } from '../../sheets/aov-active-effect-sheet.mjs'
import { AOVActor } from '../actor.mjs'
import { AOVDamage } from '../../apps/damage.mjs'

export class AoVNPCSheet extends AoVActorSheet {
  /**
   *
   * @param options
   */
  constructor (options = {}) {
    super(options)
  }

  static DEFAULT_OPTIONS = {
    classes: ['npc'],
    position: {
      width: 610,
      height: 690
    },
    window: {
      resizable: true
    }, 
    actions: {
      noteView: this.#noteView
    }
  }

  static PARTS = {
    header: {
      template: 'systems/aov/templates/actor/npc/npc.header.hbs',
      scrollable: ['']
    },
    tabs: { template: 'systems/aov/templates/generic/tab-navigation.hbs' },    
    details: {template: 'systems/aov/templates/actor/npc/npc.details.hbs' },
    gear: {template: 'systems/aov/templates/actor/npc/npc.gear.hbs' },    
    effects: {template: 'systems/aov/templates/actor/npc/npc.effects.hbs' },   
    stats: {template: 'systems/aov/templates/actor/npc/npc.stats.hbs' },
    notes: {
      template: 'systems/aov/templates/actor/npc/npc.notes.hbs',
      scrollable: ['']
    }
  }

  /**
   *
   * @param options
   */
  async _prepareContext (options) {
    let context = await super._prepareContext(options)
    // Prepare tabs
    if (!this.tabGroups.primary) this.tabGroups.primary = 'details';
    let parts = ['details', 'gear', 'stats', 'effects'];
    context.tabs = this._initTabs('primary', parts);

    context.persTypeOptions = await AOVSelectLists.persType()
    context.persName = game.i18n.localize('AOV.Personality.' + this.actor.system.persType)
    context.displayNotes = this.actor.system.noteView
    context.enrichedDescription = await foundry.applications.ux.TextEditor.implementation.enrichHTML(
      this.actor.system.description,
      {
        async: true,
        secrets: this.document.isOwner,
        rollData: this.actor.getRollData(),
        relativeTo: this.actor
      }
    )
    context.enrichedGMNotes = await foundry.applications.ux.TextEditor.implementation.enrichHTML(
      this.actor.system.gmNotes,
      {
        async: true,
        secrets: this.document.isOwner,
        rollData: this.actor.getRollData(),
        relativeTo: this.actor
      }
    )
    context.effects = await AOVActiveEffectSheet.getActorEffectsFromSheet(this.document)
    await this._prepareItems(context)
    await this._prepareStatus(context);
    return context
  }

  /** @override */
  async _preparePartContext (partId, context) {
    switch (partId) {
      case 'details':
      case 'gear':        
      case 'stats':
      case 'effects':
        context.tab = context.tabs[partId];
       }
    return context;
  }

  /**
   *Handle Actor's Statuses
   * @param context
   */  
  _prepareStatus(context) {
    context.statusIcons = CONFIG.statusEffects
      .map((c) => {
        const hasCondition = this.actor.statuses.has(c.id);
        return {
          id: c.id,
          name: c.name,
          img: c.img,
          active: hasCondition,
        };
      })
      .reduce((acc, o, index) => {
        acc[o.id] = o;
        return acc;
      }, {});
  }
    
  //Handle Actor's Items
  /**
   *
   * @param context
   */
  async _prepareItems (context) {
    const gears = []
    const skills = []
    const hitLocs = []
    const weapons = []
    const powers = []
    const passions = []
    const devotions = []

    for (let itm of this.document.items) {
      if (itm.type === 'gear') {
        gears.push(itm)
      } else if (itm.type === 'skill') {
        skills.push(itm)
      } else if (itm.type === 'hitloc') {
        if (itm.system.lowRoll === itm.system.highRoll) {
          itm.system.label = itm.system.lowRoll
        } else {
          itm.system.label = itm.system.lowRoll + '-' + itm.system.highRoll
        }
        itm.system.order = itm.system.lowRoll
        if (itm.system.order === 0) {itm.system.order = 999}
        hitLocs.push(itm)
      } else if (itm.type === 'weapon') {
        itm.system.damTypeLabel = game.i18n.localize('AOV.DamType.'+ itm.system.damType)
        itm.system.dbLabel = game.i18n.localize('AOV.DamMod.'+itm.system.damMod)
        weapons.push(itm)
      } else if (['npcpower','divine'].includes(itm.type)) {
        itm.system.enrichedDescription = await foundry.applications.ux.TextEditor.implementation.enrichHTML(
          itm.system.description,
          { async: true }
        )        
        powers.push(itm)
      } else if (itm.type === 'passion') {
        passions.push(itm)
      } else if (itm.type === 'devotion') {
        devotions.push(itm)
      }

    }

    //Sort Hit Locs by D20
    hitLocs.sort(function (a, b) {
      let x = a.system.order
      let y = b.system.order
      if (x < y) { return -1 };
      if (x > y) { return 1 };
      return 0
    })

    //Sort Power by Priority Order then alphabetically
    powers.sort(function (a, b) {
      let r = a.name
      let s = b.name
      let x = a.system.priority
      let y = b.system.priority
      if (x < y) { return 1 };
      if (x > y) { return -1 };
      if (r < s) { return -1 };
      if (s > r) { return 1 };
      return 0
    })


    context.gears = gears.sort(function (a, b) {return a.name.localeCompare(b.name)})
    context.skills = skills.sort(function (a, b) {return a.name.localeCompare(b.name)})
    context.hitLocs = hitLocs
    context.weapons = weapons.sort(function (a, b) {return a.name.localeCompare(b.name)})
    context.powers = powers
    context.passions = passions.sort(function (a, b) {return a.name.localeCompare(b.name)})
    context.devotions = devotions.sort(function (a, b) {return a.name.localeCompare(b.name)})
  }



  //Activate event listeners using the prepared sheet HTML
  /**
   *
   * @param context
   * @param _options
   */
  _onRender (context, _options) {
    this._dragDrop.forEach((d) => d.bind(this.element))
    this.element.querySelectorAll('.skill-inline').forEach(n => n.addEventListener('change', this.#skillInline.bind(this)))
  }

  //--------------LISTENERS------------------

  //Edit Skills Inline
  /**
   *
   * @param event
   */
  async #skillInline (event) {
    event.preventDefault()
    event.stopImmediatePropagation()
    const itemId = event.currentTarget.closest('.item').dataset.itemId
    let newVal = event.target.value
    let field = ''
    if (event.target.dataset.field === 'itemName') {
      field = 'name'
    } else if (event.target.dataset.field === 'powerDescription') {
      field = 'system.description'
    } else {
      field = 'system.' + event.target.dataset.field
    }
    const item = this.actor.items.get(itemId)
    await item.update({ [field]: newVal })
  }

  //--------------ACTIONS-------------------
  //Change Note View for NPC
  /**
   *
   * @param event
   */
  static async #noteView (event, target) {
    event.preventDefault()
    event.stopImmediatePropagation()
    await this.actor.update({ 'system.noteView' : !this.actor.system.noteView })
    this.render['notes']
  }
}
