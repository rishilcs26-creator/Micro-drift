import {createOpenWorldFleetWorkerRuntime} from './openWorldFleetWorkerRuntime.js?v=qa-worker-throughput-rtt-3';

const runtime=createOpenWorldFleetWorkerRuntime(message=>self.postMessage(message));
self.addEventListener('message',event=>runtime.handleMessage(event.data));
