import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { ProdutosProximosFimPage } from './produtos-proximos-fim.page';

describe('ProdutosProximosFimPage', () => {
  let component: ProdutosProximosFimPage;
  let fixture: ComponentFixture<ProdutosProximosFimPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProdutosProximosFimPage],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(ProdutosProximosFimPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
