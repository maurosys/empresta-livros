import {ApplicationConfig, provideBrowserGlobalErrorListeners} from '@angular/core';
import {provideRouter, withHashLocation} from '@angular/router';
import {provideAnimationsAsync} from '@angular/platform-browser/animations/async';
import {providePrimeNG} from 'primeng/config';
import Aura from '@primeuix/themes/aura';

import {routes} from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withHashLocation()),
    provideAnimationsAsync(),
    providePrimeNG({
      license: 'eyJpZCI6IjVmNjRkNzA1LWI5YzktNDY0Yi04M2RiLTY3ZWUzNDU0ZDU1YiIsInByb2R1Y3QiOiJwcmltZXVpIiwidGllciI6ImNvbW11bml0eSIsInR5cGUiOiJkZXYiLCJpYXQiOjE3ODI3MzIyMjksImV4cCI6MTgxNDI2ODIyOX0.iHMH1wEaSKwAx3x6gxQzVigLzc_rNttvK4I-HzqFJNGs3bF1i_Yk9u_BbLwFvJHo6OZyYu7UmrWvq6R5tNzEBQ',
      theme: {
        preset: Aura,
        options: {
          darkModeSelector: '.my-app-dark'
        }
      }
    })
  ],
};
