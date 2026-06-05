import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { ContasReceberPage } from './contas-receber.page';

describe('ContasReceberPage', () => {
  let component: ContasReceberPage;
  let fixture: ComponentFixture<ContasReceberPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ContasReceberPage],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(ContasReceberPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
