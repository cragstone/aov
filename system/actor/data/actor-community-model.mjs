import AOVActorBaseModel from './base-actor-model.mjs'
import { AOVSelectLists } from '../../apps/select-lists.mjs'
import { WeaponSelectDialog } from '../weapon-selector.mjs'


export default class AOVCommunityModel extends AOVActorBaseModel {
  /**
   * @returns {object}
   */
  static get communityPassionTargetTypes () {
    return {
      NAME: 'NAME',
      MEMBER: 'MEMBER',
      UUID: 'UUID'
    }
  }

  /**
   *
   */
  static defineSchema () {
    const fields = foundry.data.fields
    const schema = {
      reRollAge: new fields.BooleanField({ initial: true }),
      tableGender: new fields.DocumentUUIDField({
        blank: true,
        type: 'RollTable',
        initial: 'Compendium.cha-aov-fvtt-en-companion.companion-rolltables.RollTable.Ki7f2iU0ed5hCw2R'
      }),
      tablesName: new fields.TypedObjectField(
        new fields.DocumentUUIDField({
          blank: true,
          type: 'RollTable'
        }),
        {
          initial: {
            '1-1': 'Compendium.cha-aov-fvtt-en-companion.companion-rolltables.RollTable.dxf3jchLHUGraKPJ',
            '2-2': 'Compendium.cha-aov-fvtt-en-companion.companion-rolltables.RollTable.05gRN74IqFnmtsia',
          },
          validateKey: (value) => value.match(/^\d+\-\d+$/)
        }
      ),
      tableStatus: new fields.DocumentUUIDField({
        blank: true,
        type: 'RollTable',
        initial: 'Compendium.cha-aov-fvtt-en-companion.companion-rolltables.RollTable.oh3pXGdaPajg9zmh'
      }),
      tableNickname: new fields.DocumentUUIDField({
        blank: true,
        type: 'RollTable',
        initial: 'Compendium.cha-aov-fvtt-en-companion.companion-rolltables.RollTable.GFy8boOXXzS9ZDjZ'
      }),
      tableDistinguishingFeature: new fields.DocumentUUIDField({
        blank: true,
        type: 'RollTable',
        initial: 'Compendium.cha-aov-fvtt-en-companion.companion-rolltables.RollTable.uv69M9O2WpLepRfP'
      }),
      tablePersonality: new fields.DocumentUUIDField({
        blank: true,
        type: 'RollTable',
        initial: 'Compendium.cha-aov-fvtt-en-companion.companion-rolltables.RollTable.Udje86x1PgCLINAX'
      }),
      tablePassion: new fields.DocumentUUIDField({
        blank: true,
        type: 'RollTable',
        initial: 'Compendium.cha-aov-fvtt-en-companion.companion-rolltables.RollTable.SzWTCf2KJxFs074J'
      }),
      tablePassionSpecial: new fields.DocumentUUIDField({
        blank: true,
        type: 'RollTable',
        initial: 'Compendium.cha-aov-fvtt-en-companion.companion-rolltables.RollTable.CEAMyOy5H5LvHFy6'
      }),
      tableMotivation: new fields.DocumentUUIDField({
        blank: true,
        type: 'RollTable',
        initial: 'Compendium.cha-aov-fvtt-en-companion.companion-rolltables.RollTable.b1Q6vplUg6lr6GVJ'
      }),
      members: new fields.ArrayField(
        new fields.SchemaField({
          gender: new fields.StringField({ initial: '' }),
          age: new fields.NumberField({ nullable: true }),
          status: new fields.StringField({ initial: '' }),
          name: new fields.StringField({ initial: '' }),
          nickname: new fields.StringField({ initial: '' }),
          distinguishingFeature: new fields.StringField({ initial: '' }),
          personality: new fields.StringField({ initial: '' }),
          bestSkill: new fields.SchemaField({
            itemId: new fields.StringField({
              validate: value => {
                if (!foundry.data.validators.isValidId(value)) {
                  throw new Error('must be a valid 16-character alphanumeric ID')
                }
              }
            }),
            value: new fields.NumberField({ nullable: false, initial: 80 })
          }),
          otherSkill: new fields.SchemaField({
            itemId: new fields.StringField({
              validate: value => {
                if (!foundry.data.validators.isValidId(value)) {
                  throw new Error('must be a valid 16-character alphanumeric ID')
                }
              }
            }),
            value: new fields.NumberField({ nullable: false, initial: 60 })
          }),
          communityPassion: new fields.ArrayField(
            new fields.SchemaField({
              itemId: new fields.StringField({
                validate: value => {
                  if (!foundry.data.validators.isValidId(value)) {
                    throw new Error('must be a valid 16-character alphanumeric ID')
                  }
                }
              }),
              value: new fields.NumberField({ nullable: false, initial: 80 }),
              targetType: new fields.StringField({
                choices: AOVCommunityModel.communityPassionTargetTypes,
                initial: AOVCommunityModel.communityPassionTargetTypes.NAME
              }),
              targetName: new fields.StringField({ }),
              targetMember: new fields.NumberField({ nullable: false, initial: 0 }),
              targetUuid: new fields.DocumentUUIDField({
                blank: true,
                type: 'Actor'
              })
            }),
            {
              initial: [{
                itemId: '',
                value: 80,
                targetType: AOVCommunityModel.communityPassionTargetTypes.NAME,
                targetName: '',
                targetMember: 0,
                targetUuid: ''
              },{
                itemId: '',
                value: 60,
                targetType: AOVCommunityModel.communityPassionTargetTypes.NAME,
                targetName: '',
                targetMember: 0,
                targetUuid: ''
              },{
                itemId: '',
                value: 80,
                targetType: AOVCommunityModel.communityPassionTargetTypes.NAME,
                targetName: '',
                targetMember: 0,
                targetUuid: ''
              }]
            }
          ),
          motivationPassion: new fields.SchemaField({
            itemId: new fields.StringField({
              validate: value => {
                if (!foundry.data.validators.isValidId(value)) {
                  throw new Error('must be a valid 16-character alphanumeric ID')
                }
              }
            }),
            value: new fields.NumberField({ nullable: false, initial: 90 })
          })
        })
      )
    }
    return schema
  }

