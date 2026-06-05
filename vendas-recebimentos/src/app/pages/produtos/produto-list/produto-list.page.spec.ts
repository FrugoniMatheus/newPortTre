import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { ProdutoListPage } from './produto-list.page';

describe('ProdutoListPage', () => {
  let component: ProdutoListPage;
  let fixture: ComponentFixture<ProdutoListPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProdutoListPage],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(ProdutoListPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
