export class AOVActiveEffect extends ActiveEffect {
  /**
   *
   */
  get active () {
    //Weapon, Armour, Equip has system.equipStatus
    if (this.parent instanceof Item && typeof this.parent.system?.equipStatus !== 'undefined') {
      //If item type isn't carried then effect is not active
      if (this.parent.system.equipStatus !== 1) {
        return false
      }
    }
    //Divine Ability which has system.active
    if (this.parent instanceof Item && typeof this.parent.system?.conditionMet !== 'undefined') {
      if (!this.parent.system.conditionMet) {
        return false
      }
    }
    
    //Power which has system.active
    if (this.parent instanceof Item && typeof this.parent.system?.active !== 'undefined') {
        return this.parent.system.active
    }

    return super.active
  }
}
