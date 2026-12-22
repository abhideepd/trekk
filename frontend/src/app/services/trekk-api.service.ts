import { Injectable, inject, signal } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import {
  Booking,
  ChecklistItem,
  GearReview,
  GpxRoute,
  HikerProfile,
  OperatorWorkspacePayload,
  PlatformStats,
  ProfilePayload,
  TrailReport,
  Trek,
  TrekBatch,
  TrekDetailPayload,
} from '../models/trekk.models';

@Injectable({ providedIn: 'root' })
export class TrekkApiService {
  private readonly http = inject(HttpClient);
  private readonly base = '/api';

  // Reactive shared hiker summary for header badge & altitude gate checks
  readonly currentProfile = signal<HikerProfile | null>(null);
  readonly toast = signal<{ message: string; isError: boolean } | null>(null);
  private toastTimer?: ReturnType<typeof setTimeout>;

  showToast(message: string, isError = false): void {
    this.toast.set({ message, isError });
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => this.toast.set(null), 4200);
  }

  getStats(): Observable<PlatformStats> {
    return this.http.get<PlatformStats>(`${this.base}/meta/stats`);
  }

  getTreks(filters?: { corridor?: string; difficulty?: string; indieOnly?: boolean; q?: string }): Observable<Trek[]> {
    let params = new HttpParams();
    if (filters?.corridor && filters.corridor !== 'ALL') params = params.set('corridor', filters.corridor);
    if (filters?.difficulty && filters.difficulty !== 'ALL') params = params.set('difficulty', filters.difficulty);
    if (filters?.indieOnly) params = params.set('indieOnly', 'true');
    if (filters?.q?.trim()) params = params.set('q', filters.q.trim());
    return this.http.get<Trek[]>(`${this.base}/treks`, { params });
  }

  getTrekDetail(slug: string): Observable<TrekDetailPayload> {
    return this.http.get<TrekDetailPayload>(`${this.base}/treks/${encodeURIComponent(slug)}`);
  }

  createBooking(payload: {
    trekId: number;
    batchId: number;
    hikerName: string;
    hikerEmail: string;
    emergencyContact: string;
    travelers: number;
    waiverSigned: boolean;
  }): Observable<Booking> {
    return this.http.post<Booking>(`${this.base}/bookings`, payload);
  }

  cancelBooking(id: number, reason: string): Observable<Booking> {
    return this.http.post<Booking>(`${this.base}/bookings/${id}/cancel`, { reason });
  }

  completeBooking(id: number): Observable<{ booking: Booking; profile: HikerProfile }> {
    return this.http.post<{ booking: Booking; profile: HikerProfile }>(`${this.base}/bookings/${id}/complete`, {}).pipe(
      tap((res) => {
        if (res.profile && res.profile.id) {
          this.currentProfile.set(res.profile);
        }
      })
    );
  }

  getReports(): Observable<TrailReport[]> {
    return this.http.get<TrailReport[]>(`${this.base}/community/reports`);
  }

  createReport(payload: {
    trekId: number;
    authorName: string;
    category: string;
    severity: string;
    kmMarker: string;
    summary: string;
  }): Observable<TrailReport> {
    return this.http.post<TrailReport>(`${this.base}/community/reports`, payload);
  }

  upvoteReport(id: number): Observable<TrailReport> {
    return this.http.post<TrailReport>(`${this.base}/community/reports/${id}/upvote`, {});
  }

  getGpxRoutes(): Observable<GpxRoute[]> {
    return this.http.get<GpxRoute[]>(`${this.base}/community/gpx`);
  }

  createGpxRoute(payload: {
    trekId: number;
    title: string;
    authorName: string;
    distanceKm: number;
    elevationGainM: number;
    gpxTag: string;
    notes: string;
  }): Observable<GpxRoute> {
    return this.http.post<GpxRoute>(`${this.base}/community/gpx`, payload);
  }

  downloadGpx(id: number): Observable<GpxRoute> {
    return this.http.post<GpxRoute>(`${this.base}/community/gpx/${id}/download`, {});
  }

  getGearReviews(): Observable<GearReview[]> {
    return this.http.get<GearReview[]>(`${this.base}/community/gear-reviews`);
  }

  createGearReview(payload: {
    trekId: number;
    authorName: string;
    gearName: string;
    category: string;
    rating: number;
    conditionsTested: string;
    verdict: string;
  }): Observable<GearReview> {
    return this.http.post<GearReview>(`${this.base}/community/gear-reviews`, payload);
  }

  getProfile(): Observable<ProfilePayload> {
    return this.http.get<ProfilePayload>(`${this.base}/profile`).pipe(
      tap((res) => this.currentProfile.set(res.profile))
    );
  }

  updateProfile(payload: {
    displayName: string;
    homeBase: string;
    bloodGroup: string;
    emergencyContact: string;
  }): Observable<HikerProfile> {
    return this.http.patch<HikerProfile>(`${this.base}/profile`, payload).pipe(
      tap((p) => this.currentProfile.set(p))
    );
  }

  addChecklistItem(payload: { label: string; category: string; weightGrams: number }): Observable<ChecklistItem> {
    return this.http.post<ChecklistItem>(`${this.base}/profile/checklist`, payload);
  }

  toggleChecklistItem(id: number): Observable<ChecklistItem> {
    return this.http.patch<ChecklistItem>(`${this.base}/profile/checklist/${id}/toggle`, {});
  }

  deleteChecklistItem(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/profile/checklist/${id}`);
  }

  getOperatorWorkspace(): Observable<OperatorWorkspacePayload> {
    return this.http.get<OperatorWorkspacePayload>(`${this.base}/operators/workspace`);
  }

  createBatch(payload: {
    trekId: number;
    startDate: string;
    endDate: string;
    maxSeats: number;
    priceInr: number;
    leadGuide: string;
    alertMessage: string;
  }): Observable<TrekBatch> {
    return this.http.post<TrekBatch>(`${this.base}/operators/batches`, payload);
  }

  updateBatchAlert(id: number, weatherStatus: string, alertMessage: string): Observable<TrekBatch> {
    return this.http.patch<TrekBatch>(`${this.base}/operators/batches/${id}/alert`, { weatherStatus, alertMessage });
  }
}

export function formatInr(amount: number): string {
  return '₹' + new Intl.NumberFormat('en-IN').format(Math.round(amount));
}

export function formatCorridor(corridor: string): string {
  switch (corridor) {
    case 'WESTERN_GHATS': return 'Western Ghats';
    case 'UTTARAKHAND': return 'Uttarakhand';
    case 'HIMACHAL': return 'Himachal';
    case 'INTERNATIONAL': return 'International';
    default: return corridor;
  }
}

