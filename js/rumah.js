// Web mandiri: semua berjalan di perangkat. Progres disimpan di sini dan, bila masuk dengan Google, di ruang tersembunyi Drive milik penggunanya.
export const MANDIRI = true, GOOGLE = { id: '624598528144-14pt1le81jqurjat2m4f45l2ruipiprr.apps.googleusercontent.com', masuk: 'https://accounts.google.com/o/oauth2/v2/auth', api: 'https://www.googleapis.com' };
export const GITHUB = 'Futuredocan/Futuredocan.github.io'; // repo web ini, tempat daftar akun disimpan
export const pakai = async n => n === 'mcp' && GOOGLE.id ? (await import('./google.js')).jembatan() : null;
export const hot = null;
