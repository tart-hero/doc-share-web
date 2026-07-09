const uploadForm = document.getElementById('uploadForm');
const documentFileInput = document.getElementById('documentFile');
const driveLinkInput = document.getElementById('driveLink');
const fileNameInput = document.getElementById('fileName');
const mimeTypeInput = document.getElementById('mimeType');
const fileDataInput = document.getElementById('fileData');

if (uploadForm && documentFileInput) {
    documentFileInput.addEventListener('change', () => {
        fileDataInput.value = '';
        fileNameInput.value = '';
        mimeTypeInput.value = '';
    });

    uploadForm.addEventListener('submit', async (event) => {
        const file = documentFileInput.files[0];
        const driveLink = (driveLinkInput.value || '').trim();

        if (!file && !driveLink) {
            event.preventDefault();
            alert('Vui lòng chọn tệp tài liệu hoặc nhập link Google Drive.');
            return;
        }

        if (file && driveLink) {
            event.preventDefault();
            alert('Chỉ chọn một nguồn tài liệu: tệp hoặc link Google Drive.');
            return;
        }

        if (driveLink) {
            fileDataInput.value = '';
            fileNameInput.value = '';
            mimeTypeInput.value = '';
            return;
        }

        if (file.size > 10 * 1024 * 1024) {
            event.preventDefault();
            alert('Tệp vượt quá 10MB.');
            return;
        }

        if (!fileDataInput.value) {
            event.preventDefault();
            const base64 = await readFileAsBase64(file);
            fileNameInput.value = file.name;
            mimeTypeInput.value = file.type;
            fileDataInput.value = base64;
            uploadForm.requestSubmit();
        }
    });
}

function readFileAsBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();

        reader.onload = () => {
            const result = reader.result || '';
            resolve(String(result).split(',').pop());
        };

        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}
