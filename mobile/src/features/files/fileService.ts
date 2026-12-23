import * as DocumentPicker from 'expo-document-picker';
import { Directory, File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';
import { AttachmentTooLargeError, MAX_ATTACHMENT_BYTES } from '../../data/repositories/attachments';

export interface PickedFile {
  name: string;
  mimeType: string | null;
  size: number;
  base64: string;
}

function stripDataUrl(value: string): string {
  const comma = value.indexOf(',');
  return value.startsWith('data:') && comma >= 0 ? value.slice(comma + 1) : value;
}

/** O seletor deixa uma cópia do arquivo (exame, backup) no cache do app: depois de lida, ela é apagada. */
function discardCopy(uri: string): void {
  if (Platform.OS === 'web') return;
  try {
    new File(uri).delete();
  } catch {
    // O sistema também limpa o cache; não vale interromper por isso.
  }
}

async function readCopy(uri: string, read: (file: File) => Promise<string>): Promise<string> {
  try {
    return await read(new File(uri));
  } finally {
    discardCopy(uri);
  }
}

/** Seleciona um arquivo do aparelho/computador (exame, foto, PDF) e devolve o conteúdo em base64. */
export async function pickFile(): Promise<PickedFile | null> {
  const result = await DocumentPicker.getDocumentAsync({ copyToCacheDirectory: true, base64: true, multiple: false });
  if (result.canceled || !result.assets?.[0]) return null;

  const asset = result.assets[0];
  // Antes de ler: um vídeo grande inteiro na memória derrubaria o app.
  if (asset.size && asset.size > MAX_ATTACHMENT_BYTES) {
    discardCopy(asset.uri);
    throw new AttachmentTooLargeError('Arquivo maior que 10 MB.');
  }
  const base64 = Platform.OS === 'web' ? stripDataUrl(asset.base64 ?? asset.uri) : await readCopy(asset.uri, (file) => file.base64());

  return {
    name: asset.name,
    mimeType: asset.mimeType ?? null,
    size: asset.size ?? Math.floor((base64.length * 3) / 4),
    base64,
  };
}

/** Lê um arquivo de texto escolhido pelo usuário (ex.: backup .json). */
export async function pickTextFile(): Promise<string | null> {
  const result = await DocumentPicker.getDocumentAsync({ copyToCacheDirectory: true, type: ['application/json', '*/*'], base64: false });
  if (result.canceled || !result.assets?.[0]) return null;

  const asset = result.assets[0];
  if (Platform.OS === 'web') return asset.file ? asset.file.text() : fetch(asset.uri).then((r) => r.text());
  return readCopy(asset.uri, (file) => file.text());
}

function downloadOnWeb(blob: Blob, name: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = name;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/**
 * Arquivo temporário entregue ao "Compartilhar". A pasta é esvaziada a cada
 * novo envio: backups e exames não se acumulam no cache do aparelho — um
 * backup sem senha é uma cópia completa dos dados dos pacientes (LGPD,
 * minimização).
 */
function shareableFile(name: string): File {
  const folder = new Directory(Paths.cache, 'compartilhar');
  if (folder.exists) folder.delete();
  folder.create({ intermediates: true });
  return new File(folder, name);
}

function base64ToBytes(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

/**
 * Abre o menu "Compartilhar" do celular (salvar no Google Drive, iCloud,
 * WhatsApp, e-mail...) — no navegador, baixa o arquivo.
 */
export async function shareBase64File(name: string, mimeType: string | null, base64: string): Promise<void> {
  if (Platform.OS === 'web') {
    downloadOnWeb(new Blob([base64ToBytes(base64) as BlobPart], { type: mimeType ?? 'application/octet-stream' }), name);
    return;
  }

  const file = shareableFile(name);
  file.write(base64, { encoding: 'base64' });
  await Sharing.shareAsync(file.uri, { mimeType: mimeType ?? undefined, dialogTitle: name });
}

export async function shareTextFile(name: string, mimeType: string, text: string): Promise<void> {
  if (Platform.OS === 'web') {
    downloadOnWeb(new Blob([text], { type: mimeType }), name);
    return;
  }

  const file = shareableFile(name);
  file.write(text);
  await Sharing.shareAsync(file.uri, { mimeType, dialogTitle: name });
}
