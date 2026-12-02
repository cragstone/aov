import { CIDEditor } from '../../cid/cid-editor.mjs'
import { AOVUtilities } from '../../apps/utilities.mjs'
import AOVDialog from '../../setup/aov-dialog.mjs'
import { AOVCharCreate } from '../../actor/charCreate.mjs'

const { api, sheets } = foundry.applications

export class AoVItemSheet extends api.HandlebarsApplicationMixin(sheets.ItemSheetV2) {


  static DEFAULT_OPTIONS = {
    classes: ['aov', 'sheet', 'item'],
    position: {
      width: 610,
      height: 605
    },
    window: {
      resizable: true
    },
    tag: 'form',
    form: {
      submitOnChange: true
    },
    actions: {
      onEditImage: this._onEditImage,
      editCid: this._onEditCid,
      itemToggle: this._onItemToggle,
      itemView: this._onItemView,
      itemDelete: this._onItemDelete,
      viewTable: this._viewTable,
      deleteTable: this._deleteTable,         
    }
  }

  /**
   *
   * @param options
   */
  async _renderFrame (options) {
    const frame = await super._renderFrame(options)
    //define button
    const sheetCID = this.item.flags?.aov?.cidFlag
    const noId = (typeof sheetCID === 'undefined' || typeof sheetCID.id === 'undefined' || sheetCID.id === '')
    //add button
    const label = game.i18n.localize('AOV.CIDFlag.id')
    const cidEditor = `<button type="button" class="header-control icon fa-solid fa-fingerprint ${noId ? 'edit-cid-warning' : 'edit-cid-existing'}"
        data-action="editCid" data-tooltip="${label}" aria-label="${label}"></button>`
    let el = this.window.close
    while (el.previousElementSibling.localName === 'button') {
      el = el.previousElementSibling
    }
    el.insertAdjacentHTML('beforebegin', cidEditor)
    return frame
  }

  /**
   *
   * @param options
   */
  async _prepareContext (options) {
    const isChar = this.item.isEmbedded && this.item.parent.type === 'character';
    const isNPC = this.item.isEmbedded && this.item.parent.type === 'npc';    
    const canEdit = this.document.isOwner || game.user.isGM;
    return {
      editable: this.isEditable,
      owner: this.document.isOwner,
      limited: this.document.limited,
      item: this.item,
      flags: this.item.flags,
      system: this.item.system,
      hasOwner: this.item.isEmbedded === true,
      isGM: game.user.isGM,
      fields: this.document.schema.fields,
      config: CONFIG.AOV,
      isChar: isChar,
      isNPC: isNPC,
      canEdit: canEdit,
      isSelectGender: game.settings.get('aov', 'binaryGender')
    }
  }

  _initTabs(group, tabNames) {
    const tabs = {};
    tabNames.forEach((name) => {
      tabs[name] = {
        cssClass: this.tabGroups[group] === name ? "active" : "",
        group,
        id: name,
        label: `AOV.Tabs.${name}`,
      };
    });
    return tabs;
  }

  async _onRender(context, options) {
    await super._onRender(context, options);
    this._dragDrop.bind(this.element);
  }

  //------------ACTIONS-------------------

  // Change Image
  /**
   *
   * @param event
   * @param target
   */
  static async _onEditImage (event, target) {
    const attr = target.dataset.edit
    const current = foundry.utils.getProperty(this.document, attr)
    const { img } = this.document.constructor.getDefaultArtwork?.(this.document.toObject()) ??
      {}
    const fp = new foundry.applications.apps.FilePicker.implementation({
      current,
      type: 'image',
      redirectToRoot: img ? [img] : [],
      callback: (path) => {
        this.document.update({ [attr]: path })
      },
      top: this.position.top + 39,
      left: this.position.left + 9
    })
    return fp.browse()
  }

  // Handle editCid action
  /**
   *
   * @param event
   */
  static _onEditCid (event) {
    event.stopPropagation() // Don't trigger other events
    if (event.detail > 1) return // Ignore repeated clicks
    new CIDEditor({ document: this.document }, {}).render(true, { focus: true })
  }

  //View an item from the a collection list
  /**
   * @param event
   * @param target
   */
  static async _onItemView (event, target) {
    const item = $(event.target).closest('[data-cid]')
    const cid = item.data('cid')
    let tempItem = (await game.aov.cid.fromCIDBest({ cid: cid }))[0]
    if (tempItem) { tempItem.sheet.render(true) };
  }


  //Delete's an item in a collection  list
  /**
   * @param event
   * @param target
   */
  static async _onItemDelete (event, target) {
    event.preventDefault()
    event.stopImmediatePropagation()
    if (event.detail === 2) {       //Action on double click
      const collectionName = event.target.closest("[data-collection]")?.dataset.collection ?? "";
      let targetName = collectionName
      if (!collectionName) return false;        
      switch (collectionName) {
        case "historySkills":
          targetName = "skills";
          break;
        case "historyPassions":
          targetName = "passions"
          break;          
      }
      const itemId = event.target.closest("[data-item-id]")?.dataset.itemId ?? "";
      const itemIndex = this.item.system[targetName].findIndex(i => (itemId && i.uuid === itemId))
      if (itemIndex > -1) {
        const collection = this.item.system[targetName] ? foundry.utils.duplicate(this.item.system[targetName]) : []
        collection.splice(itemIndex, 1)
        await this.item.update({ [`system.${targetName}`]: collection })
      }
    }
  }


