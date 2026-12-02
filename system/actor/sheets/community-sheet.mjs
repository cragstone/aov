import { AoVActorSheet } from './base-actor-sheet.mjs'
import AOVCommunityModel from '../data/actor-community-model.mjs'
import { AOVRollType } from '../../apps/roll-types.mjs'

export class AoVCommunitySheet extends AoVActorSheet {
  static DEFAULT_OPTIONS = {
    classes: ['community'],
    position: {
      width: 610,
      height: 740
    },
    actions: {
      createEmpty: this.#createEmpty,
      createRolls: this.#createRolls,
      passionTarget: this.#passionTarget,
      propertyToggle: this.#propertyToggle,
      rollSkill: this.#rollSkill,
      viewDoc: this.#viewDoc
    }
  }

  static PARTS = {
    header: { template: 'systems/aov/templates/actor/community.header.hbs' },
    tabs: { template: 'systems/aov/templates/generic/tab-navigation.hbs' },
    detail0: {
      template: 'systems/aov/templates/actor/community.details.hbs',
      scrollable: ['']
    },
    detail1: {
      template: 'systems/aov/templates/actor/community.details.hbs',
      scrollable: ['']
    },
    detail2: {
      template: 'systems/aov/templates/actor/community.details.hbs',
      scrollable: ['']
    },
    detail3: {
      template: 'systems/aov/templates/actor/community.details.hbs',
      scrollable: ['']
    },
    detail4: {
      template: 'systems/aov/templates/actor/community.details.hbs',
      scrollable: ['']
    },
    detail5: {
      template: 'systems/aov/templates/actor/community.details.hbs',
      scrollable: ['']
    },
    detail6: {
      template: 'systems/aov/templates/actor/community.details.hbs',
      scrollable: ['']
    },
    detail7: {
      template: 'systems/aov/templates/actor/community.details.hbs',
      scrollable: ['']
    },
    detail8: {
      template: 'systems/aov/templates/actor/community.details.hbs',
      scrollable: ['']
    },
    setup: { template: 'systems/aov/templates/actor/community.setup.hbs' },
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
      case 'setup':
        context.tab = context.tabs[partId]
        context.tableGender = game.i18n.localize('AOV.community.DropTable')
        context.tableStatus = game.i18n.localize('AOV.community.DropTable')
        context.tablesNames = {}
        context.complete = true
        if (context.actor.system.tableGender === '') {
          context.complete = false
        } else {
          const table = await fromUuid(context.actor.system.tableGender)
          if (!table) {
            context.complete = false
          } else {
            context.tableGender = table.name
            for (const result of table.results) {
              const key = result.range.join('-')
              let name = game.i18n.localize('AOV.community.DropTable')
              if (typeof context.actor.system.tablesName[key] === 'undefined') {
                context.complete = false
              } else {
                const table = await fromUuid(context.actor.system.tablesName[key])
                if (!table) {
                  context.complete = false
                } else {
                  name = table.name
                }
              }
              context.tablesNames[key] = {
                name: result.name + ' (' + (result.range[0] === result.range[1] ? result.range[0] : result.range.join(' - ')) + ')',
                key,
                table: name,
              }
            }
          }
        }
        {
          const keys = ['tableStatus', 'tableNickname', 'tableDistinguishingFeature', 'tablePersonality', 'tablePassion', 'tablePassionSpecial', 'tableMotivation']
          for (const key of keys) {
            if (context.actor.system[key] === '') {
              context.complete = false
            } else {
              const table = await fromUuid(context.actor.system[key])
              if (!table) {
                context.complete = false
              } else {
                context[key] = table.name
              }
            }
          }
        }
        break
      default:
        if (partId.match(/^detail\d$/)) {
          context.index = Number(partId.slice(-1))
          if (typeof context.actor.system.members[context.index] !== 'undefined') {
            context.tab = context.tabs[partId]
            for (const key of ['name', 'gender', 'age', 'status', 'nickname', 'distinguishingFeature', 'personality']) {
              context[key] = context.actor.system.members[context.index][key]
            }
            for (const key of ['bestSkill', 'otherSkill', 'motivationPassion']) {
              context[key] = {
                missing: true,
                modified: false,
                name: game.i18n.localize(key === 'motivationPassion' ? 'AOV.community.DropPassion' : 'AOV.community.DropSkill'),
                value: context.actor.system.members[context.index][key].value,
                itemId: ''
              }
              if ((context.actor.system.members[context.index][key].itemId ?? '').length > 0) {
                const item = context.actor.items.get(context.actor.system.members[context.index][key].itemId)
                if (item) {
                  context[key].itemId = item.id
                  context[key].name = item.name
                  context[key].value = item.system.total
                  context[key].modified = (item.system.effects !== 0)
                  context[key].missing = false
                }
              }
            }
            context.communityPassion = {}
            for (const index in context.actor.system.members[context.index].communityPassion) {
              const item = context.actor.items.get(context.actor.system.members[context.index].communityPassion[index].itemId)
              context.communityPassion[index] = {
                missing: true,
                modified: false,
                name: game.i18n.localize('AOV.community.DropPassion'),
                value: context.actor.system.members[context.index].communityPassion[index].value,
                itemId: '',
                target: '',
                icon: '',
                targetClickable: false
              }
              if ((context.actor.system.members[context.index].communityPassion[index].itemId ?? '').length > 0) {
                const item = context.actor.items.get(context.actor.system.members[context.index].communityPassion[index].itemId)
                if (item) {
                  context.communityPassion[index].itemId = item.id
                  context.communityPassion[index].name = item.name
                  context.communityPassion[index].value = item.system.total
                  context.communityPassion[index].modified = (item.system.effects !== 0)
                  context.communityPassion[index].missing = false
                }
              }
              switch (context.actor.system.members[context.index].communityPassion[index].targetType) {
                case AOVCommunityModel.communityPassionTargetTypes.NAME:
                  context.communityPassion[index].target = context.actor.system.members[context.index].communityPassion[index].targetName
                  context.communityPassion[index].icon = 'fa-regular fa-user'
                  break
                case AOVCommunityModel.communityPassionTargetTypes.MEMBER:
                  context.communityPassion[index].target = context.actor.system.members[context.actor.system.members[context.index].communityPassion[index].targetMember]?.name ?? ''
                  context.communityPassion[index].icon = 'fa-solid fa-person-simple'
                  context.communityPassion[index].targetClickable = true
                  break
                case AOVCommunityModel.communityPassionTargetTypes.UUID:
                  {
                    const actor = await fromUuid(context.actor.system.members[context.index].communityPassion[index].targetUuid)
                    context.communityPassion[index].target = actor?.name ?? ''
                    context.communityPassion[index].icon = 'fa-solid fa-user'
                    context.communityPassion[index].targetClickable = !!actor
                  }
                  break
              }
            }
          }
          context.others = Object.keys(context.actor.system.members).reduce((c, index) => {
            const member = context.actor.system.members[index]
            const communityPassions = member.communityPassion.filter(row => row.targetType === AOVCommunityModel.communityPassionTargetTypes.MEMBER && row.targetMember.toString() === context.index.toString())
            for (const passion of communityPassions) {
              const item = context.actor.items.get(passion.itemId)
              if (item) {
                c.push({
                  name: item.name,
                  source: member.name,
                  tab: 'detail' + index.toString()
                })
              }
            }
            return c
          }, [])
        }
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
    if (!this.tabGroups[tabGroup]) this.tabGroups[tabGroup] = (parts.includes('setup') ? 'setup' : 'detail0')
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
        case 'setup':
          tab.id = 'setup'
          tab.label += 'setup'
          break
        case 'gmTab':
          tab.id = 'gmTab'
          tab.label += 'gmTab'
          break
        default:
          {
            const offset = Number(partId.slice(-1))
            tab.id = partId
            tab.label = ''
            tab.cssClass = 'draggable-member '
            tab.icon = 'fa-solid fa-person-simple'
            tab.tooltip = ('#' + (offset + 1) + ' ' + (this.document.system.members[offset]?.name ?? '')).trim()
          }
          break
      }
      if (this.tabGroups[tabGroup] === tab.id) tab.cssClass += 'active'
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
    if (this.document.system.members.length) {
      options.parts = ['header', 'tabs', 'detail0', 'detail1', 'detail2', 'detail3', 'detail4', 'detail5', 'detail6', 'detail7', 'detail8']
    } else {
      options.parts = ['header', 'tabs', 'setup']
    }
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

