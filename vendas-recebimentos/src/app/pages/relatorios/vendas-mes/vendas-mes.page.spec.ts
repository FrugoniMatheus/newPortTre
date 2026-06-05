import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { VendasMesPage } from './vendas-mes.page';

describe('VendasMesPage', () => {
  let component: VendasMesPage;
  let fixture: ComponentFixture<VendasMesPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VendasMesPage],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(VendasMesPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