  // Toggle something on the item
  /**
   *
   * @param event
   * @param target
   */
  static _onItemToggle (event, target) {
    event.preventDefault()
    let checkProp = {}
    const prop = target.dataset.property
    if (['farm', 'noXP', 'xpCheck', 'specSkill', 'common', 'treated', 'prepared', 'mythic', 'depend', 'dies', 'special','patrionic', 'mpVar', 'active', 'varDP', 'restricted'].includes(prop)) {
      checkProp = { [`system.${prop}`]: !this.item.system[prop] }
    } else { return }

    this.item.update(checkProp)

    if (prop === 'specSkill') {
      AoVItemSheet.skillChangeName(this.item)
    }
  }

  //Update Skill Name
  /**
   *
   * @param skill
   */
  static async skillChangeName (skill) {
    let newName = ''
    let specialName = skill.system.specialisation
    if (skill.system.mainName === '') {
      await skill.update({
        'system.mainName': skill.name
      })
    }
    if (skill.system.specSkill) {
      if (specialName === '') {
        specialName = game.i18n.localize('AOV.specify')
      }
      newName = skill.system.mainName + ' (' + specialName + ')'
    } else {
      newName = skill.system.mainName
    }
    if (skill.name != newName || skill.system.specialisation != specialName) {
      await skill.update({
        'name': newName,
        'system.specialisation': specialName
      })
    }
  }

  //Open the Rollable Table
  static async _viewTable(event, target) {
    const { tableUuid } = target.closest("[data-table-uuid]")?.dataset ?? {};
    const table = await fromUuid(tableUuid);
    if (!table) return;
    table.sheet.render(true);
  }

  //Delete an item from the table collection
  static async _deleteTable(event, target) {
    if (event.detail === 2) {
      const { itemId } = target.closest("[data-item-id]")?.dataset ?? {};
      const { collection } = target.closest("[data-collection]").dataset ?? {};
      const coll = foundry.utils.getProperty(this.item.system, collection) ?? [];
      await this.item.update({ [`system.${collection}`]: coll.filter((itm) => itm.uuid != itemId) });
    }
  }  

 //-----------------------DRAG DROP-----------------------------------

  /**
   * Handle a dropped document on the ItemSheet
   * @template {Document} TDocument
   * @param {DragEvent} event         The initiating drop event
   * @param {TDocument} document       The resolved Document class
   * @returns {Promise<TDocument|null>} A Document of the same type as the dropped one in case of a successful result,
   *                                    or null in case of failure or no action being taken
   * @protected
   */
  async _onDropDocument(event, document) {
    switch ( document.documentName ) {
      case "ActiveEffect":
        return (await this._onDropActiveEffect(event, document)) ?? null;
      case "Actor":
        await this._onDropActor(event, document);
        return null;
      case "Item":
        await this._onDropItem(event, document);
        return null;
      case "RollTable":
        await this._onDropRollableTable(event, document);
        return null;  
    }
    return null;
  }

  //Handle the dropping of ActiveEffect data onto an Item Sheet
  async _onDropActiveEffect(event, effect) {
    let newEffect = effect.toObject();
    newEffect.transfer = true
    const item = this.document;
    if ( !this.isEditable || !item.isOwner || (item === effect.parent) ) return null;
    const result = await ActiveEffect.implementation.create(newEffect, {parent: item});
    return result ?? null;
  }
  
