import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { VendasNaoConcluidasPage } from './vendas-nao-concluidas.page';

describe('VendasNaoConcluidasPage', () => {
  let component: VendasNaoConcluidasPage;
  let fixture: ComponentFixture<VendasNaoConcluidasPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VendasNaoConcluidasPage],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(VendasNaoConcluidasPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
