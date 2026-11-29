import AOVItemBaseModel from './base-item-model.mjs'

export default class AOVHomelandModel extends AOVItemBaseModel {

  /**
   *
   */
  static defineSchema () {
    const fields = foundry.data.fields
    const requiredInteger = { required: true, nullable: false, integer: true }
    const schema = super.defineSchema()
    schema.skills = new fields.ArrayField(new fields.DataField(), { initial: [] })  //List of skills to select from
    schema.baseSkills = new fields.ArrayField(new fields.DataField(), { initial: [] })  //List of skill bonuses    
    schema.passions = new fields.ArrayField(new fields.DataField(), { initial: [] }) //List of passions
    schema.equipment = new fields.ArrayField(new fields.DataField(), { initial: [] }) //Starting equipment
    schema.weapons = new fields.ArrayField(new fields.DataField(), { initial: [] }) //Starting weapons
    schema.devotions = new fields.ArrayField(new fields.DataField(), { initial: [] }) //Starting devotions    
    schema.numberWeapons = new fields.NumberField({ ...requiredInteger, initial: 1 }) //Number of starting weapons    
    schema.historyToday = new fields.ArrayField(new fields.DataField(), { initial: [] }) //Family History Tables
    schema.description = new fields.StringField({ required: true, blank: true })
    schema.gmNotes = new fields.StringField({ required: true, blank: true })
    schema.mythic = new fields.BooleanField({ initial: false }) //Can you improve mythic skills with personal bonus
    schema.patrionic = new fields.BooleanField({ initial: true }) //Add patrionic name
    schema.farm = new fields.BooleanField({ initial: true }) //Add a farm    
    //Name Tables for random names, one table per gender
    schema.nameTables = new fields.SchemaField({
      male: new fields.ArrayField(
        new fields.SchemaField({
          name: new fields.StringField({}),
          cid: new fields.StringField({}),
          uuid: new fields.DocumentUUIDField({ type: "RollTable" }),
        }),
      ),
      female: new fields.ArrayField(
        new fields.SchemaField({
          name: new fields.StringField({}),
          cid: new fields.StringField({}),
          uuid: new fields.DocumentUUIDField({ type: "RollTable" }),
        }),
      ),
      nicknames: new fields.ArrayField(
        new fields.SchemaField({
          name: new fields.StringField({}),
          cid: new fields.StringField({}),
          uuid: new fields.DocumentUUIDField({ type: "RollTable" }),
        }),
      )      
    })    
    return schema
  }

}
