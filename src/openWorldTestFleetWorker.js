import {createOpenWorldFleetWorkerRuntime} from './openWorldFleetWorkerRuntime.js';

const runtime=createOpenWorldFleetWorkerRuntime(message=>self.postMessage(message));
self.addEventListener('message',event=>runtime.handleMessage(event.data));
