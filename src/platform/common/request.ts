import { createServiceIdentifier } from './instantiation.ts';

export const IRequestService = createServiceIdentifier<IRequestService>('requestService');

export interface IRequestOptions {
	readonly url: string;
	readonly method?: string;
	readonly headers?: Readonly<Record<string, string>>;
	readonly body?: string | Uint8Array;
	/** Timeout in milliseconds. */
	readonly timeout?: number;
}

export interface IRequestResult {
	readonly status: number;
	readonly statusText: string;
	readonly headers: Readonly<Record<string, string>>;
	readonly body: Uint8Array;
}

export interface IRequestService {
	request(options: IRequestOptions): Promise<IRequestResult>;
}

export async function requestText(service: IRequestService, options: IRequestOptions): Promise<string> {
	const result = await service.request(options);
	const text = new TextDecoder().decode(result.body);
	if (200 <= result.status && result.status < 300) return text;
	throw new Error(`HTTP ${result.status}${result.statusText ? ` ${result.statusText}` : ''}`);
}

export async function requestJson<T = unknown>(service: IRequestService, options: IRequestOptions): Promise<T> {
	return JSON.parse(await requestText(service, options)) as T;
}