  /**
   * Create all members
   * @param {object} options
   * @param {boolean} fresh
   */
  async createEmptyMembers ({ fresh = false } = {}) {
    if (fresh) {
      await this.parent.deleteEmbeddedDocuments('Item', this.parent.items.map(doc => doc.id), { renderSheet: false })
    }
    const members = []
    for (let i = 0; i < 9; i++) {
      const fields = this.schema.getField('members').element.fields
      const row = {}
      for (const field in fields) {
        row[field] = fields[field].initial
      }
      members.push(row)
    }
    await this.parent.update({'system.members': members })
  }

  /**
   * Create all members from rolls
   * @param {object} options
   * @param {boolean} fresh
   */
  async createRandomMembers ({ fresh = false } = {}) {
    if (fresh || this.members.length === 0) {
      const genderRollTable = await fromUuid(this.tableGender)
      const nameRollTables = {}
      for (const result of genderRollTable.results) {
        const key = result.range.join('-')
        if (typeof this.tablesName[key] !== 'undefined') {
          nameRollTables[key] = await fromUuid(this.tablesName[key])
        } else {
          nameRollTables[key] = false
        }
      }
      const nameRollTableKeys = Object.keys(nameRollTables)
      const statusRollTable = await fromUuid(this.tableStatus)
      const nicknameRollTable = await fromUuid(this.tableNickname)
      const distinguishingFeatureRollTable = await fromUuid(this.tableDistinguishingFeature)
      const personalityRollTable = await fromUuid(this.tablePersonality)
      const passionRollTable = await fromUuid(this.tablePassion)
      const passionSpecialRollTable = await fromUuid(this.tablePassionSpecial)
      const motivationRollTable = await fromUuid(this.tableMotivation)
      if (genderRollTable && statusRollTable && nicknameRollTable && distinguishingFeatureRollTable && personalityRollTable && passionRollTable && passionSpecialRollTable && motivationRollTable && Object.values(nameRollTables).every(v => typeof v === 'object')) {
        if (fresh) {
          await this.parent.deleteEmbeddedDocuments('Item', this.parent.items.map(doc => doc.id))
        }
        const characterUuids = game.actors.filter(doc => doc.type === 'character').map(doc => doc.uuid)
        const skills = (await game.aov.categories).filter(doc => doc.type === 'skill').reduce((c, doc) => {
          if ((doc.flags?.aov?.cidFlag?.id ?? '').length > 0) {
            c[doc.flags.aov.cidFlag.id] = doc
          }
          return c
        }, {})
        const members = []
        const existingIds = new Set(this.parent.items.map(doc => doc.id))
        const items = []
        for (let memberNumber = 1; memberNumber <= 9; memberNumber++) {
          const genderResult = await genderRollTable.roll()
          const genderKey = genderResult.results[0].range.join('-')
          const nameTableResult = await nameRollTables[genderKey].roll()
          const ageRoll = await new Roll('1D6rr1+1D10').roll()
          const statusResult = await statusRollTable.roll()
          const nicknameResult = await nicknameRollTable.roll()
          const distinguishingFeatureResult = await distinguishingFeatureRollTable.roll()
          const personalityRollTableResults = [
            {
              key: 'bestSkill',
              name: false,
              documentUuid: '',
              itemId: '',
              initial: this.schema.getField('members').element.getField('bestSkill').getField('value').initial
            },
            {
              key: 'otherSkill',
              name: false,
              documentUuid: '',
              itemId: '',
              initial: this.schema.getField('members').element.getField('otherSkill').getField('value').initial
            }
          ]
          {
            const tableRoll = await personalityRollTable.roll()
            personalityRollTableResults[0].name = tableRoll.results.find(row => row.type === CONST.TABLE_RESULT_TYPES.TEXT)?.name ?? false
            personalityRollTableResults[0].documentUuid = tableRoll.results.find(row => row.type === CONST.TABLE_RESULT_TYPES.DOCUMENT)?.documentUuid ?? ''
          }
          let tries = (personalityRollTableResults[0].name === false ? 1 : 10)
          do {
            tries--
            const tableRoll = await personalityRollTable.roll()
            personalityRollTableResults[1].name = tableRoll.results.find(row => row.type === CONST.TABLE_RESULT_TYPES.TEXT)?.name ?? false
            personalityRollTableResults[1].documentUuid = tableRoll.results.find(row => row.type === CONST.TABLE_RESULT_TYPES.DOCUMENT)?.documentUuid ?? ''
            if (personalityRollTableResults[0].documentUuid === personalityRollTableResults[1].documentUuid && personalityRollTableResults[0].documentUuid !== '') {
              personalityRollTableResults[1].name = false
              personalityRollTableResults[1].documentUuid = ''
            }
          } while (tries > 0 && personalityRollTableResults[1].results === false)
          for (const index in personalityRollTableResults) {
            const skillKey = await this.getSkillKey(personalityRollTableResults[index].documentUuid)
            if (skillKey === false || typeof skills[skillKey] === 'undefined') {
              ui.notifications.warn('AOV.ErrorMsg.missingRollItem', { format: { type: skillKey } });
            } else {
              const newSkill = foundry.utils.duplicate(skills[skillKey])
              foundry.utils.setProperty(newSkill, 'system.base', personalityRollTableResults[index].initial)
              let newId
              let tries = 10
              do {
                newId = foundry.utils.randomID()
                tries--
                if (existingIds.has(newId)) {
                  newId = ''
                }
              } while (tries > 0 && newId === '')
              if (newId !== '') {
                personalityRollTableResults[index].itemId = newId
                foundry.utils.setProperty(newSkill, '_id', newId)
                existingIds.add(newId)
                items.push(newSkill)
              } else {
                ui.notifications.warn('AOV.ErrorMsg.missingRollItem', { format: { type: newSkill.name } });
              }
            }
          }
          let hasSpecial = false
          const communityPassion = []
          for (const index in this.schema.getField('members').element.getField('communityPassion').initial) {
            const passion = this.schema.getField('members').element.getField('communityPassion').initial[index]
            const passionRollTableResult = await passionRollTable.roll()
            let newId
            let tries = 10
            do {
              newId = foundry.utils.randomID()
              tries--
              if (existingIds.has(newId)) {
                newId = ''
              }
            } while (tries > 0 && newId === '')
            if (newId !== '') {
              items.push({
                _id: newId,
                type: 'passion',
                name: passionRollTableResult.results.map(r => r.name).join(' - '),
                system: {
                  base: passion.value,
                  common: false
                }
              })
              existingIds.add(newId)
              const row = {
                itemId: newId,
                value: passion.value,
                targetType: AOVCommunityModel.communityPassionTargetTypes.NAME,
                targetName: '',
                targetMember: 0,
                targetUuid: ''
              }
              if (index.toString() === '2' && characterUuids.length > 0) {
                row.targetType = AOVCommunityModel.communityPassionTargetTypes.UUID
                row.targetUuid = characterUuids[(await new Roll('1D' + characterUuids.length).roll()).total - 1]
              } else {
                const roll = await new Roll('1D10' + (hasSpecial ? 'rr' + memberNumber + 'rr10' : '')).roll()
                if ([memberNumber, 10].includes(roll.total)) {
                  hasSpecial = true
                  const passionSpecialResult = await passionSpecialRollTable.roll()
                  const nameTableResult = await nameRollTables[nameRollTableKeys[(await new Roll('1D' + nameRollTableKeys.length).roll()).total - 1]].roll()
                  row.targetType = AOVCommunityModel.communityPassionTargetTypes.NAME
                  row.targetName = (nameTableResult.results[0]?.name ?? '') + ' ' + (passionSpecialResult.results[0]?.name ?? '')
                } else {
                  row.targetType = AOVCommunityModel.communityPassionTargetTypes.MEMBER
                  row.targetMember = roll.total - 1
                }
              }
              communityPassion.push(row)
            }
          }
          const motivationPassionSkillInitial = this.schema.getField('members').element.getField('motivationPassion').getField('value').initial
          const motivationRollTableResult = await motivationRollTable.roll()
          let motivationPassionSkillId
          tries = 10
          do {
            motivationPassionSkillId = foundry.utils.randomID()
            tries--
            if (existingIds.has(motivationPassionSkillId)) {
              motivationPassionSkillId = ''
            }
          } while (tries > 0 && motivationPassionSkillId === '')
          if (motivationPassionSkillId !== '') {
            items.push({
              _id: motivationPassionSkillId,
              type: 'passion',
              name: motivationRollTableResult.results.map(r => r.name).join(' - '),
              system: {
                base: motivationPassionSkillInitial,
                common: false
              }
            })
            existingIds.add(motivationPassionSkillId)
          }
          const member = {
            gender: genderResult.results[0]?.name ?? '',
            age: ageRoll.dice.reduce((c, d) => {
              const result = d.results.find(r => r.active)
              if (result) {
                if (d.faces === 6) {
                  c += result.result * 10
                } else if (d.faces === 10) {
                  c += result.result
                }
              }
              return c
            }, 0),
            status: statusResult.results[0]?.name ?? '',
            name: nameTableResult.results[0]?.name ?? '',
            nickname: nicknameResult.results[0]?.name ?? '',
            distinguishingFeature: distinguishingFeatureResult.results[0]?.name ?? '',
            personality: personalityRollTableResults[0].name ?? '',
            bestSkill: {
              itemId: personalityRollTableResults[0].itemId ?? '',
              value: personalityRollTableResults[0].initial
            },
            otherSkill: {
              itemId: personalityRollTableResults[1].itemId ?? '',
              value: personalityRollTableResults[1].initial
            },
            communityPassion,
            motivationPassion: {
              itemId: motivationPassionSkillId,
              value: motivationPassionSkillInitial
            }
          }
          members.push(member)
        }
        await this.parent.createEmbeddedDocuments('Item', items, { keepId: true, renderSheet: false })
        await this.parent.update({'system.members': members })
      } else {
        ui.notifications.warn('AOV.ErrorMsg.rollTablesNotFound');
      }
    } else {
      ui.notifications.warn('AOV.ErrorMsg.membersAlreadyExist');
    }
  }

