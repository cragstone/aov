import { AoVActorSheet } from './base-actor-sheet.mjs'

export class AoVCommunitySheet extends AoVActorSheet {
  static DEFAULT_OPTIONS = {
    classes: ['community'],
    position: {
      width: 610,
      height: 600
    },
    actions: {
      randomStats: this.#randomStats,
      rollPrimarySkill: this.#rollPrimarySkill,
      rollSecondarySkill: this.#rollSecondarySkill,
      scrollMember: this.#scrollMember
    }
  }

  static PARTS = {
    header: { template: 'systems/aov/templates/actor/community.header.hbs' },
    tabs: { template: 'systems/aov/templates/generic/tab-navigation.hbs' },
    details: {
      template: 'systems/aov/templates/actor/community.details.hbs',
      scrollable: [
        '.member-names',
        '.member-list',
      ]
    },
    description: { template: 'systems/aov/templates/actor/community.description.hbs' },
    gmTab: { template: 'systems/aov/templates/actor/community.gmtab.hbs' }
  }

  _createDragDropHandlers () {
    return new foundry.applications.ux.DragDrop({})
  }

  /**
   *
   * @param options
   */
  async _prepareContext (options) {
    let context = await super._prepareContext(options)
    context.tabs = this._getTabs(options.parts)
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
          this.actor.system.description,
          {
            async: true,
            secrets: this.document.isOwner
          }
        )
        break
      case 'gmTab':
        context.tab = context.tabs[partId]
        context.enrichedGMNotes = await foundry.applications.ux.TextEditor.implementation.enrichHTML(
          this.actor.system.gmNotes,
          {
            async: true,
            secrets: this.document.isOwner
          }
        )
        break
    }
    return context
  }

  /**
   *
   * @param parts
   */
  _getTabs (parts) {
    const tabGroup = 'primary'
    //Default tab
    if (!this.tabGroups[tabGroup]) this.tabGroups[tabGroup] = 'details'
    return parts.reduce((tabs, partId) => {
      const tab = {
        cssClass: '',
        group: tabGroup,
        id: '',
        icon: '',
        label: 'AOV.'
      }
      switch (partId) {
        case 'header':
        case 'tabs':
          return tabs
        case 'details':
          tab.id = 'details'
          tab.label += 'details'
          break
        case 'description':
          tab.id = 'description'
          tab.label += 'description'
          break
        case 'gmTab':
          tab.id = 'gmTab'
          tab.label += 'gmTab'
          break
      }
      if (this.tabGroups[tabGroup] === tab.id) tab.cssClass = 'active'
      tabs[partId] = tab
      return tabs
    }, {})
  }

  /**
   *
   * @param options
   */
  _configureRenderOptions (options) {
    super._configureRenderOptions(options)
    //Only show GM tab if you are GM
    options.parts = ['header', 'tabs', 'details', 'description']
    if (game.user.isGM) {
      options.parts.push('gmTab')
    }
  }

  /**
   *
   * @param event
   * @param target
   */
  static async #randomStats (event, target) {
    this.actor.system.createRandomMembers()
  }

  /**
   *
   * @param event
   * @param target
   */
  static async #rollPrimarySkill (event, target) {
  }  

  /**
   *
   * @param event
   * @param target
   */
  static async #rollSecondarySkill (event, target) {
  }  

  /**
   *
   * @param event
   * @param target
   */
  static async #scrollMember (event, target) {
    const memberOffset = target.dataset.memberOffset
    if (typeof memberOffset !== 'undefined') {
      target.closest('.member-group').querySelector('div.single-member[data-member-offset="' + memberOffset + '"]')?.scrollIntoView({ inline: 'center' })
    }
  }  
}