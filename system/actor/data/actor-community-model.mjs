import AOVActorBaseModel from './base-actor-model.mjs'

export default class AOVCommunityModel extends AOVActorBaseModel {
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
            name: new fields.StringField({ }),
            value: new fields.NumberField({ nullable: false, initial: 80 })
          }),
          otherSkill: new fields.SchemaField({
            name: new fields.StringField({ }),
            value: new fields.NumberField({ nullable: false, initial: 60 })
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
    if (fresh || this.members.length === 0) {
      const rolls = []
      const members = []
      const genderRollTable = await fromUuid(genderRollTableUuid)
      const statusRollTable = await fromUuid(statusRollTableUuid)
      const nicknameRollTable = await fromUuid(nicknameRollTableUuid)
      const distinguishingFeatureRollTable = await fromUuid(distinguishingFeatureRollTableUuid)
      const personalityRollTable = await fromUuid(personalityRollTableUuid)
      for (let i = 0; i < 9; i++) {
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
            name: personalityRollTableResult1.results[1]?.name ?? '',
            value: 80
          },
          otherSkill: {
            name: personalityRollTableResult2.results[1]?.name ?? '',
            value: 60
          }
        }
        members.push(member)
      }
      this.parent.update({'system.members': members })
    } else {
      ui.notifications.warn('AOV.ErrorMsg.cantTransfer');
    }
  }
}