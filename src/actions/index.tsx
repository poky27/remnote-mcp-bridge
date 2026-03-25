/**
 * RemNote MCP Bridge Plugin
 * Main Entry Point - Compatible con SDK 0.0.46
 */

import { declareIndexPlugin, ReactRNPlugin } from '@remnote/plugin-sdk';
import { WebSocketClient } from './websocket';
import { BridgeRequest, BridgeResponse } from './types';
import { createNote } from './actions/createNote';
import { createSimpleTable, createAdvancedTable } from './actions/createTable';
import { search, readNote, updateNote, appendJournal, insertDate, getStatus } from './actions';

async function onActivate(plugin: ReactRNPlugin) {
  console.log('[MCP Bridge] Plugin activated');

  const serverUrl = await plugin.settings.getSetting<string>('serverUrl') || 'ws://localhost:3002';
  const autoConnect = await plugin.settings.getSetting<boolean>('autoConnect') ?? true;
  const wsClient = new WebSocketClient(serverUrl);

  wsClient.onMessage(async (request: BridgeRequest): Promise<BridgeResponse> => {
    try {
      const { id, action, payload } = request;
      console.log(`[MCP Bridge] Processing action: ${action}`);
      let result: any;

      switch (action) {
        case 'create_note':
          result = await createNote(plugin, payload as any);
          break;
        case 'create_simple_table':
          result = await createSimpleTable(plugin, payload as any);
          break;
        case 'create_advanced_table':
          result = await createAdvancedTable(plugin, payload as any);
          break;
        case 'search':
          result = await search(plugin, payload as any);
          break;
        case 'read_note':
          result = await readNote(plugin, payload as any);
          break;
        case 'update_note':
          result = await updateNote(plugin, payload as any);
          break;
        case 'append_journal':
          result = await appendJournal(plugin, payload as any);
          break;
        case 'insert_date':
          result = await insertDate(plugin, payload as any);
          break;
        case 'get_status':
          result = await getStatus(plugin);
          break;
        default:
          throw new Error(`Unknown action: ${action}`);
      }

      return { id, result };
    } catch (error: any) {
      console.error(`[MCP Bridge] Action failed:`, error);
      return { id: request.id, error: error.message || String(error) };
    }
  });

  if (autoConnect) {
    try {
      await wsClient.connect();
    } catch (err) {
      console.error('[MCP Bridge] Initial connection failed:', err);
      await plugin.app.toast('MCP Bridge: Failed to connect to server');
    }
  }

  await plugin.app.registerCommand({
    id: 'connect-mcp',
    name: 'Connect to MCP Server',
    action: async () => {
      try {
        if (wsClient.isConnected()) {
          await plugin.app.toast('Already connected to MCP server');
          return;
        }
        await wsClient.connect();
        await plugin.app.toast('Connected to MCP server');
      } catch (err) {
        await plugin.app.toast('Failed to connect to MCP server');
      }
    }
  });

  await plugin.app.registerCommand({
    id: 'disconnect-mcp',
    name: 'Disconnect from MCP Server',
    action: async () => {
      wsClient.disconnect();
      await plugin.app.toast('Disconnected from MCP server');
    }
  });

  await plugin.app.registerCommand({
    id: 'mcp-status',
    name: 'MCP Connection Status',
    action: async () => {
      const connected = wsClient.isConnected();
      await plugin.app.toast(connected ? 'MCP: Connected ✓' : 'MCP: Disconnected ✗');
    }
  });

  (plugin as any)._mcpClient = wsClient;
  console.log('[MCP Bridge] Plugin ready');
}

async function onDeactivate(plugin: ReactRNPlugin) {
  console.log('[MCP Bridge] Plugin deactivated');
  const wsClient = (plugin as any)._mcpClient as WebSocketClient;
  if (wsClient) wsClient.disconnect();
}

declareIndexPlugin(onActivate, onDeactivate);