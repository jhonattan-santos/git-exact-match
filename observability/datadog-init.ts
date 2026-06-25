import { datadogRum } from '@datadog/browser-rum';
import { reactPlugin } from '@datadog/browser-rum-react';
const env = import.meta.env.DEV ? 'development' : 'prod';


datadogRum.init({
    applicationId: '919c8f70-65ff-4be6-a631-40c5901ba8f8',
    clientToken: 'pub7ddcf522fb096592c4c7bbb26d8cc895',
    site: 'datadoghq.com',
    service: '<SERVICE_NAME>',
    env: env,
    version: '1.0.0',
    sessionSampleRate: 100,			// capture 100% of sessions
    sessionReplaySampleRate: 20,	// capture 20% of sessions with replay
    trackResources: true,			// Enable Resource tracking
    trackUserInteractions: true,	// Enable Action tracking
    trackLongTasks: true,			// Enable Long Tasks tracking
    plugins: [reactPlugin({ router: false })],
});
