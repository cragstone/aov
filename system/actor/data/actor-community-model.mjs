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
      ...super.defineSchema(),
      members: new fields.ArrayField(
        new fields.SchemaField({
          gender: new fields.StringField({ }),
          age: new fields.NumberField({ nullable: true }),
          status: new fields.StringField({ }),
          name: new fields.StringField({ }),
          nickname: new fields.StringField({ }),
          distinguishingFeature: new fields.StringField({ }),
          personality: new fields.StringField({ }),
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
                initial: 'name'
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
   * Create all members from rolls
   * @param {object} options
   * @param {boolean} fresh
   */
  async createRandomMembers ({ fresh = false } = {}) {
    // TODO make tables controllable
    // TODO option to re-roll age 1 or replace 1 with 1d2+1
    // TODO Do we need the rolls?
    const genderRollTableUuid = 'Compendium.cha-aov-fvtt-en-companion.companion-rolltables.RollTable.Ki7f2iU0ed5hCw2R'
    const statusRollTableUuid = 'Compendium.cha-aov-fvtt-en-companion.companion-rolltables.RollTable.oh3pXGdaPajg9zmh'
    const nameRollTableUuids = [
      'Compendium.cha-aov-fvtt-en-companion.companion-rolltables.RollTable.dxf3jchLHUGraKPJ',
      'Compendium.cha-aov-fvtt-en-companion.companion-rolltables.RollTable.05gRN74IqFnmtsia',
    ]
    const nicknameRollTableUuid = 'Compendium.cha-aov-fvtt-en-companion.companion-rolltables.RollTable.GFy8boOXXzS9ZDjZ'
    const distinguishingFeatureRollTableUuid = 'Compendium.cha-aov-fvtt-en-companion.companion-rolltables.RollTable.uv69M9O2WpLepRfP'
    const personalityRollTableUuid = 'Compendium.cha-aov-fvtt-en-companion.companion-rolltables.RollTable.Udje86x1PgCLINAX'
    const passionRollTableUuid = 'Compendium.cha-aov-fvtt-en-companion.companion-rolltables.RollTable.SzWTCf2KJxFs074J'
    const passionSpecialRollTableUuid = 'Compendium.cha-aov-fvtt-en-companion.companion-rolltables.RollTable.CEAMyOy5H5LvHFy6'
    const motivationRollTableUuid = 'Compendium.cha-aov-fvtt-en-companion.companion-rolltables.RollTable.b1Q6vplUg6lr6GVJ'
    if (fresh) {
      const items = []
      for (const member of this.members) {
        if (member.bestSkill.itemId !== '') {
          items.push(member.bestSkill.itemId)
        }
        if (member.otherSkill.itemId !== '') {
          items.push(member.otherSkill.itemId)
        }
      }
      if (items.length > 0) {
        await this.parent.deleteEmbeddedDocuments('Item', items)
      }
    }
    if (fresh || this.members.length === 0) {
      const characterUuids = game.actors.filter(doc => doc.type === 'character').map(doc => doc.uuid)
      const skills = (await game.aov.categories).filter(doc => doc.type === 'skill')
      const skillLookup = skills.reduce((c, doc) => {
        if ((doc.flags?.aov?.cidFlag?.id ?? '').length > 0) {
          c[doc.flags.aov.cidFlag.id] = doc._id
        }
        c[doc.name] = doc._id
        return c
      }, {})
      const rolls = []
      const members = []
      const genderRollTable = await fromUuid(genderRollTableUuid)
      const statusRollTable = await fromUuid(statusRollTableUuid)
      const nicknameRollTable = await fromUuid(nicknameRollTableUuid)
      const distinguishingFeatureRollTable = await fromUuid(distinguishingFeatureRollTableUuid)
      const personalityRollTable = await fromUuid(personalityRollTableUuid)
      const passionRollTable = await fromUuid(passionRollTableUuid)
      const passionSpecialRollTable = await fromUuid(passionSpecialRollTableUuid)
      const motivationRollTable = await fromUuid(motivationRollTableUuid)
      const existingIds = new Set(this.parent.items.map(doc => doc.id))
      const items = []
      const missingSkills = new Set()
      for (let memberNumber = 1; memberNumber <= 9; memberNumber++) {
        const genderResult = await genderRollTable.roll()
        rolls.push(genderResult.roll)
        const ageRoll = await new Roll('1D6rr1+1D10').roll()
        rolls.push(ageRoll)
        const statusResult = await statusRollTable.roll()
        rolls.push(statusResult.roll)
        const nameTable = await fromUuid(nameRollTableUuids[genderResult.roll.total - 1])
        const nameTableResult = await nameTable.roll()
        rolls.push(nameTableResult.roll)
        const nicknameResult = await nicknameRollTable.roll()
        rolls.push(nicknameResult.roll)
        const distinguishingFeatureResult = await distinguishingFeatureRollTable.roll()
        rolls.push(distinguishingFeatureResult.roll)
        const personalityRollTableResult1 = await personalityRollTable.roll()
        rolls.push(personalityRollTableResult1.roll)
        let personalityRollTableResult2 = false
        let tries = 10
        do {
          personalityRollTableResult2 = await personalityRollTable.roll()
          tries--
          if (typeof personalityRollTableResult1.results[1]?.range === 'undefined' || typeof personalityRollTableResult2.results[1]?.range === 'undefined') {
            tries = 0
            personalityRollTableResult2 = false
          } else if (personalityRollTableResult1.results[1]?.range === personalityRollTableResult2.results[1]?.range) {
            personalityRollTableResult2 = false
          }
        } while (tries > 0 && personalityRollTableResult2 === false)
     
        let bestSkillId 
        let otherSkillId
        let bestSkillInitial
        let otherSkillInitial
        for (let skillCounter=1; skillCounter<=2; skillCounter++) {
          const rollResult = skillCounter === 1 ? personalityRollTableResult1.results[1] : personalityRollTableResult2.results[1]
          const skillKey = await this.#getSkillKey( rollResult)
          if (!skillKey) {
            ui.notifications.warn('AOV.ErrorMsg.missingRollItem', { format: { type: rollResult.uuid  } });
            continue
          }
          let skillId = skillLookup[skillKey] ?? ''
          const skillItem = skills.find(doc => doc._id === skillId)
          const skillInitial = skillCounter === 1 ? this.schema.getField('members').element.getField('bestSkill').getField('value').initial : this.schema.getField('members').element.getField('otherSkill').getField('value').initial
          if (skillItem) {
            const newSkill = foundry.utils.duplicate(skillItem)
            foundry.utils.setProperty(newSkill, 'system.base', skillInitial)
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
              skillId = newId
              foundry.utils.setProperty(newSkill, '_id', newId)
              existingIds.add(newId)
              items.push(newSkill)
            } else {
              missingSkills.add(skillKey)
            }
          } else {
            missingSkills.add(skillKey)
          }

          if (skillCounter === 1) {
            bestSkillId = skillId
            bestSkillInitial = skillInitial
          } else {
            otherSkillId = skillId
            otherSkillInitial = skillInitial
          }
        }  
     
     
     
       /*const bestSkillKey = personalityRollTableResult1.results[1]?.name ?? ''
        const otherSkillKey = personalityRollTableResult2.results[1]?.name ?? ''
        const bestSkillKey = await this.#getSkillKey(personalityRollTableResult1.results[1])
        const otherSkillKey = await this.#getSkillKey(personalityRollTableResult2.results[1])        
        let bestSkillId = skillLookup[bestSkillKey] ?? ''
        let otherSkillId = skillLookup[otherSkillKey] ?? ''
        const bestSkillItem = skills.find(doc => doc._id === bestSkillId)
        const otherSkillItem = skills.find(doc => doc._id === otherSkillId)
        const bestSkillInitial = this.schema.getField('members').element.getField('bestSkill').getField('value').initial
        const otherSkillInitial = this.schema.getField('members').element.getField('otherSkill').getField('value').initial
        if (bestSkillItem) {
          const newSkill = foundry.utils.duplicate(bestSkillItem)
          foundry.utils.setProperty(newSkill, 'system.base', bestSkillInitial)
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
            bestSkillId = newId
            foundry.utils.setProperty(newSkill, '_id', newId)
            existingIds.add(newId)
            items.push(newSkill)
          } else {
            missingSkills.add(bestSkillKey)
          }
        } else {
          missingSkills.add(bestSkillKey)
        }
        if (otherSkillItem) {
          const newSkill = foundry.utils.duplicate(otherSkillItem)
          foundry.utils.setProperty(newSkill, 'system.base', otherSkillInitial)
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
            otherSkillId = newId
            foundry.utils.setProperty(newSkill, '_id', newId)
            existingIds.add(newId)
            items.push(newSkill)
          } else {
            missingSkills.add(otherSkillKey)
          }
        } else {
          missingSkills.add(otherSkillKey)
        }*/
        let hasSpecial = false
        const communityPassion = []
        for (const index in this.schema.getField('members').element.getField('communityPassion').initial) {
          const passion = this.schema.getField('members').element.getField('communityPassion').initial[index]
          const passionRollTableResult1 = await passionRollTable.roll()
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
              name: passionRollTableResult1.results.map(r => r.name).join(' - '),
              system: {
                base: passion.value,
                //category: 'com',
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
                rolls.push(passionSpecialResult.roll)
                const nameTable = await fromUuid(nameRollTableUuids[(await new Roll('1D' + nameRollTableUuids.length).roll()).total - 1])
                const nameTableResult = await nameTable.roll()
                rolls.push(nameTableResult.roll)
                row.targetType = AOVCommunityModel.communityPassionTargetTypes.NAME
                row.targetName = (nameTableResult.results[0]?.name ?? '') + ' ' + (passionSpecialResult.results[0]?.name ?? '')
              } else {
                row.targetType = AOVCommunityModel.communityPassionTargetTypes.MEMBER
                row.targetMember = roll.total - 1
              }
            }
            communityPassion.push(row)
            rolls.push(passionRollTableResult1.roll)
          }
        }
        const motivationPassionSkillInitial = this.schema.getField('members').element.getField('motivationPassion').getField('value').initial
        const motivationRollTableResult = await motivationRollTable.roll()
        rolls.push(motivationRollTableResult.roll)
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
              //category: 'com',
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
          personality: personalityRollTableResult1.results[0]?.name ?? '',
          bestSkill: {
            itemId: bestSkillId,
            value: bestSkillInitial
          },
          otherSkill: {
            itemId: otherSkillId,
            value: otherSkillInitial
          },
          communityPassion,
          motivationPassion: {
            itemId: motivationPassionSkillId,
            value: motivationPassionSkillInitial
          }
        }
        members.push(member)
      }
      await this.parent.update({'system.members': members })
      await this.parent.createEmbeddedDocuments('Item', items, { keepId: true })
      if (missingSkills.size > 0) {
        // TODO deal with missing skills
        ui.notifications.warn([...missingSkills].join(', '))
      }
    } else {
      ui.notifications.warn('AOV.ErrorMsg.cantTransfer');
    }
  }

  async #getSkillKey(rollResult) {
    if (rollResult.type === 'text') return rollResult.name
    if (rollResult.type != 'document') return false
    const rolledSkill = await fromUuid(rollResult.documentUuid)
    if (!rolledSkill) return false
    let rolledSkillCID = rolledSkill.flags?.aov?.cidFlag?.id 
    if (['i.skill.any-melee-weapon','i.skill/any-missile-weapon'].includes(rolledSkillCID)) {
    let thisWeaponType = (rolledSkillCID === 'i.skill.any-melee-weapon' ? 'melee' : 'missile' )  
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