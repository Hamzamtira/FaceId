import { Component, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FaceIdService } from './face-id.service';
import { LucideAngularModule, Camera, CameraOff, User, UserX } from 'lucide-angular';
import { WebcamImage, WebcamModule } from 'ngx-webcam';
import { Subject, Subscription, Observable } from 'rxjs';
import { trigger, state, style, transition, animate } from '@angular/animations';
interface IdentificationResult {
  face_detected: boolean;
  identity: string | null;
  score: number | null;
  message?: string;
}

@Component({
  selector: 'app-face-id-camera',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule, WebcamModule],
  templateUrl: './face-id-camera.html',
  styleUrls: ['./face-id-camera.css'],
  animations: [  // Add animations here
    trigger('fadeInOut', [
      transition(':enter', [
        style({ opacity: 0 }),
        animate('300ms ease-in', style({ opacity: 1 }))
      ]),
      transition(':leave', [
        animate('300ms ease-out', style({ opacity: 0 }))
      ])
    ]),
    trigger('scaleIn', [
      transition(':enter', [
        style({ transform: 'scale(0.5)', opacity: 0 }),
        animate('400ms cubic-bezier(0.68, -0.55, 0.265, 1.55)', 
                style({ transform: 'scale(1)', opacity: 1 }))
      ])
    ])
  ]
})



export class FaceIdCamera implements OnDestroy {

  // Camera state
  isCameraActive = false;
  isScanning = false;
  isProcessing = false;
  
  // Capture state
  lastImage: WebcamImage | null = null;
  capturedImageUrl: string | null = null;
  
  // Results
  identificationResult: IdentificationResult | null = null;
  error = '';
  successMessage = '';

  // Registration mode
  isRegistrationMode = false;
  registrationName = '';

  // Webcam configuration
  public allowCameraSwitch = false;  // Disable camera switching
  public videoOptions: MediaTrackConstraints = {
    width: { ideal: 640 },
    height: { ideal: 480 },
    facingMode: 'user'  // Force front camera
  };

  // Trigger for webcam snapshot
  private trigger = new Subject<void>();
  private subscriptions = new Subscription();

  // Icons
  readonly CameraIcon = Camera;
  readonly CameraOffIcon = CameraOff;
  readonly UserIcon = User;
  readonly UserXIcon = UserX;

  constructor(private faceService: FaceIdService) {}

  /**
   * Get trigger observable for webcam
   */
  get triggerObservable(): Observable<void> {
    return this.trigger.asObservable();
  }

  /**
   * Toggle camera on/off
   */
  toggleCamera() {
    console.log('🎥 Toggle camera:', !this.isCameraActive);
    
    this.error = '';
    this.successMessage = '';
    
    if (this.isCameraActive) {
      // Turn OFF camera
      this.isCameraActive = false;
      this.isScanning = false;
    } else {
      // Turn ON camera
      this.isCameraActive = true;
      this.lastImage = null;
      this.capturedImageUrl = null;
      this.identificationResult = null;
      
      // Start scanning animation after camera loads
      setTimeout(() => {
        if (this.isCameraActive) {
          this.isScanning = true;
          setTimeout(() => this.isScanning = false, 2000);
        }
      }, 1000);
    }
  }

  /**
   * Trigger image capture from webcam
   */
  captureImage() {
    console.log('📸 Capture image clicked');
    
    if (!this.isCameraActive) {
      this.error = 'Please activate the camera first';
      return;
    }
    
    this.error = '';
    this.successMessage = '';
    this.trigger.next();
  }

  /**
   * Handle captured image from webcam
   */
  handleImage(webcamImage: WebcamImage) {
    console.log('✅ Image captured successfully');
    this.lastImage = webcamImage;
    this.capturedImageUrl = webcamImage.imageAsDataUrl;
    
    // Turn off camera after capture
    this.isCameraActive = false;
    this.isScanning = false;
    
    // Auto-identify if not in registration mode
    if (!this.isRegistrationMode) {
      setTimeout(() => this.identifyFace(), 500);
    }
  }

