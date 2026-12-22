import { Routes } from '@angular/router';
import { DiscoverComponent } from './pages/discover/discover.component';
import { TrekDetailComponent } from './pages/trek-detail/trek-detail.component';
import { CommunityComponent } from './pages/community/community.component';
import { LibraryComponent } from './pages/library/library.component';
import { OperatorOsComponent } from './pages/operator-os/operator-os.component';
import { TrustPolicyComponent } from './pages/trust-policy/trust-policy.component';

export const routes: Routes = [
  { path: '', component: DiscoverComponent, title: 'Discover Expeditions · Trekk' },
  { path: 'trek/:slug', component: TrekDetailComponent, title: 'Expedition Details · Trekk' },
  { path: 'community', component: CommunityComponent, title: 'Trail Community & GPX Workshop · Trekk' },
  { path: 'library', component: LibraryComponent, title: 'Hiker Logbook & Library · Trekk' },
  { path: 'guide-os', component: OperatorOsComponent, title: 'Guide OS (Steamworks) · Trekk' },
  { path: 'trust', component: TrustPolicyComponent, title: 'Trust, Escrow & Refund Policy · Trekk' },
  { path: '**', redirectTo: '' },
];

