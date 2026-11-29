import { AoVItemSheet } from './base-item-sheet.mjs'
import { AOVSelectLists } from '../../apps/select-lists.mjs'

export class AoVFamilySheet extends AoVItemSheet {
  static DEFAULT_OPTIONS = {
    classes: ['family'],
    actions: {   
    },  
  }

  static PARTS = {
    header: { template: 'systems/aov/templates/item/item.header.hbs' },
    tabs: { template: 'systems/aov/templates/generic/tab-navigation.hbs' },
    details: { template: 'systems/aov/templates/item/family.detail.hbs' },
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
    context.genderOptions = await AOVSelectLists.genderOptions()
    context.relationOptions = await AOVSelectLists.relationOptions()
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
    this.element.querySelectorAll('.died-input').forEach(n => n.addEventListener('change', this.#checkDeath.bind(this)))
  }

  //-------------------------LISTENERS--------------------------------
  //Make sure Date of Death, if populated, is not earlier that date of birth
  /**
   *
   * @param event
   */
  async #checkDeath (event) {
    event.preventDefault()
    event.stopImmediatePropagation()
    let newVal = Number(event.target.value)

    if (!newVal || newVal === 0) {
      await this.item.update({ 'system.died': null })
      return
    } else if (newVal < this.item.system.born) {
      newVal = this.item.system.born
    }
    await this.item.update({ 'system.died': newVal })
  }

  //-----------------------ACTIONS-----------------------------------

}
