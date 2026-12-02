import { AoVItemSheet } from './base-item-sheet.mjs'
import { AOVSelectLists } from '../../apps/select-lists.mjs'
import { AOVActiveEffectSheet } from '../../sheets/aov-active-effect-sheet.mjs'

export class AoVWoundSheet extends AoVItemSheet {
  /**
   *
   * @param options
   */
  constructor (options = {}) {
    super(options)
  }

  static DEFAULT_OPTIONS = {
    classes: ['wound'],
    position: {
      width: 600,
      height: 350
    }
  }

  static PARTS = {
    header: { template: 'systems/aov/templates/item/item.header.hbs' },
    tabs: { template: 'systems/aov/templates/generic/tab-navigation.hbs' },
    details: { template: 'systems/aov/templates/item/wound.detail.hbs' }
  }

  /**
   *
   * @param options
   */
  async _prepareContext (options) {
    let context = await super._prepareContext(options)
    if (!this.tabGroups.primary) this.tabGroups.primary = "details";
    let parts = ['details'];
    context.tabs = this._initTabs("primary", parts);

    if (context.hasOwner) {
      let actorId = this.item.parent._id
      let actor = await game.actors.get(actorId)
      if (!actor) {
        actor = await fromUuid(this.item.parent.uuid)
      }
      context.hitLocs = await AOVSelectLists.getHitLocOptions(actor)
    }
    //context.effects = AOVActiveEffectSheet.getItemEffectsFromSheet(this.document)
    //const changesActiveEffects = AOVActiveEffectSheet.getEffectChangesFromSheet(this.document)
    //context.effectChanges = changesActiveEffects.effectChanges
    return context
  }

  /** @override */
  async _preparePartContext (partId, context) {
    switch (partId) {
      case 'details':
        context.tab = context.tabs[partId]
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
  }


  //-----------------------ACTIONS-----------------------------------





}
