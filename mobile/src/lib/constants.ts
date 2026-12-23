import appConfig from '../../app.json';

/** Versão do texto de privacidade aceito no primeiro acesso (registrada nas configurações). */
export const PRIVACY_VERSION = '1.0';

/** Fonte única: app.json (suba com `npm run release:prepare`; um teste confere os outros arquivos). */
export const APP_VERSION: string = appConfig.expo.version;

/** Número interno do build e, nos APKs gerados pelo GitHub, o commit de origem. Ex.: "build 10100 · 1a2b3c4". */
export const BUILD_LABEL: string = ['build ' + appConfig.expo.android.versionCode, process.env.EXPO_PUBLIC_BUILD_COMMIT].filter(Boolean).join(' · ');
