import '../../platform/browser/keybinding.ts';
import '../../platform/browser/storage.ts';
import '../../platform/electron-browser/appData.ts';
import '../../platform/electron-browser/clipboard.ts';
import '../../platform/electron-browser/loginItem.ts';
import '../../platform/electron-browser/request.ts';

import '../browser/style.css';
import '../contrib/image-portal/browser/imagePortal.contribution.ts';
import '../contrib/image-portal/electron-browser/imagePortal.contribution.ts';
import '../contrib/settings/browser/settings.contribution.ts';
import '../contrib/snippets/browser/snippets.contribution.ts';
import '../contrib/snippets/electron-browser/snippets.contribution.ts';

import { main } from './desktop.main.ts';

if (vscode.platform == 'darwin') {
	await import('./workbench.main.mac.ts');
}

main();
