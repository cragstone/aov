import { AoVItemSheet } from './base-item-sheet.mjs'
import { AOVSelectLists } from '../../apps/select-lists.mjs'
import { AOVUtilities } from '../../apps/utilities.mjs'

export class AoVSkillSheet extends AoVItemSheet {

  static DEFAULT_OPTIONS = {
    classes: ['skill'],
  }

  static PARTS = {
    header: { template: 'systems/aov/templates/item/skill.header.hbs' },
    tabs: { template: 'systems/aov/templates/generic/tab-navigation.hbs' },
    details: {
      template: 'systems/aov/templates/item/skill.detail.hbs',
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
    context.hasSkills = false
    for (let skill of context.system.skills) {
      context.hasSkills = true
      let tempLoc = (await game.aov.cid.fromCIDBest({ cid: skill.cid }))[0]
      if (tempLoc) {
        skills.push({ uuid: skill.uuid, cid: skill.cid, name: tempLoc.name })
      } else {
        skills.push({ uuid: skill.uuid, cid: skill.cid, name: game.i18n.localize('AOV.invalid') })
      }
    }
    context.skillCatOptions = await AOVSelectLists.skillCat()
    context.skillCatName = game.i18n.localize('AOV.skillCat.' + context.system.category)
    context.baseSkillOptions = await AOVSelectLists.baseSkill()
    context.baseSkillName = game.i18n.localize('AOV.' + context.system.baseVal)
    context.realmList = await AOVSelectLists.realmList()
    context.realmName = game.i18n.localize('AOV.realm' + context.system.realm)
    context.isSeidur = false
    if (context.flags.aov?.cidFlag?.id === 'i.skill.seiour-magic') {
      context.isSeidur = true
    }
    context.weaponTypeOptions = await AOVSelectLists.weaponType()
    context.weaponTypeName = game.i18n.localize('AOV.' + context.system.weaponType)
    context.weaponCatName = ''
    if (context.system.category === 'cbt') {
      context.weaponCatOptions = await AOVSelectLists.getWeaponCategories()
      let weaponCat = await game.aov.cid.fromCID(context.system.weaponCat)
      if (weaponCat.length>0) {
        context.weaponCatName = weaponCat[0].name ?? ''
      }
    }
    context.system.total = (context.system.base ?? 0) +  (context.system.species ?? 0) + (context.system.xp ?? 0) + (context.system.home ?? 0) + Number(context.system.history ?? 0) + (context.system.dev ?? 0) + (context.system.pers ?? 0) + (context.system.effects ?? 0)
    context.system.catBonus = 0
    if (context.hasOwner && context.system.total > 0) {
      context.system.catBonus = this.item.parent.system[this.item.system.category] ?? 0
    }
    context.system.total += context.system.catBonus
    context.skills = skills.sort(function (a, b) {return a.name.localeCompare(b.name)})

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
    super._onRender(context,options)
    this.element.querySelectorAll('.changeName').forEach(n => n.addEventListener('change', AoVItemSheet.skillChangeName(this.item)))
  }

  //-----------------------ACTIONS-----------------------------------

}
