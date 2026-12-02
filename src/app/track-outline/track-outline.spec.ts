import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TrackOutline } from './track-outline';

describe('TrackOutline', () => {
  let component: TrackOutline;
  let fixture: ComponentFixture<TrackOutline>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TrackOutline],
    }).compileComponents();

    fixture = TestBed.createComponent(TrackOutline);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
