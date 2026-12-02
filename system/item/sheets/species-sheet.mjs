import { AoVItemSheet } from './base-item-sheet.mjs'
import { AOVUtilities } from '../../apps/utilities.mjs'
import { AOVActiveEffectSheet } from '../../sheets/aov-active-effect-sheet.mjs'


export class AoVSpeciesSheet extends AoVItemSheet {

  static DEFAULT_OPTIONS = {
    classes: ['species'],
    position: {
      height: 680
    }
  }

  static PARTS = {
    header: { template: 'systems/aov/templates/item/item.header.hbs' },
    tabs: { template: 'systems/aov/templates/generic/tab-navigation.hbs' },
    details: { template: 'systems/aov/templates/item/species.detail.hbs' },
    skills: { template: 'systems/aov/templates/item/species.skills.hbs' },    
    description: { template: 'systems/aov/templates/item/item.description.hbs' },
    effects: { template: 'systems/aov/templates/item/item.active-effect.hbs' },    
    gmTab: { template: 'systems/aov/templates/item/item.gmTab.hbs' }
  }

  /**
   *
   * @param options
   */
  async _prepareContext (options) {
    let context = await super._prepareContext(options)
    
    // Prepare tabs
    if (!this.tabGroups.primary) this.tabGroups.primary = "details";
    let parts = ["details", "skills","effects", "description"];
    if (game.user.isGM) parts.push("gmTab");
    context.tabs = this._initTabs("primary", parts);

    //Prepare Active Effects
    context.effects = AOVActiveEffectSheet.getItemEffectsFromSheet(this.document)
    const changesActiveEffects = AOVActiveEffectSheet.getEffectChangesFromSheet(this.document)
    context.effectChanges = changesActiveEffects.effectChanges


    const hitLocs = []
    for (let hitLoc of context.system.hitlocs) {
      let tempLoc = (await game.aov.cid.fromCIDBest({ cid: hitLoc.cid }))[0]
      if (tempLoc) {
        hitLocs.push({ uuid: hitLoc.uuid, cid: hitLoc.cid, name: tempLoc.name, rank: hitLoc.rank })
      } else {
        hitLocs.push({ uuid: hitLoc.uuid, cid: hitLoc.cid, name: game.i18n.localize('AOV.invalid'), rank: hitLoc.rank })
      }
    }

    hitLocs.sort(function (a, b) {
      let x = a.rank
      let y = b.rank
      if (x < y) { return 1 };
      if (x > y) { return -1 };
      return 0
    })

    const baseSkills=[]
    for (let baseSkill of context.system.baseSkills) {
      let tempLoc = (await game.aov.cid.fromCIDBest({ cid: baseSkill.cid }))[0]
      if (tempLoc) {
        baseSkills.push({ uuid: baseSkill.uuid, cid: baseSkill.cid, name: tempLoc.name, modifier: baseSkill.modifier })
      } else {
        baseSkills.push({ uuid: baseSkill.uuid, cid: baseSkill.cid, name: game.i18n.localize('AOV.invalid'), modifier: baseSkill.modifier })
      }
    }

    const powers=[]
    for (let thisPower of context.system.powers) {
      let tempLoc = (await game.aov.cid.fromCIDBest({ cid: thisPower.cid }))[0]
      if (tempLoc) {
        powers.push({ uuid: thisPower.uuid, cid: thisPower.cid, name: tempLoc.name, modifier: thisPower.modifier })
      } else {
        powers.push({ uuid: thisPower.uuid, cid: thisPower.cid, name: game.i18n.localize('AOV.invalid'), modifier: thisPower.modifier })
      }
    }

    context.hitLocs = hitLocs
    context.baseSkills = baseSkills.sort((a, b) => a.name.localeCompare(b.name));
    context.powers = powers.sort((a, b) => a.name.localeCompare(b.name));    
    return context
  }

  /** @override */
  async _preparePartContext (partId, context) {
    switch (partId) {
      case 'details':
      case 'skills':  
      case 'effects':
        context.tab = context.tabs[partId]
        break
      case 'description':
        context.tab = context.tabs[partId]
        context.enrichedDescription = await foundry.applications.ux.TextEditor.implementation.enrichHTML(
          this.item.system.description,
          {
            secrets: this.document.isOwner,
            rollData: this.document.getRollData(),
            relativeTo: this.document
          }
        )
        break
      case 'gmTab':
        context.tab = context.tabs[partId]
        context.enrichedGMNotes = await foundry.applications.ux.TextEditor.implementation.enrichHTML(
          this.item.system.gmNotes,
          {
            secrets: this.document.isOwner,
            rollData: this.document.getRollData(),
            relativeTo: this.document
          }
        )
        break
    }
    return context
  }

  //Activate event listeners using the prepared sheet HTML
  /**
   *
   * @param context
   * @param options
   */
  _onRender (context, options) {
    super._onRender (context, options)
    AOVActiveEffectSheet.activateListeners(this)
  }
}
