import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, map } from 'rxjs';
import { DB_URL } from '../config';
import { Enrollment } from '../models';

/** HTTP requests of the enrollments (Lab 8: HttpClient + Firebase Realtime Database REST API). */
@Injectable({ providedIn: 'root' })
export class EnrollmentService {
  // Firebase Realtime Database URL
  baseURL = DB_URL;

  // Http Options
  httpOptions = {
    headers: new HttpHeaders({ 'Content-Type': 'application/json' }),
  };

  constructor(private http: HttpClient) {}

  // HttpClient API get() method => Fetch the enrollments list
  getAll(): Observable<Enrollment[]> {
    return this.http.get<any>(this.baseURL + '/enrollments.json').pipe(
      // Firebase returns an object { id: {...}, id: {...} }, so we use the map operator (Lab 6) to make it an array
      map((data) => (data ? Object.keys(data).map((id) => ({ ...data[id], id })) : []))
    );
  }

  // HttpClient API post() method => Create. Firebase returns the generated id as { name: 'id' }
  add(item: Enrollment): Observable<any> {
    return this.http.post<any>(this.baseURL + '/enrollments.json', JSON.stringify(item), this.httpOptions);
  }

  // HttpClient API put() method => Update
  update(item: Enrollment): Observable<any> {
    return this.http.put<any>(this.baseURL + '/enrollments/' + item.id + '.json', JSON.stringify(item), this.httpOptions);
  }

  // HttpClient API delete() method => Delete
  remove(id: string): Observable<any> {
    return this.http.delete<any>(this.baseURL + '/enrollments/' + id + '.json', this.httpOptions);
  }
}
