import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router, NavigationEnd } from '@angular/router';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { map, catchError, filter, finalize, shareReplay } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { CommonService } from '../../services/common.service';
import { getScreenId } from '../config/screen-ids.config';

export interface ActionPermission {
  Key: string;
  Value: string | number;
  Label?: string;
  JsonLabel?: string;
}

export interface ScreenPermissionState {
  screenId: number | null;
  menuName?: string;
  permissions: Record<string, boolean>;
  actions: ActionPermission[];
  loading: boolean;
  error?: string | null;
}

@Injectable({
  providedIn: 'root'
})
export class PagePermissionService {
  private http = inject(HttpClient);
  private commonService = inject(CommonService);
  private router = inject(Router);

  // Active screen permission state
  private currentStateSubject = new BehaviorSubject<ScreenPermissionState>({
    screenId: null,
    permissions: {},
    actions: [],
    loading: false,
    error: null
  });

  public readonly state$ = this.currentStateSubject.asObservable();
  public readonly permissions$ = this.currentStateSubject.pipe(
    map(state => state.permissions)
  );

  // Deduplicates concurrent calls for the same (user, screenId) during a single navigation only (not cached after completion)
  private inFlightKey: string | null = null;
  private inFlight$: Observable<Record<string, boolean>> | null = null;

