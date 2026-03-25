/**
 * Create Note Action Handler - Compatible con RemNote SDK 0.0.46
 */

import { RNPlugin } from '@remnote/plugin-sdk';
import { CreateNotePayload } from '../types';

export async function createNote(
  plugin: RNPlugin,
  payload: CreateNotePayload
): Promise<any> {
  try {
    const { title, content, parentId, tags, markAs } = payload;

    // Get parent rem (or use focused rem if not specified)
    let parent = null;
    if (parentId) {
      parent = await plugin.rem.findOne(parentId);
    } else {
      parent = await plugin.focus.getFocusedRem();
    }

    // Create the main rem
    const newRem = await plugin.rem.createRem();
    if (!newRem) {
      throw new Error('Failed to create rem');
    }

    // Set title
    await newRem.setText([title]);

    // Set parent
    if (parent) {
      await newRem.setParent(parent);
    }

    // Mark as document if specified
    // Note: En SDK 0.0.46 no existe markAsDocument directamente
    // Se puede usar setPracticeDirection o addPowerupSlots según el caso

    // Add content as children if provided
    if (content) {
      const lines = content.split('\n').filter(line => line.trim());
      for (const line of lines) {
        const childRem = await plugin.rem.createRem();
        if (childRem) {
          await childRem.setText([line.trim()]);
          await childRem.setParent(newRem);
        }
      }
    }

    // Add tags if provided
    if (tags && tags.length > 0) {
      for (const tagName of tags) {
        // Find or create tag - findByName requiere parentId
        let tagRem = await plugin.rem.findByName([tagName], null);
        if (!tagRem) {
          tagRem = await plugin.rem.createRem();
          if (tagRem) {
            await tagRem.setText([tagName]);
            // setIsTag no existe en 0.0.46
          }
        }
        
        if (tagRem) {
          await newRem.addTag(tagRem._id);
        }
      }
    }

    return {
      success: true,
      remId: newRem._id,
      message: `Created ${markAs || 'note'}: ${title}`
    };
  } catch (error) {
    console.error('[createNote] Error:', error);
    throw error;
  }
}
