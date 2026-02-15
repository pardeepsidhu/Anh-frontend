// src/app/utils/fetch.api.ts
import { Injectable } from '@angular/core';
import { environment } from './env';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private baseUrl = environment.apiUrl;

  constructor() {}

  async request<T>(
    endpoint: string,
    method: 'GET' | 'POST' | 'PUT' | 'DELETE' = 'GET',
    options?: { body?: any; headers?: Record<string, string> }
  ): Promise<T> {
    let token = localStorage.getItem('user');
    if (token) token = JSON.parse(token).token;

    const isFormData = options?.body instanceof FormData;

    const headers: Record<string, string> = {
      ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
      ...(token ? { authorization: `bereer ${token}` } : {}),
      ...(options?.headers || {})
    };

    const config: RequestInit = {
      method,
      headers,
      body: method !== 'GET'
        ? (isFormData ? options?.body : JSON.stringify(options?.body))
        : undefined
    };

    const response = await fetch(`${this.baseUrl}/${endpoint}`, config);
    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || 'Request failed');
    }

    return result as T;
  }
}
