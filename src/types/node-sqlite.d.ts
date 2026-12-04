declare module "node:sqlite" {
  type SqlValue = string | number | bigint | null | Uint8Array;
  export class DatabaseSync {
    constructor(path: string);
    exec(sql: string): void;
    prepare(sql: string): {
      get(...parameters: SqlValue[]): unknown;
      all(...parameters: SqlValue[]): unknown[];
      run(...parameters: SqlValue[]): { changes: number | bigint; lastInsertRowid: number | bigint };
    };
    close(): void;
  }
}