   async _onDropItem(event, doc) {
    if (!this.item.isOwner) return null;
    const collectionName = event.target.closest("[data-collection]")?.dataset.collection ?? "";
    let targetName = collectionName;
    if (!collectionName) return null;    
    let allowDuplicate = false //If true then don't check for duplicate items in the collection
    let allowOne = false  //If true then only allow one item in the collection
    let askInfo = false  //If true then dialog box for extra info opened
    let inputInfo = ""    
    let msg = "" //Msg for dialog box
    //Check data (Item) type matches acceptable item type 
    let allowedTypes=[]
    switch (collectionName) {
      case "hitlocs":
        allowedTypes.push('hitloc')
        break;
      case "baseSkills":
      allowedTypes.push('skill')  
        askInfo = true
        msg = game.i18n.localize('AOV.baseModifier')
        break;
      case "powers":
      allowedTypes.push('npcpower')  
        askInfo = true
        msg = game.i18n.localize('AOV.baseScore')
        break;        
      case "passions":
        allowedTypes.push('passion')  
        break;
      case "skills":
      case "favoured":  
        allowedTypes.push('skill')  
        break;        
      case "devotions":
        allowedTypes.push('devotion')  
        break;   
      case "equipment":
        allowDuplicate = true
        allowedTypes.push('armour','gear','weapon')  
        break;   
      case "weapons":
        allowDuplicate = true
        allowedTypes.push('weapon')  
        break;
      case "historySkills":
        allowedTypes.push('skill')  
        askInfo = true
        msg = game.i18n.localize('AOV.bonusPenalty')
        targetName = "skills"
        break;
      case "historyPassions":
        allowedTypes.push('passion')  
        askInfo = true
        msg = game.i18n.localize('AOV.bonusPenalty')
        targetName = "passions"
        break;        

    }
    //Get the existing collection or blank array
    let collection = this.item.system[targetName]
      ? foundry.utils.duplicate(this.item.system[targetName])
      : [];

      if (!doc || !doc.system) return null; 
      if (!allowedTypes.includes(doc.type)) return null;

      //If no CID then give warning and move to next item
      if (typeof doc.flags?.aov?.cidFlag?.id === "undefined") {
        ui.notifications.warn(game.i18n.format("AOV.ErrorMsg.noCIDFlag", { itemName: doc.name }));
        return null;
      }

      //Dropping in item list - check the item doesn't already exist if allowDuplicate is false
      if (!allowDuplicate && collection.find(el => el.cid === doc.flags.aov.cidFlag.id)) {
        ui.notifications.warn(game.i18n.format('AOV.ErrorMsg.dupItem', { itemName: (doc.name +'(' + doc.flags.aov.cidFlag.id +')') }))
        return null;
      }

      //Only allow one item in the collection
      if (allowOne && collection.length > 0) {
          ui.notifications.warn(game.i18n.format("AOV.ErrorMsg.oneItem", {
              child: game.i18n.localize("TYPES.Item." + `${doc.type}`),
              parent: game.i18n.localize("TYPES.Item." + `${this.document.type}`),
            }),
          );
          return null;
      }      

      //If you need to ask for extra info
      if (askInfo) {
        let displayName = doc.system.name;
        let inpVal = await AOVDialog.input({
          window: { title: game.i18n.localize("TYPES.Item."+doc.type) },
          content: `<p>` + msg + `</p><p><input class="centre" type="text" name="inpvalue"></p>`,
        });
        if (inpVal) inputInfo = inpVal.inpvalue
      }


      //Add data to collection - what is added will depend on collectionName
      switch (collectionName) {
        case "hitlocs":
          collection.push({
            rank: doc.system.lowRoll,
            uuid: doc.uuid,
            cid: doc.flags.aov.cidFlag.id,
          });
          break;
        case "baseSkills":
        case "powers":  
          collection.push({
            name: doc.name,
            uuid: doc.uuid,
            cid: doc.flags.aov.cidFlag.id,
            modifier: inputInfo,
          });
          break; 
        case "historySkills":
        case "historyPassions":  
          collection.push({
            name: doc.name,
            uuid: doc.uuid,
            cid: doc.flags.aov.cidFlag.id,
            bonus: inputInfo,
          });
          break;                      
        default: 
          collection.push({
            name: doc.name,
            uuid: doc.uuid,
            cid: doc.flags.aov.cidFlag.id,
          });
          break;
      }
    await this.item.update({ [`system.${targetName}`]: collection });
    collection.length=0;
    return null;
  }  

   async _onDropActor(event, data) {
    console.log("Actor dropped")
    if (!this.item.isOwner) return null;
    return null;
  }

  //Drop a Roll Table on to a collection
  async _onDropRollableTable(event, table) {
    if (!this.item.isOwner) return false;
    const collectionName = event.target.closest("[data-collection]")?.dataset.collection ?? "";
    //Get the existing collection or blank array
    const collection = this.item.system[collectionName]
      ? foundry.utils.duplicate(this.item.system[collectionName])
      : [];

    let allowOne = true; //Only allow one table in a collection
    switch(collectionName) {
      case "historyToday":    
        allowOne = false
        break;
    }      

    //If no CID then give warning and move to next item
    if (typeof table.flags?.aov?.cidFlag?.id === "undefined") {
      ui.notifications.warn(game.i18n.format("AOV.ErrorMsg.noCIDFlag", { itemName: table.name }));
      return null;
    }
    //Dropping in item list - check the item doesn't already exist 
    if (collection.find(el => el.cid === table.flags.aov.cidFlag.id)) {
      ui.notifications.warn(game.i18n.format('AOV.ErrorMsg.dupItem', { itemName: (table.name +'(' + table.flags.aov.cidFlag.id +')') }))
      return null;
    }
    //Only allow one item in the collection
    if (allowOne && collection.length > 0) {
        ui.notifications.warn(game.i18n.format("AOV.ErrorMsg.oneItem", {
            child: game.i18n.localize("DOCUMENT.RollTable"),
            parent: game.i18n.localize("TYPES.Item." + `${this.document.type}`),
          }),
        );
        return null;
    }  
    let newTable = await fromUuid(table.uuid);
    if (!newTable) return;

    switch(collectionName) {
      default:
        collection.push({name: newTable.name, uuid: data.uuid, cid: newTable.flags.aov.cidFlag.id});
        break;
    }
    
    await this.item.update({ [`system.${collectionName}`]: collection });
    return null;
  }

}
