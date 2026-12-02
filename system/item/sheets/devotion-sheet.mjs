import { AoVItemSheet } from './base-item-sheet.mjs'
import { AOVSelectLists } from '../../apps/select-lists.mjs'
import { AOVUtilities } from '../../apps/utilities.mjs'

export class AoVDevotionSheet extends AoVItemSheet {

  static DEFAULT_OPTIONS = {
    classes: ['devotion'],
  }

  static PARTS = {
    header: { template: 'systems/aov/templates/item/item.header.hbs' },
    tabs: { template: 'systems/aov/templates/generic/tab-navigation.hbs' },
    details: {
      template: 'systems/aov/templates/item/devotion.detail.hbs',
      scrollable: ['']
    },
    description: { template: 'systems/aov/templates/item/item.description.hbs' },
    gmTab: { template: 'systems/aov/templates/item/item.gmTab.hbs' }
  }

  /**
   *
   * @param options
   */
  async _prepareContext (options) {
    let context = await super._prepareContext(options)
    if (!this.tabGroups.primary) this.tabGroups.primary = "details";
    let parts = ['details', 'description'];
    if (game.user.isGM) parts.push("gmTab");    
    context.tabs = this._initTabs("primary", parts);
    context.dpOptions = await AOVSelectLists.dpOptions()
    context.favouredOptions = await AOVSelectLists.favouredGroups()    
    const skills = []
    for (let skill of this.item.system.skills) {
      let tempLoc = (await game.aov.cid.fromCIDBest({ cid: skill.cid }))[0]
      if (tempLoc) {
        skills.push({ uuid: skill.uuid, cid: skill.cid, name: tempLoc.name })
      } else {
        skills.push({ uuid: skill.uuid, cid: skill.cid, name: game.i18n.localize('AOV.invalid') })
      }
    }
    const favouredSkills = []
    for (let skill of this.item.system.favoured) {
      let tempLoc = (await game.aov.cid.fromCIDBest({ cid: skill.cid }))[0]
      if (tempLoc) {
        favouredSkills.push({ uuid: skill.uuid, cid: skill.cid, name: tempLoc.name })
      } else {
        favouredSkills.push({ uuid: skill.uuid, cid: skill.cid, name: game.i18n.localize('AOV.invalid') })
      }
    }

    context.skills = skills.sort(function (a, b) {return a.name.localeCompare(b.name)})
    context.favouredSkills = favouredSkills.sort(function (a, b) {return a.name.localeCompare(b.name)})    
    return context
  }

  /** @override */
  async _preparePartContext (partId, context) {
    switch (partId) {
      case 'details':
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
  }

}
