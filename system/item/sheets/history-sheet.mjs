import { AoVItemSheet } from './base-item-sheet.mjs'
import { AOVUtilities } from '../../apps/utilities.mjs'
import { AOVCharCreate } from '../../actor/charCreate.mjs'

export class AoVHistorySheet extends AoVItemSheet {

  static DEFAULT_OPTIONS = {
    classes: ['history'],
    position: {
      height: 635
    }
  }

  static PARTS = {
    header: {
      template: 'systems/aov/templates/item/item.header.hbs'
    },
    tabs: { template: 'systems/aov/templates/generic/tab-navigation.hbs' },
    details: {
      template: 'systems/aov/templates/item/history.detail.hbs',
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
    const skills = []
    for (let skill of context.system.skills) {
      let tempLoc = (await game.aov.cid.fromCIDBest({ cid: skill.cid }))[0]
      if (tempLoc) {
        skills.push({ uuid: skill.uuid, cid: skill.cid, name: tempLoc.name, bonus: skill.bonus })
      } else {
        skills.push({ uuid: skill.uuid, cid: skill.cid, name: game.i18n.localize('AOV.invalid'), bonus: skill.bonus })
      }
    }

    const passions = []
    for (let passion of context.system.passions) {
      if (passion.bonus === '') {
        passion.passionLabel = '60/+10%'
      } else {
        passion.passionLabel = passion.bonus + '%'
        if (Number(passion.bonus) >= 0) {
          passion.passionLabel = '+' + passion.passionLabel
        }
      }
      let tempLoc = (await game.aov.cid.fromCIDBest({ cid: passion.cid }))[0]
      if (tempLoc) {
        passions.push({ uuid: passion.uuid, cid: passion.cid, name: tempLoc.name, bonus: passion.passionLabel })
      } else {
        passions.push({ uuid: passion.uuid, cid: passion.cid, name: game.i18n.localize('AOV.invalid'), bonus: passion.passionLabel })
      }
    }

    const equipment = []
    for (let equip of context.system.equipment) {
      let tempLoc = (await game.aov.cid.fromCIDBest({ cid: equip.cid }))[0]
      if (tempLoc) {
        equipment.push({ uuid: equip.uuid, cid: equip.cid, name: tempLoc.name })
      } else {
        equipment.push({ uuid: equip.uuid, cid: equip.cid, name: game.i18n.localize('AOV.invalid') })
      }
    }

    let hasHistory = false
    const historyTables = []
    for (let histTable of context.system.historyToday) {
      hasHistory = true
      let tempLoc = (await game.aov.cid.fromCIDBest({ cid: histTable.cid }))[0]
      if (tempLoc) {
        historyTables.push({ uuid: histTable.uuid, cid: histTable.cid, name: tempLoc.name, label: game.i18n.localize('AOV.' + histTable.historyType) })
      } else {
        historyTables.push({ uuid: histTable.uuid, cid: histTable.cid, name: game.i18n.localize('AOV.invalid'), label: game.i18n.localize('AOV.' + histTable.historyType) })
      }
    }

    context.skills = skills.sort(function (a, b) { return a.name.localeCompare(b.name) })
    context.passions = passions.sort(function (a, b) { return a.name.localeCompare(b.name) })
    context.equipment = equipment.sort(function (a, b) { return a.name.localeCompare(b.name) })
    context.historyTables = historyTables.sort(function (a, b) { return a.name.localeCompare(b.name) })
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
   * @param _options
   */
  _onRender (context, options) {
    super._onRender(context, options)
  }

  //-----------------------ACTIONS-----------------------------------
 
}
