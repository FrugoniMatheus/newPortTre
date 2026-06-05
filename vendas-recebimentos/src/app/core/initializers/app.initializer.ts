import { InitService } from '../services/init.service';

export function initializeApp(initService: InitService): () => Promise<void> {
  return () => initService.initializeApp();
}
