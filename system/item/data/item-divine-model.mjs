import AOVItemBaseModel from './base-item-model.mjs'

export default class AOVDivineModel extends AOVItemBaseModel {

  /**
   *
   */
  static defineSchema () {
    const fields = foundry.data.fields
    const requiredInteger = { required: true, nullable: false, integer: true }
    const schema = super.defineSchema()
    schema.duration = new fields.StringField({ required: true, blank: true, initial: '' })        
    schema.varDP = new fields.BooleanField({ initial: false })   //Variable DP Cost    
    schema.dpCost = new fields.NumberField({ ...requiredInteger, initial: 0 }) //DP Cost    
    schema.minDevotion = new fields.NumberField({ ...requiredInteger, initial: 0 }) //Minimum Devotion Score 
    schema.devotion = new fields.StringField({ required: true, blank: true, initial: '' }) //CID for the required devotion            
    schema.active = new fields.BooleanField({ initial: false })   //Is the Divine Ability active       
    return schema
  }

}
