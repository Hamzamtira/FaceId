import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class FaceIdService {

  private API_URL = 'http://localhost:8000/api/face';

  constructor(private http: HttpClient) { }

  // Register a face
  registerFace(name: string, imageBase64: string): Observable<any> {
    return this.http.post<any>(`${this.API_URL}/register`, { name, image_base64: imageBase64 });
  }

  // Identify a face
  identifyFace(imageBase64: string): Observable<any> {
    return this.http.post<any>(`${this.API_URL}/identify`, { image_base64: imageBase64 });
  }

  // Estimate age
  estimateAge(imageBase64: string): Observable<any> {
    return this.http.post<any>(`${this.API_URL}/age`, { image_base64: imageBase64 });
  }

  // List all users
  listUsers(): Observable<any> {
    return this.http.get<any>(`${this.API_URL}/users`);
  }

  // Delete a user
  deleteUser(name: string): Observable<any> {
    return this.http.delete<any>(`${this.API_URL}/user/${name}`);
  }
}
