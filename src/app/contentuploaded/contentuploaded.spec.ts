import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Contentuploaded } from './contentuploaded';

describe('Contentuploaded', () => {
  let component: Contentuploaded;
  let fixture: ComponentFixture<Contentuploaded>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Contentuploaded]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Contentuploaded);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
