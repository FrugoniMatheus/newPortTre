import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { VendaDetalhePage } from './venda-detalhe.page';

describe('VendaDetalhePage', () => {
  let component: VendaDetalhePage;
  let fixture: ComponentFixture<VendaDetalhePage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VendaDetalhePage],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(VendaDetalhePage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
