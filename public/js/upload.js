const uploadForm = document.getElementById('uploadForm');
const documentFileInput = document.getElementById('documentFile');
const fileNameInput = document.getElementById('fileName');
const mimeTypeInput = document.getElementById('mimeType');
const fileDataInput = document.getElementById('fileData');

if (uploadForm && documentFileInput) {
    uploadForm.addEventListener('submit', async (event) => {
        const file = documentFileInput.files[0];

        if (!file) {
            event.preventDefault();
            alert('Vui lòng chọn tệp tài liệu trước khi tải lên.');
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
