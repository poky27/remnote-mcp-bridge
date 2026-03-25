/**
 * Remaining Action Handlers - Compatible con RemNote SDK 0.0.46
 */

import { RNPlugin } from '@remnote/plugin-sdk';
import {
  SearchPayload,
  ReadNotePayload,
  UpdateNotePayload,
  AppendJournalPayload,
  InsertDatePayload
} from '../types';

export async function search(
  plugin: RNPlugin,
  payload: SearchPayload
): Promise<any> {
  try {
    const { query, limit = 20 } = payload;
    const results = await plugin.search.search([query]);
    const formattedResults = results.slice(0, limit).map((rem: any) => ({
      id: rem._id,
      text: String(rem.text || '')
    }));
    return { success: true, results: formattedResults, count: formattedResults.length };
  } catch (error) {
    console.error('[search] Error:', error);
    throw error;
  }
}

export async function readNote(
  plugin: RNPlugin,
  payload: ReadNotePayload
): Promise<any> {
  try {
    const { remId, depth = 3 } = payload;
    const rem = await plugin.rem.findOne(remId);
    if (!rem) throw new Error(`Rem not found: ${remId}`);

    async function getRemData(r: any, currentDepth: number): Promise<any> {
      const data: any = { id: r._id, text: r.text ? String(r.text) : '', children: [] };
      if (currentDepth < depth) {
        const children = await r.getChildrenRem();
        if (children) {
          data.children = await Promise.all(children.map((child: any) => getRemData(child, currentDepth + 1)));
        }
      }
      return data;
    }

    const noteData = await getRemData(rem, 0);
    return { success: true, note: noteData };
  } catch (error) {
    console.error('[readNote] Error:', error);
    throw error;
  }
}

export async function updateNote(
  plugin: RNPlugin,
  payload: UpdateNotePayload
): Promise<any> {
  try {
    const { remId, title, appendContent, addTags, removeTags } = payload;
    const rem = await plugin.rem.findOne(remId);
    if (!rem) throw new Error(`Rem not found: ${remId}`);

    if (title) await rem.setText([title]);

    if (appendContent) {
      const lines = appendContent.split('\n').filter(line => line.trim());
      for (const line of lines) {
        const childRem = await plugin.rem.createRem();
        if (childRem) {
          await childRem.setText([line.trim()]);
          await childRem.setParent(rem);
        }
      }
    }

    if (addTags && addTags.length > 0) {
      for (const tagName of addTags) {
        let tagRem = await plugin.rem.findByName([tagName], null);
        if (!tagRem) {
          tagRem = await plugin.rem.createRem();
          if (tagRem) await tagRem.setText([tagName]);
        }
        if (tagRem) await rem.addTag(tagRem._id);
      }
    }

    if (removeTags && removeTags.length > 0) {
      for (const tagName of removeTags) {
        const tagRem = await plugin.rem.findByName([tagName], null);
        if (tagRem) await rem.removeTag(tagRem._id);
      }
    }

    return { success: true, remId: rem._id, message: 'Note updated successfully' };
  } catch (error) {
    console.error('[updateNote] Error:', error);
    throw error;
  }
}

export async function appendJournal(
  plugin: RNPlugin,
  payload: AppendJournalPayload
): Promise<any> {
  try {
    const { content, timestamp = false } = payload;
    const today = new Date().toLocaleDateString('en-US');
    let dailyDoc = await plugin.rem.findByName([today], null);

    if (!dailyDoc) {
      dailyDoc = await plugin.rem.createRem();
      if (dailyDoc) await dailyDoc.setText([today]);
      else throw new Error('Could not create daily document');
    }

    const entryRem = await plugin.rem.createRem();
    if (!entryRem) throw new Error('Failed to create entry');

    const textContent = timestamp ? `[${new Date().toLocaleTimeString()}] ${content}` : content;
    await entryRem.setText([textContent]);
    await entryRem.setParent(dailyDoc);

    return { success: true, remId: entryRem._id, message: 'Added to daily document' };
  } catch (error) {
    console.error('[appendJournal] Error:', error);
    throw error;
  }
}

export async function insertDate(
  plugin: RNPlugin,
  payload: InsertDatePayload
): Promise<any> {
  try {
    const { remId, dateFormat = 'today', customDate } = payload;
    const rem = await plugin.rem.findOne(remId);
    if (!rem) throw new Error(`Rem not found: ${remId}`);

    let targetDate = new Date();
    if (dateFormat === 'tomorrow') targetDate.setDate(targetDate.getDate() + 1);
    else if (dateFormat === 'yesterday') targetDate.setDate(targetDate.getDate() - 1);
    else if (dateFormat === 'custom' && customDate) targetDate = new Date(customDate);

    const dateString = targetDate.toLocaleDateString();
    const dateRem = await plugin.rem.createRem();
    if (dateRem) {
      await dateRem.setText([dateString]);
      await dateRem.setParent(rem);
    }

    return { success: true, remId: rem._id, date: dateString, message: `Inserted date: ${dateString}` };
  } catch (error) {
    console.error('[insertDate] Error:', error);
    throw error;
  }
}

export async function getStatus(plugin: RNPlugin): Promise<any> {
  try {
    return {
      success: true,
      connected: true,
      plugin: { name: 'RemNote MCP Bridge', version: '1.0.0', sdk: '0.0.46' },
      timestamp: new Date().toISOString()
    };
  } catch (error) {
    console.error('[getStatus] Error:', error);
    throw error;
  }
}