/**
 * Create Table Action Handlers - Compatible con RemNote SDK 0.0.46
 */

import { RNPlugin } from '@remnote/plugin-sdk';
import { CreateSimpleTablePayload, CreateAdvancedTablePayload } from '../types';

export async function createSimpleTable(
  plugin: RNPlugin,
  payload: CreateSimpleTablePayload
): Promise<any> {
  try {
    const { title, headers, rows, parentId } = payload;

    let parent = null;
    if (parentId) {
      parent = await plugin.rem.findOne(parentId);
    } else {
      parent = await plugin.focus.getFocusedRem();
    }

    const tableRem = await plugin.rem.createRem();
    if (!tableRem) {
      throw new Error('Failed to create table rem');
    }

    await tableRem.setText([title]);
    if (parent) {
      await tableRem.setParent(parent);
    }

    const headerRow = await plugin.rem.createRem();
    if (headerRow) {
      await headerRow.setText(['Headers']);
      await headerRow.setParent(tableRem);
      
      for (const header of headers) {
        const headerCell = await plugin.rem.createRem();
        if (headerCell) {
          await headerCell.setText([header]);
          await headerCell.setParent(headerRow);
        }
      }
    }

    for (let i = 0; i < rows.length; i++) {
      const rowRem = await plugin.rem.createRem();
      if (rowRem) {
        await rowRem.setText([`Row ${i + 1}`]);
        await rowRem.setParent(tableRem);
        
        for (const cell of rows[i]) {
          const cellRem = await plugin.rem.createRem();
          if (cellRem) {
            await cellRem.setText([cell]);
            await cellRem.setParent(rowRem);
          }
        }
      }
    }

    return {
      success: true,
      remId: tableRem._id,
      message: `Created simple table: ${title} (${headers.length} columns, ${rows.length} rows)`
    };
  } catch (error) {
    console.error('[createSimpleTable] Error:', error);
    throw error;
  }
}

export async function createAdvancedTable(
  plugin: RNPlugin,
  payload: CreateAdvancedTablePayload
): Promise<any> {
  try {
    const { title, properties, rows, parentId } = payload;

    let parent = null;
    if (parentId) {
      parent = await plugin.rem.findOne(parentId);
    } else {
      parent = await plugin.focus.getFocusedRem();
    }

    const tableRem = await plugin.rem.createRem();
    if (!tableRem) {
      throw new Error('Failed to create table rem');
    }

    await tableRem.setText([title]);
    if (parent) {
      await tableRem.setParent(parent);
    }

    for (const prop of properties) {
      const propRem = await plugin.rem.createRem();
      if (propRem) {
        await propRem.setText([prop.name]);
        await propRem.setIsProperty(true);
        await propRem.setParent(tableRem);
      }
    }

    for (let i = 0; i < rows.length; i++) {
      const rowRem = await plugin.rem.createRem();
      if (rowRem) {
        const firstProp = properties[0];
        const rowTitle = rows[i][firstProp.name] || `Item ${i + 1}`;
        await rowRem.setText([String(rowTitle)]);
        await rowRem.setParent(tableRem);
        
        for (const prop of properties) {
          const value = rows[i][prop.name];
          if (value !== undefined) {
            const valueRem = await plugin.rem.createRem();
            if (valueRem) {
              await valueRem.setText([`${prop.name}: ${String(value)}`]);
              await valueRem.setParent(rowRem);
            }
          }
        }
      }
    }

    return {
      success: true,
      remId: tableRem._id,
      message: `Created advanced table: ${title}`
    };
  } catch (error) {
    console.error('[createAdvancedTable] Error:', error);
    throw error;
  }
}