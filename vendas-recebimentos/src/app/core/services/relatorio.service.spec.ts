import { TestBed } from '@angular/core/testing';

import { RecebimentoSituacao } from '../enums/recebimento-situacao.enum';
import { VendaStatus } from '../enums/venda-status.enum';
import { DatabaseService } from './database.service';
import { RelatorioService } from './relatorio.service';

describe('RelatorioService', () => {
  let service: RelatorioService;
  let databaseService: jasmine.SpyObj<DatabaseService>;

  beforeEach(() => {
    databaseService = jasmine.createSpyObj('DatabaseService', ['select']);

    TestBed.configureTestingModule({
      providers: [
        RelatorioService,
        { provide: DatabaseService, useValue: databaseService },
      ],
    });

    service = TestBed.inject(RelatorioService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('getVendasMes should return zero totals when no sales', async () => {
    databaseService.select.and.returnValue(
      Promise.resolve([{ quantidade_vendas: 0, valor_total: null }])
    );

    const result = await service.getVendasMes(6, 2026);

    expect(result.quantidadeVendas).toBe(0);
    expect(result.valorTotal).toBe(0);
  });

  it('getValoresPendentes should calculate totals', async () => {
    databaseService.select.and.returnValues(
      Promise.resolve([{ total: 100 }]),
      Promise.resolve([{ total: 250 }])
    );

    const result = await service.getValoresPendentes();

    expect(result.totalPendente).toBe(100);
    expect(result.totalRecebido).toBe(250);
    expect(result.saldoAberto).toBe(100);
  });

  it('getProdutosFaltantes should compute reposicao', async () => {
    databaseService.select.and.returnValue(
      Promise.resolve([
        {
          id: 1,
          nome: 'Produto A',
          quantidade_estoque: 2,
          estoque_minimo: 10,
        },
      ])
    );

    const result = await service.getProdutosFaltantes();

    expect(result.length).toBe(1);
    expect(result[0].quantidadeReposicao).toBe(8);
  });

  it('getVendasNaoConcluidas should query open and cancelled sales', async () => {
    databaseService.select.and.returnValue(Promise.resolve([]));

    await service.getVendasNaoConcluidas();

    expect(databaseService.select).toHaveBeenCalledWith(
      jasmine.any(String),
      [VendaStatus.ABERTA, VendaStatus.CANCELADA]
    );
  });
});