  async getSkillKey(documentUuid) {
    const rolledSkill = await fromUuid(documentUuid)
    if (!rolledSkill) return false
    let rolledSkillCID = rolledSkill.flags?.aov?.cidFlag?.id ?? false
    if (['i.skill.any-melee-weapon','i.skill/any-missile-weapon'].includes(rolledSkillCID)) {
      let thisWeaponType = (rolledSkillCID === 'i.skill.any-melee-weapon' ? 'melee' : 'missile')
      let weaponList = await AOVSelectLists.preLoadCategoriesCategories()
      weaponList = weaponList.filter(itm => itm.type === 'weapon')
        .filter((itm)=>itm.system.weaponType === thisWeaponType)
        .filter((itm)=>!itm.system.restricted)
        .map(itm => { return {
          id: itm._id,
          name: itm.name,
          cid: itm.flags.aov?.cidFlag?.id,
          skillCid: itm.system.skillCID,
          score: 0
        }
      })
      const listLength = weaponList.length
      if (listLength === 0) {
        ui.notifications.warn(game.i18n.localize('AOV.ErrorMsg.noWeapons'))
        return false
      }
      weaponList = weaponList.sort(function (a, b) {return a.name.localeCompare(b.name)})
      weaponList.unshift({ id: 'xxx', name: game.i18n.format('AOV.selectItem', { type: game.i18n.localize('TYPES.Item.weapon') }), score: 0 })
      let weaponsChosen = await WeaponSelectDialog.create(weaponList, 1)
      const weapon = await weaponList.find(itm => itm.id === weaponsChosen.option1.value)
      if (!weapon) return false
      return weapon.skillCid
    }
    return rolledSkillCID
  }
}