import { AoVActorSheet } from './base-actor-sheet.mjs'
import AOVCommunityModel from '../data/actor-community-model.mjs'
import { AOVRollType } from '../../apps/roll-types.mjs'

export class AoVCommunitySheet extends AoVActorSheet {
  static DEFAULT_OPTIONS = {
    classes: ['community'],
    position: {
      width: 610,
      height: 600
    },
    actions: {
      randomStats: this.#randomStats,
      rollSkill: this.#rollSkill,
      scrollMember: this.#scrollMember,
      viewDoc: this.#viewDoc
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
        context.members = []
        for (const member of context.actor.system.members) {
          const parsedMember = foundry.utils.duplicate(member)
          if (parsedMember.bestSkill.itemId.length > 0) {
            const item = context.actor.items.get(parsedMember.bestSkill.itemId)
            if (item) {
              parsedMember.bestSkill.name = item.name
              parsedMember.bestSkill.value = item.system.total
              parsedMember.bestSkill.modified = (item.system.effects !== 0)
              parsedMember.bestSkill.missing = false
            } else {
              parsedMember.bestSkill.modified = false
              parsedMember.bestSkill.missing = true
            }
          }
          if (parsedMember.otherSkill.itemId.length > 0) {
            const item = context.actor.items.get(parsedMember.otherSkill.itemId)
            if (item) {
              parsedMember.otherSkill.name = item.name
              parsedMember.otherSkill.value = item.system.total
              parsedMember.otherSkill.modified = (item.system.effects !== 0)
              parsedMember.otherSkill.missing = false
            } else {
              parsedMember.otherSkill.modified = false
              parsedMember.otherSkill.missing = true
            }
          }
          if (parsedMember.motivationPassion.itemId.length > 0) {
            const item = context.actor.items.get(parsedMember.motivationPassion.itemId)
            if (item) {
              parsedMember.motivationPassion.name = item.name
              parsedMember.motivationPassion.value = item.system.total
              parsedMember.motivationPassion.modified = (item.system.effects !== 0)
              parsedMember.motivationPassion.missing = false
            } else {
              parsedMember.motivationPassion.modified = false
              parsedMember.motivationPassion.missing = true
            }
          }
          for (const index in parsedMember.communityPassion) {
            const item = context.actor.items.get(parsedMember.communityPassion[index].itemId)
            if (item) {
              parsedMember.communityPassion[index].name = item.name
              parsedMember.communityPassion[index].value = item.system.total
              parsedMember.communityPassion[index].modified = (item.system.effects !== 0)
              parsedMember.communityPassion[index].missing = false
            } else {
              parsedMember.communityPassion[index].modified = false
              parsedMember.communityPassion[index].missing = true
            }
            switch (parsedMember.communityPassion[index].targetType) {
              case AOVCommunityModel.communityPassionTargetTypes.NAME:
                parsedMember.communityPassion[index].target = parsedMember.communityPassion[index].targetName
                parsedMember.communityPassion[index].icon = 'fa-regular fa-user'
                break
              case AOVCommunityModel.communityPassionTargetTypes.MEMBER:
                parsedMember.communityPassion[index].target = context.actor.system.members[parsedMember.communityPassion[index].targetMember]?.name ?? ''
                parsedMember.communityPassion[index].icon = 'fa-solid fa-users'
              break
              case AOVCommunityModel.communityPassionTargetTypes.UUID:
                {
                  const actor = await fromUuid(parsedMember.communityPassion[index].targetUuid)
                  parsedMember.communityPassion[index].target = actor?.name ?? ''
                  parsedMember.communityPassion[index].icon = 'fa-solid fa-user'
                }
                break
            }
          }
          context.members.push(parsedMember)
        }
        break
      case 'description':
        context.tab = context.tabs[partId]
        context.enrichedDescription = await foundry.applications.ux.TextEditor.implementation.enrichHTML(
          this.document.system.description,
          {
            async: true,
            secrets: this.document.isOwner
          }
        )
        break
      case 'gmTab':
        context.tab = context.tabs[partId]
        context.enrichedGMNotes = await foundry.applications.ux.TextEditor.implementation.enrichHTML(
          this.document.system.gmNotes,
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
   * @inheritdoc
   * @param {ApplicationRenderContext} context
   * @param {RenderOptions} options
   * @returns {Promise<void>}
   */
  async _onRender (context, options) {
    await super._onRender(context, options)

    this.element.querySelectorAll('.member-list .single-member input.percent-number').forEach((element) => element.addEventListener('change', async (event) => {
      const member = event.target.closest('div[data-member-offset]').dataset.memberOffset
      const key = event.target.closest('div[data-item-id]').dataset.key
      const value = Number(event.target.value)
      if (typeof member !== 'undefined' && typeof key !== 'undefined' && !isNaN(value)) {
        const members = foundry.utils.duplicate(this.document.system.members)
        if (typeof members[member][key] !== 'undefined') {
          members[member][key].value = value
          if ((members[member][key].itemId ?? '').length > 0) {
            const doc = this.document.items.get(members[member][key].itemId)
            if (doc) {
              await doc.update({ 'system.base': value })
            }
          }
          await this.document.update({ 'system.members': members })
        }
      }
    }))

    new foundry.applications.ux.DragDrop({
      dropSelector: '.community-skill-block',
      permissions: {
        drop: this.isEditable
      },
      callbacks: {
        drop: this.#onDrop.bind(this)
      }
    }).bind(this.element)
  }

  /**
   * @inheritdoc
   * @param {SubmitEvent|null} event
   * @param {HTMLFormElement} form
   * @param {FormDataExtended} formData
   * @returns {object}
   */
  _processFormData (event, form, formData) {
    const object = super._processFormData(event, form, formData)
    if (typeof object.system?.members !== 'undefined') {
      object.system.members = foundry.utils.mergeObject(foundry.utils.duplicate(this.document.system.members), object.system.members)
    }
    return object
  }

  /**
   * Handle Drop
   * @param {Event} event
   */
  async #onDrop (event) {
    const dataString = event.dataTransfer.getData('text/plain')
    const data = JSON.parse(dataString)
    const member = event.target.closest('div[data-member-offset]').dataset.memberOffset
    const key = event.target.closest('div[data-item-id]').dataset.key
    if (typeof member !== 'undefined' && typeof key !== 'undefined' && data?.type === 'Item' && typeof data?.uuid === 'string') {
      const item = await fromUuid(data.uuid)
      const members = foundry.utils.duplicate(this.document.system.members)
      if (item?.type === 'skill' && typeof members[member][key] !== 'undefined') {
        if (members[member][key].itemId !== '') {
          const doc = this.document.items.get(members[member][key].itemId)
          if (doc) {
            await this.document.deleteEmbeddedDocuments('Item', [members[member][key].itemId])
          }
        }
        const newSkill = foundry.utils.duplicate(item)
        foundry.utils.setProperty(newSkill, 'system.base', this.document.system.schema.getField('members').element.getField(key).getField('value').initial)
        const newItems = await this.document.createEmbeddedDocuments('Item', [newSkill])
        if (typeof newItems[0]?._id !== 'undefined') {
          members[member][key].itemId = newItems[0]?._id
        } else {
          members[member][key].itemId = ''
        }
        await this.document.update({ 'system.members': members })
      }
    }
  }

  /**
   *
   * @param event
   * @param target
   */
  static async #randomStats (event, target) {
    this.document.system.createRandomMembers()
  }

  /**
   *
   * @param event
   * @param target
   */
  static async #rollSkill (event, target) {
    const member = event.target.closest('div[data-member-offset]').dataset.memberOffset
    const skillId = target.closest('div[data-item-id]')?.dataset.itemId ?? ''
    if (typeof member !== 'undefined' && skillId.length > 0 && typeof this.document.system.members[member] !== 'undefined') {
      const detail = {
        property: 'skill',
        skillId,
        alias: this.document.system.members[member]?.name
      }
      await AOVRollType._onDetermineCheck(event, detail, this.document)
    }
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

  /**
   *
   * @param event
   * @param target
   */
  static async #viewDoc (event, target) {
    const element = target.closest('div[data-item-id]')
    if (element) {
      const doc = this.document.items.get(element.dataset.itemId)
      if (doc) {
        doc.sheet.render(true)
      }
    }
  }
}      
