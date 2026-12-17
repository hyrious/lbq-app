import '../../platform/electron-main/appData.ts';
import '../../platform/electron-main/clipboard.ts';
import '../../platform/electron-main/loginItem.ts';
import '../../platform/electron-main/request.ts';
import '../../workbench/contrib/image-portal/electron-main/imageService.ts';
import '../../workbench/contrib/snippets/electron-main/snippetsService.ts';

if (process.platform == 'darwin') {
	await import('./app.contribution.mac.ts');
}
