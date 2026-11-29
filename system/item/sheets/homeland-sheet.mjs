import { AoVItemSheet } from './base-item-sheet.mjs'
import { AOVUtilities } from '../../apps/utilities.mjs'
import { AOVCharCreate } from '../../actor/charCreate.mjs'

export class AoVHomelandSheet extends AoVItemSheet {

  static DEFAULT_OPTIONS = {
    classes: ['homeland'],
    position: {
      height: 635
    },
    actions: {   
    },  
  }

  static PARTS = {
    header: {
      template: 'systems/aov/templates/item/item.header.hbs' },
    tabs: { template: 'systems/aov/templates/generic/tab-navigation.hbs' },
    details: {
      template: 'systems/aov/templates/item/homeland.detail.hbs',
      scrollable: ['']
    },
    equipment: {
      template: 'systems/aov/templates/item/homeland.equipment.hbs',
      scrollable: ['']
    },    
    history: {
      template: 'systems/aov/templates/item/homeland.history.hbs',
      scrollable: ['']
    }, 
    names: {
      template: 'systems/aov/templates/item/homeland.names.hbs',
      scrollable: ['']
    },        
    description: { template: 'systems/aov/templates/item/item.description.hbs' },
    gmTab: { template: 'systems/aov/templates/item/item.gmTab.hbs' }
  }

  /**
   *
   * @param options
   */
  async _prepareContext (options) {
    let context = await super._prepareContext(options)
    
    // Prepare tabs
    if (!this.tabGroups.primary) this.tabGroups.primary = "details";
    let parts = ['details', 'names', 'equipment', 'history', 'description'];
    if (game.user.isGM) parts.push("gmTab");
    context.tabs = this._initTabs("primary", parts);

    const skills = []
    for (let skill of context.system.skills) {
      let tempLoc = (await game.aov.cid.fromCIDBest({ cid: skill.cid }))[0]
      if (tempLoc) {
        skills.push({ uuid: skill.uuid, cid: skill.cid, name: tempLoc.name })
      } else {
        skills.push({ uuid: skill.uuid, cid: skill.cid, name: game.i18n.localize('AOV.invalid') })
      }
    }

    const passions = []
    for (let passion of context.system.passions) {
      let tempLoc = (await game.aov.cid.fromCIDBest({ cid: passion.cid }))[0]
      if (tempLoc) {
        passions.push({ uuid: passion.uuid, cid: passion.cid, name: tempLoc.name })
      } else {
        passions.push({ uuid: passion.uuid, cid: passion.cid, name: game.i18n.localize('AOV.invalid') })
      }
    }

    const equipment = []
    for (let equip of context.system.equipment) {
      let tempLoc = (await game.aov.cid.fromCIDBest({ cid: equip.cid }))[0]
      if (tempLoc) {
        equipment.push({ uuid: equip.uuid, cid: equip.cid, name: tempLoc.name })
      } else {
        equipment.push({ uuid: equip.uuid, cid: equip.cid, name: game.i18n.localize('AOV.invalid') })
      }
    }

    const weapons = []
    for (let weapon of context.system.weapons) {
      let tempLoc = (await game.aov.cid.fromCIDBest({ cid: weapon.cid }))[0]
      if (tempLoc) {
        weapons.push({ uuid: weapon.uuid, cid: weapon.cid, name: tempLoc.name })
      } else {
        weapons.push({ uuid: weapon.uuid, cid: weapon.cid, name: game.i18n.localize('AOV.invalid') })
      }
    }

    const devotions = []
    for (let devotion of context.system.devotions) {
      let tempLoc = (await game.aov.cid.fromCIDBest({ cid: devotion.cid }))[0]
      if (tempLoc) {
        devotions.push({ uuid: devotion.uuid, cid: devotion.cid, name: tempLoc.name })
      } else {
        devotions.push({ uuid: devotion.uuid, cid: devotion.cid, name: game.i18n.localize('AOV.invalid') })
      }
    }    

    const historyTables = []
    for (let histTable of context.system.historyToday) {
      let tempLoc = (await game.aov.cid.fromCIDBest({ cid: histTable.cid }))[0]
      if (tempLoc) {
        historyTables.push({ uuid: histTable.uuid, cid: histTable.cid, tableUuid: tempLoc.uuid, name: tempLoc.name, label:game.i18n.localize('AOV.' + histTable.historyType) })
      } else {
        historyTables.push({ uuid: histTable.uuid, cid: histTable.cid, tableUuid: "", name: game.i18n.localize('AOV.invalid'), label:game.i18n.localize('AOV.' + histTable.historyType) })
      }
    }

    //Sort History by CID
    historyTables.sort(function (a, b) {
      let x = a.cid
      let y = b.cid
      if (x < y) { return -1 };
      if (x > y) { return 1 };
      return 0
    })

    const baseSkills=[]
    for (let baseSkill of this.document.system.baseSkills) {
      let tempLoc = (await game.aov.cid.fromCIDBest({ cid: baseSkill.cid }))[0]
      if (tempLoc) {
        baseSkills.push({ uuid: baseSkill.uuid, cid: baseSkill.cid, name: tempLoc.name, modifier: baseSkill.modifier })
      } else {
        baseSkills.push({ uuid: baseSkill.uuid, cid: baseSkill.cid, name: game.i18n.localize('AOV.invalid'), modifier: baseSkill.modifier })
      }
    }
    context.baseSkills = baseSkills.sort((a, b) => a.name.localeCompare(b.name));    
    context.skills = skills.sort(function (a, b) {return a.name.localeCompare(b.name)})
    context.passions = passions.sort(function (a, b) {return a.name.localeCompare(b.name)})
    context.equipment = equipment.sort(function (a, b) {return a.name.localeCompare(b.name)})
    context.devotions = devotions.sort(function (a, b) {return a.name.localeCompare(b.name)})    
    context.weapons = weapons.sort(function (a, b) {return a.name.localeCompare(b.name)})    
    context.historyTables = historyTables
    context.nameTables = [];
    for (const gender of ["male", "female","nicknames"]) {
      context.nameTables.push({
        label: "AOV." + gender + "NameTable",
        collection: "nameTables." + gender,
        tables: await this.#prepareTables(context.system.nameTables[gender]),
      });
    }    
    return context
  }

