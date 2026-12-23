import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, map } from 'rxjs';
import { DB_URL } from '../config';
import { Submission } from '../models';

/** HTTP requests of the submissions (Lab 8: HttpClient + Firebase Realtime Database REST API). */
@Injectable({ providedIn: 'root' })
export class SubmissionService {
  // Firebase Realtime Database URL
  baseURL = DB_URL;

  // Http Options
  httpOptions = {
    headers: new HttpHeaders({ 'Content-Type': 'application/json' }),
  };

  constructor(private http: HttpClient) {}

  // HttpClient API get() method => Fetch the submissions list
  getAll(): Observable<Submission[]> {
    return this.http.get<any>(this.baseURL + '/submissions.json').pipe(
      // Firebase returns an object { id: {...}, id: {...} }, so we use the map operator (Lab 6) to make it an array
      map((data) => (data ? Object.keys(data).map((id) => ({ ...data[id], id })) : []))
    );
  }

  // HttpClient API post() method => Create. Firebase returns the generated id as { name: 'id' }
  add(item: Submission): Observable<any> {
    return this.http.post<any>(this.baseURL + '/submissions.json', JSON.stringify(item), this.httpOptions);
  }

  // HttpClient API put() method => Update
  update(item: Submission): Observable<any> {
    return this.http.put<any>(this.baseURL + '/submissions/' + item.id + '.json', JSON.stringify(item), this.httpOptions);
  }

  // HttpClient API delete() method => Delete
  remove(id: string): Observable<any> {
    return this.http.delete<any>(this.baseURL + '/submissions/' + id + '.json', this.httpOptions);
  }
}
