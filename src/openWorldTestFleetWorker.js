import {createOpenWorldFleetWorkerRuntime} from './openWorldFleetWorkerRuntime.js?v=qa-traction-demand-telemetry-1';

const runtime=createOpenWorldFleetWorkerRuntime(message=>self.postMessage(message));
self.addEventListener('message',event=>runtime.handleMessage(event.data));