  /** @override */
  async _preparePartContext (partId, context) {
    switch (partId) {
      case 'details':
      case 'history':
      case 'equipment':    
      case 'names':
        context.tab = context.tabs[partId]
        break
      case 'description':
        context.tab = context.tabs[partId]
        context.enrichedDescription = await foundry.applications.ux.TextEditor.implementation.enrichHTML(
          this.item.system.description,
          {
            secrets: this.document.isOwner,
            rollData: this.document.getRollData(),
            relativeTo: this.document
          }
        )
        break
      case 'gmTab':
        context.tab = context.tabs[partId]
        context.enrichedGMNotes = await foundry.applications.ux.TextEditor.implementation.enrichHTML(
          this.item.system.gmNotes,
          {
            secrets: this.document.isOwner,
            rollData: this.document.getRollData(),
            relativeTo: this.document
          }
        )
        break
    }
    return context
  }

  //Activate event listeners using the prepared sheet HTML
  /**
   *
   * @param context
   * @param options
   */
  _onRender (context, options) {
    super._onRender (context, options)
  }

  //-----------------------ACTIONS-----------------------------------


  //Find the Roll Tables for a list of table references, using the CID before the UUID
  async #prepareTables(list) {
    const tables = [];
    for (let tableRef of list ?? []) {
      let thisTable = (await game.aov.cid.fromCIDBest({ cid: tableRef.cid }))[0];
      //If no hit on CID then use UUID
      if (!thisTable) {
        thisTable = await fromUuid(tableRef.uuid);
      }

      //Keep the stored UUID so the entry can be deleted even if the CID resolves to a different document
      tables.push({
        name: thisTable?.name ?? tableRef.name,
        uuid: tableRef.uuid,
        cid: tableRef.cid,
        tableUuid: thisTable?.uuid ?? "",
        valid: !!thisTable,
      });
    }
    return tables;
  }

}
