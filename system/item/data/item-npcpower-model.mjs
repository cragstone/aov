import AOVItemBaseModel from './base-item-model.mjs'

export default class AOVNPCPowerModel extends AOVItemBaseModel {

  /**
   *
   */
  static defineSchema () {
    const fields = foundry.data.fields
    const requiredInteger = { required: true, nullable: false, integer: true }
    const schema = super.defineSchema()
    schema.priority = new fields.NumberField({ ...requiredInteger, initial: 0 })  //Priority for displayed order
    schema.base = new fields.NumberField({ ...requiredInteger, initial: 0 })  //Base score of power%
    schema.effects = new fields.NumberField({ ...requiredInteger, initial: 0 })  //Effects score of power%  
    schema.total = new fields.NumberField({ ...requiredInteger, initial: 0, persisted: false })  //Total score of power%        
    schema.mpCost = new fields.NumberField({ ...requiredInteger, initial: 0 })  //Max Magic Point Cost
    schema.powCost = new fields.NumberField({ ...requiredInteger, initial: 0 })  //Permanent POW Point Cost    
    schema.mpVar = new fields.BooleanField({ initial: false }) //Is MP Cost variable
    schema.active = new fields.BooleanField({ initial: true }) //Is the power active    
    schema.duration = new fields.StringField({ required: true, blank: true, initial: '' })  //Duration    
    return schema
  }

}