    // If tab no longer exists switch to first tab
    if (!options.parts.includes(this.tabGroups.primary)) {
      if (options.parts.includes('detail0')) {
        this.changeTab('detail0', 'primary')
      } else if (options.parts.includes('setup')) {
        this.changeTab('setup', 'primary')
      }
    }

    this.element.querySelectorAll('.community-row input.percent-number').forEach((element) => element.addEventListener('change', async (event) => {
      const member = (event.target.closest('section[data-tab]')?.dataset?.tab ?? '-').slice(-1)
      const key = event.target.closest('div[data-item-id]')?.dataset.key ?? ''
      const value = Number(event.target.value)
      if (typeof member !== 'undefined' && typeof key !== 'undefined' && !isNaN(value)) {
        const members = foundry.utils.duplicate(this.document.system.members)
        if (typeof members[member][key] !== 'undefined') {
          members[member][key].value = value
          if ((members[member][key].itemId ?? '').length > 0) {
            const doc = this.document.items.get(members[member][key].itemId)
            if (doc) {
              await doc.update({ 'system.base': value }, { renderSheet: false })
            }
          }
          await this.document.update({ 'system.members': members })
        }
      }
    }))

    new foundry.applications.ux.DragDrop({
      dragSelector: '.draggable-member',
      dropSelector: '.droppable-member',
      permissions: {
        dragstart: this.isEditable,
        drop: this.isEditable
      },
      callbacks: {
        dragstart: this.#onDragStart.bind(this),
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
   * Set drag data
   * @param {DragEvent} event
   */
  _onDragStart (event) {
    if (event.currentTarget.dataset.characteristicKey) {
      const dragData = { type: 'investigatorCharacteristic', key: event.currentTarget.dataset.characteristicKey, value: event.currentTarget.dataset.value }
      event.dataTransfer.setData('text/plain', JSON.stringify(dragData))
    } else if (event.currentTarget.dataset.offset) {
      const dragData = { type: 'investigatorValue', offset: event.currentTarget.dataset.offset }
      event.dataTransfer.setData('text/plain', JSON.stringify(dragData))
    }
  }
  /**
   * Set drag data
   * @param {DragEvent} event
   */
  #onDragStart (event) {
    const member = (event.currentTarget.dataset.tab ?? '-').slice(-1)
    if (typeof this.document.system.members[member] !== 'undefined') {
      const dragData = {
        type: 'memberTab',
        member
      }
      event.dataTransfer.setData('text/plain', JSON.stringify(dragData))
    }
  }

  /**
   * Handle Drop
   * @param {Event} event
   */
  async #onDrop (event) {
    if (event.isEditable) {
      return
    }
    const dataString = event.dataTransfer.getData('text/plain')
    const data = JSON.parse(dataString)
    const element = event.target
    if (data?.type === 'memberTab' && element.dataset.type === 'Actor' && element.dataset.itemType === 'character') {
      const passionOffset = element.dataset?.passionOffset
      const member = (element.closest('section[data-tab]')?.dataset?.tab ?? '-').slice(-1)
      const members = foundry.utils.duplicate(this.document.system.members)
      if (typeof member !== 'undefined' && typeof passionOffset !== 'undefined' && typeof members[member]?.communityPassion?.[passionOffset] !== 'undefined' && data.member.toString() !== member.toString()) {
        foundry.utils.setProperty(members, member + '.communityPassion.' + passionOffset + '.targetMember', data.member)
        foundry.utils.setProperty(members, member + '.communityPassion.' + passionOffset + '.targetType', AOVCommunityModel.communityPassionTargetTypes.MEMBER)
        await this.document.update({
          'system.members': members
        })
        return
      }
    } else if (data?.type === element?.dataset.type && typeof data?.uuid === 'string') {
      const doc = await fromUuid(data.uuid)
      switch (data.type) {
        case 'Actor':
          if (element.dataset.itemType === doc.type) {
            const member = (element.closest('section[data-tab]')?.dataset?.tab ?? '-').slice(-1)
            const passionOffset = element.dataset?.passionOffset
            const members = foundry.utils.duplicate(this.document.system.members)
            if (typeof member !== 'undefined' && typeof passionOffset !== 'undefined' && typeof members[member]?.communityPassion?.[passionOffset] !== 'undefined') {
              foundry.utils.setProperty(members, member + '.communityPassion.' + passionOffset + '.targetUuid', doc.uuid)
              foundry.utils.setProperty(members, member + '.communityPassion.' + passionOffset + '.targetType', AOVCommunityModel.communityPassionTargetTypes.UUID)
              await this.document.update({
                'system.members': members
              })
              return
            }
          }
          break
        case 'RollTable':
          if (typeof element.dataset.key !== 'undefined') {
            const row = {
              ['system.' + element.dataset.key]: doc.uuid
            }
            if (element.dataset.key === 'tableGender' && doc.uuid !== this.document.system[element.dataset.key]) {
              row['system.tablesName'] = {}
              for (const key in this.document.system.tablesName) {
                row['system.tablesName'][key] = new foundry.data.operators.ForcedDeletion()
              }
            }
            await this.document.update(row)
            return
          }
          break
        case 'Item':
          if (element.dataset.itemType === doc.type) {
            const member = (element.closest('section[data-tab]')?.dataset?.tab ?? '-').slice(-1)
            const key = element.closest('div.roller')?.dataset?.key
            const members = foundry.utils.duplicate(this.document.system.members)
            if (typeof member !== 'undefined' && typeof key !== 'undefined' && typeof members[member] !== 'undefined') {
              const itemId = foundry.utils.getProperty(members, member + '.' + key + '.itemId') ?? ''
              if (itemId !== '') {
                const doc = this.document.items.get(itemId)
                if (doc) {
                  await this.document.deleteEmbeddedDocuments('Item', [itemId])
                }
              }
              let newSkill
              if (doc.type === 'skill') {
                const skillKey = await this.document.system.getSkillKey(doc.uuid)
                if (skillKey !== false) {
                  const skill = (await game.aov.categories).find(doc => doc.flags?.aov?.cidFlag?.id === skillKey)
                  if (skill) {
                    newSkill = foundry.utils.duplicate(skill)
                  }
                }
              } else {
                newSkill = foundry.utils.duplicate(doc)
              }
              if (newSkill) {
                const match = key.match(/^([^.]+)\.([^.]+)$/)
                if (match) {
                  foundry.utils.setProperty(newSkill, 'system.base', this.document.system.schema.getField('members').element.getField(match[1]).initial[match[2]].value)
                } else {
                  foundry.utils.setProperty(newSkill, 'system.base', this.document.system.schema.getField('members').element.getField(key).getField('value').initial)
                }
                const newItems = await this.document.createEmbeddedDocuments('Item', [newSkill], { renderSheet: false })
                if (typeof newItems[0]?._id !== 'undefined') {
                  foundry.utils.setProperty(members, member + '.' + key + '.itemId', newItems[0]?._id)
                } else {
                  foundry.utils.setProperty(members, member + '.' + key + '.itemId', '')
                }
                await this.document.update({ 'system.members': members })
              }
            }
          }
          break
      }
    }
  }

  /**
   *
   * @param event
   * @param target
   */
  static async #createEmpty (event, target) {
    this.document.system.createEmptyMembers()
  }

