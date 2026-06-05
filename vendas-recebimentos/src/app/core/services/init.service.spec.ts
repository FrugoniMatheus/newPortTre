import { TestBed } from '@angular/core/testing';

import { SituacaoRegistro } from '../enums/situacao-registro.enum';
import { DatabaseService } from './database.service';
import { InitService } from './init.service';

describe('InitService', () => {
  let service: InitService;
  let databaseService: jasmine.SpyObj<DatabaseService>;

  beforeEach(() => {
    databaseService = jasmine.createSpyObj('DatabaseService', [
      'initializeDatabase',
      'select',
      'executeSql',
    ]);

    TestBed.configureTestingModule({
      providers: [
        InitService,
        { provide: DatabaseService, useValue: databaseService },
      ],
    });

    service = TestBed.inject(InitService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should not create admin when users already exist', async () => {
    databaseService.initializeDatabase.and.returnValue(Promise.resolve());
    databaseService.select.and.returnValue(Promise.resolve([{ total: 1 }]));

    await service.initializeApp();

    expect(databaseService.executeSql).not.toHaveBeenCalled();
  });

  it('should create admin when users table is empty', async () => {
    databaseService.initializeDatabase.and.returnValue(Promise.resolve());
    databaseService.select.and.returnValue(Promise.resolve([{ total: 0 }]));
    databaseService.executeSql.and.returnValue(Promise.resolve());

    await service.initializeApp();

    expect(databaseService.executeSql).toHaveBeenCalledWith(
      jasmine.stringContaining('INSERT INTO usuarios'),
      ['Administrador', 'admin', 'admin', SituacaoRegistro.ATIVO]
    );
  });
});
