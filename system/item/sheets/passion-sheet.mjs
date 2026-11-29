import { AoVItemSheet } from './base-item-sheet.mjs'

export class AoVPassionSheet extends AoVItemSheet {

  static DEFAULT_OPTIONS = {
    classes: ['passion']
  }

  static PARTS = {
    header: { template: 'systems/aov/templates/item/item.header.hbs' },
    tabs: { template: 'systems/aov/templates/generic/tab-navigation.hbs' },
    details: { template: 'systems/aov/templates/item/passion.detail.hbs' },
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
    context.system.total = Number(context.system.base ?? 0) + Number(context.system.home ?? 0) + Number(context.system.history ?? 0) + Number(context.system.family ?? 0) + Number(context.system.xp ?? 0) + Number(context.system.effects ?? 0)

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
  }


  //-----------------------ACTIONS-----------------------------------





}
