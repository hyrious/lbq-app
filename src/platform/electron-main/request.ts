import { net } from 'electron';
import { IRequestService, type IRequestOptions, type IRequestResult } from '../common/request.ts';
import { registerMainService } from './ipc.ts';

const forbiddenRequestHeaders = new Set([
	'content-length',
	'cookie',
	'cookie2',
	'host',
	'keep-alive',
	'set-cookie',
	'te',
	'trailer',
	'transfer-encoding',
	'upgrade',
]);

class RequestService implements IRequestService {
	async request(options: IRequestOptions): Promise<IRequestResult> {
		const url = new URL(options.url);
		if (url.protocol != 'http:' && url.protocol != 'https:') {
			throw new Error('网络请求仅支持 http 或 https 地址。');
		}

		const timeout = options.timeout;
		if (timeout != null && !(Number.isFinite(timeout) && timeout > 0)) {
			throw new Error('请求超时时间必须为正数。');
		}

		const body = typeof options.body == 'string' || options.body == null
			? options.body
			: new Uint8Array(options.body);
		const response = await net.fetch(url.href, {
			method: options.method,
			headers: sanitizeHeaders(options.headers),
			body,
			signal: timeout != null ? AbortSignal.timeout(timeout) : undefined,
			bypassCustomProtocolHandlers: true
		});

		return {
			status: response.status,
			statusText: response.statusText,
			headers: Object.fromEntries(response.headers),
			body: await response.bytes()
		};
	}
}

function sanitizeHeaders(headers: IRequestOptions['headers']): Record<string, string> | undefined {
	if (!headers) return undefined;
	const result: Record<string, string> = {};
	for (const [name, value] of Object.entries(headers)) {
		if (!forbiddenRequestHeaders.has(name.toLowerCase())) {
			result[name] = value;
		}
	}
	return result;
}

registerMainService(IRequestService, RequestService);
