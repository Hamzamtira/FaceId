import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FaceIdCameraComponent} from './face-id-camera';

describe('FaceIdCamera', () => {
  let component: FaceIdCameraComponent;
  let fixture: ComponentFixture<FaceIdCameraComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FaceIdCameraComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FaceIdCameraComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
