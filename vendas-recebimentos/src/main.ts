import { bootstrapApplication } from '@angular/platform-browser';
import { Capacitor } from '@capacitor/core';
import { defineCustomElements as jeepSqlite } from 'jeep-sqlite/loader';

import { AppComponent } from './app/app.component';
import { appConfig } from './app/app.config';

async function mountJeepSqlite(): Promise<void> {
  if (!document.querySelector('jeep-sqlite')) {
    const jeepEl = document.createElement('jeep-sqlite');
    jeepEl.autoSave = true;
    document.body.appendChild(jeepEl);
  }

  await customElements.whenDefined('jeep-sqlite');
}

async function startApp(): Promise<void> {
  if (Capacitor.getPlatform() === 'web') {
    jeepSqlite(window);

    if (document.readyState === 'loading') {
      await new Promise<void>((resolve) => {
        window.addEventListener('DOMContentLoaded', () => {
          mountJeepSqlite().then(resolve);
        });
      });
    } else {
      await mountJeepSqlite();
    }
  }

  await bootstrapApplication(AppComponent, appConfig);
}

startApp().catch((err) => console.error(err));
