/**
 * Types for RemNote MCP Bridge Plugin
 */

export interface BridgeRequest {
  id: string;
  action: string;
  payload: Record<string, any>;
}

export interface BridgeResponse {
  id: string;
  result?: any;
  error?: string;
}

// Action payloads
export interface CreateNotePayload {
  title: string;
  content?: string;
  parentId?: string;
  tags?: string[];
  markAs?: 'document' | 'folder';
}

export interface SearchPayload {
  query: string;
  limit?: number;
  includeContent?: boolean;
}

export interface ReadNotePayload {
  remId: string;
  depth?: number;
}

export interface UpdateNotePayload {
  remId: string;
  title?: string;
  appendContent?: string;
  addTags?: string[];
  removeTags?: string[];
  markAs?: 'document' | 'folder';
}

export interface AppendJournalPayload {
  content: string;
  timestamp?: boolean;
}

export interface CreateSimpleTablePayload {
  title: string;
  headers: string[];
  rows: string[][];
  parentId?: string;
}

export interface CreateAdvancedTablePayload {
  title: string;
  properties: Array<{
    name: string;
    type: 'text' | 'number' | 'date' | 'checkbox' | 'select';
    options?: string[];
  }>;
  rows: Array<Record<string, any>>;
  parentId?: string;
  markAs?: 'document' | 'folder';
}

export interface InsertDatePayload {
  remId: string;
  dateFormat?: 'today' | 'tomorrow' | 'yesterday' | 'custom';
  customDate?: string;
  position?: 'start' | 'end';
}
