import Dexie, { Table } from 'dexie';
import type { Recording } from '../types';

export class MeetingNotesDB extends Dexie {
  recordings!: Table<Recording>;

  constructor() {
    super('MeetingNotesDB');
    this.version(1).stores({
      recordings: 'id, title, createdAt, status'
    });
  }
}

export const db = new MeetingNotesDB();

export const storageService = {
  async saveRecording(recording: Recording): Promise<void> {
    const recordToSave = {
      ...recording,
      audioBlob: recording.audioBlob ? recording.audioBlob : null,
    };
    await db.recordings.put(recordToSave);
  },

  async getRecording(id: string): Promise<Recording | undefined> {
    return await db.recordings.get(id);
  },

  async getAllRecordings(): Promise<Recording[]> {
    return await db.recordings.orderBy('createdAt').reverse().toArray();
  },

  async updateRecording(id: string, updates: Partial<Recording>): Promise<void> {
    await db.recordings.update(id, {
      ...updates,
      updatedAt: Date.now()
    });
  },

  async deleteRecording(id: string): Promise<void> {
    await db.recordings.delete(id);
  },

  async clearAllRecordings(): Promise<void> {
    await db.recordings.clear();
  }
};