  constructor() {
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd)
    ).subscribe((event: NavigationEnd) => {
      const url = event.urlAfterRedirects || event.url;
      const screenId = getScreenId(url);
      if (screenId) {
        this.loadPagePermissions(screenId).subscribe();
      }
    });
  }

  /**
   * Load permissions directly from API (TypeId: 111) for a given screenId or URL/route string.
   * No cross-navigation cache is retained so user/role changes always reflect immediately.
   */
  loadPagePermissions(screenIdOrUrl?: number | string, forceRefresh = false): Observable<Record<string, boolean>> {
    let resolvedScreenId: number | null = null;

    if (typeof screenIdOrUrl === 'number') {
      resolvedScreenId = screenIdOrUrl;
    } else if (typeof screenIdOrUrl === 'string') {
      resolvedScreenId = getScreenId(screenIdOrUrl);
    } else {
      resolvedScreenId = getScreenId(this.router.url);
    }

    if (!resolvedScreenId) {
      console.warn(`[PagePermissionService] No screen ID found for '${screenIdOrUrl || this.router.url}'`);
      const emptyState: ScreenPermissionState = {
        screenId: null,
        permissions: {},
        actions: [],
        loading: false,
        error: 'Screen ID not found'
      };
      this.currentStateSubject.next(emptyState);
      return of({});
    }

    const user = this.commonService.getCurrentUser();
    const requestKey = `${user?.userId || 0}:${resolvedScreenId}`;

    if (!forceRefresh && this.inFlight$ && this.inFlightKey === requestKey) {
      return this.inFlight$;
    }

    // Clear previous screen permissions immediately while fetching fresh permissions
    this.currentStateSubject.next({
      screenId: resolvedScreenId,
      menuName: '',
      permissions: {},
      actions: [],
      loading: true,
      error: null
    });

    const payload = {
      TypeId: 111,
      filterId: resolvedScreenId,
      filterText: '',
      filterText1: '',
      userId: Number(user?.userId) || 1,
      ClientId: user?.clientId || '74BB6922',
      companyId: Number(user?.companyId) || 1
    };

    const url = `${environment.apiurl}api/Masters/_getMasters`;
    const headers = this.commonService.updateHeaders ? this.commonService.updateHeaders() : undefined;

    const req$ = this.http.post<any>(url, payload, { headers }).pipe(
      map(res => {
        const row = res?.objResult?.table?.[0] || res?.data?.[0];
        const rawActions: any = row?.actions;
        let actionList: ActionPermission[] = [];

        if (typeof rawActions === 'string') {
          try {
            actionList = JSON.parse(rawActions);
          } catch (e) {
            console.error('[PagePermissionService] Error parsing actions JSON:', e, rawActions);
          }
        } else if (Array.isArray(rawActions)) {
          actionList = rawActions;
        }

        const permMap: Record<string, boolean> = {};

        if (Array.isArray(actionList)) {
          for (const item of actionList) {
            if (item?.Key) {
              const isAllowed = String(item.Value) === '1' || Number(item.Value) === 1;
              // Exact key (e.g. 'AddTenant')
              permMap[item.Key] = isAllowed;
              // Lowercase key (e.g. 'addtenant')
              permMap[item.Key.toLowerCase()] = isAllowed;
            }
          }
        }

        const newState: ScreenPermissionState = {
          screenId: resolvedScreenId,
          menuName: row?.menuName || '',
          permissions: permMap,
          actions: actionList,
          loading: false,
          error: null
        };

        this.currentStateSubject.next(newState);
        return permMap;
      }),
      catchError(err => {
        console.error('[PagePermissionService] Failed to load permissions for screen', resolvedScreenId, err);
        const errorState: ScreenPermissionState = {
          screenId: resolvedScreenId,
          permissions: {},
          actions: [],
          loading: false,
          error: err?.message || 'Error loading permissions'
        };
        this.currentStateSubject.next(errorState);
        return of({});
      }),
      finalize(() => {
        if (this.inFlightKey === requestKey) {
          this.inFlightKey = null;
          this.inFlight$ = null;
        }
      }),
      shareReplay(1)
    );

    this.inFlightKey = requestKey;
    this.inFlight$ = req$;
    return req$;
  }

  /**
   * Synchronously checks if an action is permitted on the current screen (or specific screenId).
   * Checks exact key, lowercase key, and semantic keyword matching.
   */
  hasPermission(actionKey: string | string[], screenId?: number): boolean {
    if (!actionKey) return true;

    const state = this.currentStateSubject.value;
    if (screenId !== undefined && state.screenId !== null && state.screenId !== screenId) {
      return false;
    }

    const targetPermissions = state.permissions;
    if (!targetPermissions || Object.keys(targetPermissions).length === 0) {
      return false;
    }

    const keysToCheck = (Array.isArray(actionKey) ? actionKey : [actionKey]).filter(Boolean);
    if (keysToCheck.length === 0) return true;

    // Pass 1: Exact / lowercase key matches take precedence over loose keyword fallbacks
    let foundExactKey = false;
    for (const key of keysToCheck) {
      if (targetPermissions[key] !== undefined) {
        foundExactKey = true;
        if (targetPermissions[key]) return true;
      } else {
        const lowerKey = key.toLowerCase();
        if (targetPermissions[lowerKey] !== undefined) {
          foundExactKey = true;
          if (targetPermissions[lowerKey]) return true;
        }
      }
    }
    if (foundExactKey) {
      return false;
    }

    // Pass 2: Semantic keyword match (e.g. 'export' matches 'ExportLease')
    return keysToCheck.some(key => this.checkSemanticPermission(key, targetPermissions));
  }

  /**
   * Checks permission ONLY if at least one matching action key exists in the loaded screen's
   * TypeId 111 actions. Returns false while still loading so buttons do not flicker.
   */
  hasPermissionIfDefined(actionKey: string | string[], screenId?: number): boolean {
    if (!actionKey) return true;

    const state = this.currentStateSubject.value;
    if (state.loading) {
      return false;
    }
    if (screenId !== undefined && state.screenId !== null && state.screenId !== screenId) {
      return false;
    }

    const targetPermissions = state.permissions;
    if (!targetPermissions || Object.keys(targetPermissions).length === 0) {
      return true;
    }

    const keysToCheck = (Array.isArray(actionKey) ? actionKey : [actionKey]).filter(Boolean);
    const allPermKeys = Object.keys(targetPermissions);
    const hasConfiguredKey = keysToCheck.some(key => {
      const lk = key.toLowerCase();
      return targetPermissions[key] !== undefined ||
        targetPermissions[lk] !== undefined ||
        allPermKeys.some(pk => pk.toLowerCase().includes(lk));
    });

    return hasConfiguredKey ? this.hasPermission(keysToCheck, screenId) : true;
  }

  private checkSemanticPermission(key: string, permissions: Record<string, boolean>): boolean {
    if (!key) return true;
    const lowerKey = key.toLowerCase();

    const matchingKey = Object.keys(permissions).find(k => {
      const lk = k.toLowerCase();
      return lk === lowerKey || lk.includes(lowerKey);
    });

    return matchingKey !== undefined ? permissions[matchingKey] : false;
  }

  /**
   * Get all actions returned for the current screen
   */
  getActions(screenId?: number): ActionPermission[] {
    const state = this.currentStateSubject.value;
    if (screenId !== undefined && state.screenId !== screenId) {
      return [];
    }
    return state.actions;
  }

  /**
   * Convenience helpers
   */
  canAdd(screenId?: number): boolean {
    return this.hasPermission(['add', 'create', 'new'], screenId);
  }

  canEdit(screenId?: number): boolean {
    return this.hasPermission(['edit', 'update'], screenId);
  }

  canDelete(screenId?: number): boolean {
    return this.hasPermission(['delete', 'remove'], screenId);
  }

  canExport(screenId?: number): boolean {
    return this.hasPermission(['export', 'download'], screenId);
  }

  canImport(screenId?: number): boolean {
    return this.hasPermission(['import', 'upload'], screenId);
  }

  /**
   * Reset active permission state (e.g. on logout or company switch)
   */
  clearCache(): void {
    this.inFlightKey = null;
    this.inFlight$ = null;
    this.currentStateSubject.next({
      screenId: null,
      permissions: {},
      actions: [],
      loading: false,
      error: null
    });
  }
}
