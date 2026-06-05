import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { RecebimentoListPage } from './recebimento-list.page';

describe('RecebimentoListPage', () => {
  let component: RecebimentoListPage;
  let fixture: ComponentFixture<RecebimentoListPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RecebimentoListPage],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(RecebimentoListPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
