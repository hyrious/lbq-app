import { IRequestService } from '../common/request.ts';
import { registerRemoteService } from './ipc.ts';

registerRemoteService(IRequestService);
