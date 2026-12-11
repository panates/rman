import { Service } from '../core/classes/service.js';

/**
 * A placeholder service with no behaviour of its own. Reach it with `app.getService('config')`.
 */
export class ConfigService extends Service {}

declare module '../core/classes/service.js' {
  interface ServiceMap {
    /** The `config` service. It has no methods of its own yet. */
    config: ConfigService;
  }
}
