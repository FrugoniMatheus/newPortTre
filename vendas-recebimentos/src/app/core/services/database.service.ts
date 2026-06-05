import { Injectable } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import {
  CapacitorSQLite,
  SQLiteConnection,
  SQLiteDBConnection,
} from '@capacitor-community/sqlite';

import { DATABASE_DDL, DATABASE_NAME } from '../constants/database.schema';

@Injectable({
  providedIn: 'root',
})
export class DatabaseService {
  private sqliteConnection = new SQLiteConnection(CapacitorSQLite);
  private db: SQLiteDBConnection | null = null;
  private initialized = false;

  async initializeDatabase(): Promise<void> {
    if (this.initialized) {
      return;
    }

    try {
      if (Capacitor.getPlatform() === 'web') {
        await customElements.whenDefined('jeep-sqlite');
        await this.sqliteConnection.initWebStore();
      }

      const consistency =
        await this.sqliteConnection.checkConnectionsConsistency();
      const connection = await this.sqliteConnection.isConnection(
        DATABASE_NAME,
        false
      );

      if (consistency.result && connection.result) {
        this.db = await this.sqliteConnection.retrieveConnection(
          DATABASE_NAME,
          false
        );
      } else {
        this.db = await this.sqliteConnection.createConnection(
          DATABASE_NAME,
          false,
          'no-encryption',
          1,
          false
        );
      }

      await this.db.open();
      await this.db.execute(DATABASE_DDL);
      await this.persistWebStore();

      this.initialized = true;
    } catch (error) {
      console.error('DatabaseService.initializeDatabase:', error);
      throw error;
    }
  }

  async runSql(
    sql: string,
    params: (string | number | null)[] = []
  ): Promise<number> {
    await this.ensureReady();

    const result = await this.db!.run(sql, params, true, 'lastId', true);
    await this.persistWebStore();

    const changes = result.changes as { lastId?: number } | undefined;
    return changes?.lastId ?? 0;
  }

  async executeSql(
    sql: string,
    params: (string | number | null)[] = []
  ): Promise<void> {
    await this.ensureReady();

    if (params.length > 0) {
      await this.db!.run(sql, params);
    } else {
      await this.db!.execute(sql);
    }

    await this.persistWebStore();
  }

  async select<T>(
    sql: string,
    params: (string | number | null)[] = []
  ): Promise<T[]> {
    await this.ensureReady();
    const result = await this.db!.query(sql, params);
    return (result.values ?? []) as T[];
  }

  isInitialized(): boolean {
    return this.initialized;
  }

  private async ensureReady(): Promise<void> {
    if (!this.initialized || !this.db) {
      throw new Error('DatabaseService não foi inicializado.');
    }
  }

  private async persistWebStore(): Promise<void> {
    if (Capacitor.getPlatform() === 'web') {
      await this.sqliteConnection.saveToStore(DATABASE_NAME);
    }
  }
}