  /**
   *
   * @param event
   * @param target
   */
  static async #createRolls (event, target) {
    this.document.system.createRandomMembers()
  }

  /**
   *
   * @param event
   * @param target
   */
  static async #passionTarget (event, target) {
    const member = (event.target.closest('section[data-tab]')?.dataset?.tab ?? '-').slice(-1)
    const passion = event.target.dataset.passionOffset
    if (event.shiftKey) {
      const members = foundry.utils.duplicate(this.document.system.members)
      if (typeof member !== 'undefined' && typeof passion !== 'undefined' && typeof members[member]?.communityPassion?.[passion] !== 'undefined') {
        foundry.utils.setProperty(members, member + '.communityPassion.' + passion + '.targetMember', '')
        foundry.utils.setProperty(members, member + '.communityPassion.' + passion + '.targetType', AOVCommunityModel.communityPassionTargetTypes.NAME)
        await this.document.update({
          'system.members': members
        })
        return
      }
    }
    if (typeof this.document.system.members[member]?.communityPassion[passion] !== 'undefined') {
      switch (this.document.system.members[member]?.communityPassion[passion].targetType) {
        case AOVCommunityModel.communityPassionTargetTypes.MEMBER:
          this.changeTab('detail' + this.document.system.members[member]?.communityPassion[passion].targetMember, 'primary')
          break
        case AOVCommunityModel.communityPassionTargetTypes.UUID:
          {
            const actor = await fromUuid(this.document.system.members[member]?.communityPassion[passion].targetUuid)
            if (actor) {
              actor.sheet.render({ force: true })
            }
          }
          break
      }
    }
  }

  /**
   *
   * @param event
   * @param target
   */
  static async #propertyToggle (event, target) {
    const key = target.dataset?.property
    if (typeof key !== 'undefined') {
      this.document.update({
        ['system.' + key]: !this.document.system[key]
      })
    }
  }

  /**
   *
   * @param event
   * @param target
   */
  static async #rollSkill (event, target) {
    const member = (event.target.closest('section[data-tab]')?.dataset?.tab ?? '-').slice(-1)
    const skillId = target.closest('div[data-item-id]')?.dataset.itemId ?? ''
    if (skillId.length > 0 && typeof this.document.system.members[member] !== 'undefined') {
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