  /**
   * Handle webcam initialization errors
   */
  handleInitError(error: any): void {
    console.error('❌ Camera initialization error:', error);
    this.isCameraActive = false;
    
    if (error?.mediaStreamError) {
      const err = error.mediaStreamError;
      const name = err.name || '';
      
      if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
        this.error = '🚫 Camera permission denied. Please allow camera access in your browser settings.';
      } else if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
        this.error = '📷 No camera found. Please connect a camera and refresh the page.';
      } else if (name === 'NotReadableError' || name === 'TrackStartError') {
        this.error = '⚠️ Camera is already in use. Please close other apps using the camera.';
      } else {
        this.error = `❌ Camera error: ${err.message || 'Unknown error'}`;
      }
    } else {
      this.error = '❌ Failed to initialize camera. Please refresh and try again.';
    }
  }

  /**
   * Send captured image to backend for identification
   */
identifyFace() {
  console.log('🔍 Identifying face...');
  
  if (!this.lastImage) {
    this.error = 'Please capture an image first';
    return;
  }

  this.isProcessing = true;
  this.error = '';
  this.successMessage = '';
  this.identificationResult = null;
  this.showWelcome = false;  // Reset welcome screen

  const imageBase64 = this.lastImage.imageAsDataUrl;

  const sub = this.faceService.identifyFace(imageBase64).subscribe({
    next: (result: IdentificationResult) => {
      console.log('✅ Identification result:', result);
      this.identificationResult = result;
      this.isProcessing = false;

      if (!result.face_detected) {
        this.error = '😞 No face detected. Please try again with better lighting.';
      } else if (result.identity) {
        // Show welcome animation
        this.welcomeName = result.identity;
        this.showWelcome = true;
        
        // Auto-hide after 3 seconds
        setTimeout(() => {
          this.showWelcome = false;
        }, 3000);
        
        this.successMessage = `🎉 Welcome back, ${result.identity}!`;
      } else {
        this.error = '❓ Face not recognized. Please register first.';
      }
    },
    error: (err) => {
      console.error('❌ Identification error:', err);
      this.error = err.error?.detail || '❌ Failed to identify face. Please try again.';
      this.isProcessing = false;
    }
  });

  this.subscriptions.add(sub);
}

  /**
   * Toggle registration mode
   */
  toggleRegistrationMode() {
    this.isRegistrationMode = !this.isRegistrationMode;
    this.registrationName = '';
    this.error = '';
    this.successMessage = '';
    this.identificationResult = null;
  }

  /**
   * Register a new face
   */
  registerFace() {
  console.log('📝 Registering face...');
  
  if (!this.lastImage) {
    this.error = 'Please capture an image first';
    return;
  }

  if (!this.registrationName.trim()) {
    this.error = 'Please enter a name';
    return;
  }

  this.isProcessing = true;
  this.error = '';
  this.successMessage = '';

  const imageBase64 = this.lastImage.imageAsDataUrl;
  
  // Debug logging
  console.log('👤 Name:', this.registrationName.trim());
  console.log('📷 Image length:', imageBase64.length);
  console.log('📷 Image preview:', imageBase64.substring(0, 50) + '...');

  const sub = this.faceService.registerFace(this.registrationName.trim(), imageBase64).subscribe({
    next: (response) => {
      console.log('✅ Registration successful:', response);
      this.successMessage = `✅ Successfully registered ${this.registrationName}!`;
      this.isProcessing = false;
      this.registrationName = '';
      
      setTimeout(() => {
        this.isRegistrationMode = false;
        this.successMessage = '';
        this.retakePhoto();
      }, 2000);
    },
    error: (err) => {
      console.error('❌ Registration error:', err);
      console.error('Error details:', {
        status: err.status,
        statusText: err.statusText,
        message: err.message,
        error: err.error
      });
      this.error = err.error?.detail || err.message || '❌ Failed to register. Please try again.';
      this.isProcessing = false;
    }
  });

  this.subscriptions.add(sub);
}
  /**
   * Retake photo
   */
  retakePhoto() {
    this.lastImage = null;
    this.capturedImageUrl = null;
    this.identificationResult = null;
    this.error = '';
    this.successMessage = '';
    this.isCameraActive = true;
  }

  ngOnDestroy() {
    this.trigger.complete();
    this.subscriptions.unsubscribe();
  }
    showWelcome = false;  // Add this
     welcomeName = ''; 
}