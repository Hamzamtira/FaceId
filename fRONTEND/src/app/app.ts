import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import {FaceIdCamera} from './face-id-camera/face-id-camera'

@Component({
  selector: 'app-root',
   imports: [FaceIdCamera],
  template: '<app-face-id-camera></app-face-id-camera>',
  styleUrl: './app.css'
})
export class App {
    result: any = null;

  handleFaceResult(event: any) {
    console.log("Face ID Result:", event);
    this.result = event;
  }

  handleError(msg: string) {
    alert("Face ID Error: " + msg);
  }
}
