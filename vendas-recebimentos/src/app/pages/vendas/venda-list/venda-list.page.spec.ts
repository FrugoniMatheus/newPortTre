import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { VendaListPage } from './venda-list.page';

describe('VendaListPage', () => {
  let component: VendaListPage;
  let fixture: ComponentFixture<VendaListPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VendaListPage],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(VendaListPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
