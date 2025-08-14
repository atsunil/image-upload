document.addEventListener('DOMContentLoaded', () => {
    const uploadForm = document.getElementById('uploadForm');
    const imageInput = document.getElementById('imageInput');
    const imageList = document.getElementById('imageList');
    const statusMessage = document.getElementById('statusMessage');
    const previewPopup = document.getElementById('imagePreview');
    const previewImg = previewPopup.querySelector('img');

    // Load images from server
    const loadImages = async () => {
        try {
            const res = await fetch('/images');
            const images = await res.json();
            imageList.innerHTML = '';

            images.forEach(filename => {
                const li = document.createElement('li');
                li.textContent = filename;
                li.dataset.imagePath = `/uploads/${filename}`;

                // Delete button
                const deleteBtn = document.createElement('button');
                deleteBtn.textContent = '🗑️';
                deleteBtn.title = 'Delete image';

                deleteBtn.addEventListener('click', async (e) => {
                    e.stopPropagation();
                    const confirmed = confirm(`Delete "${filename}"?`);
                    if (!confirmed) return;

                    const res = await fetch(`/images/${filename}`, {
                        method: 'DELETE'
                    });

                    if (res.ok) {
                        li.remove();
                    } else {
                        alert('Failed to delete image');
                    }
                });

                li.appendChild(deleteBtn);
                imageList.appendChild(li);
            });
        } catch (err) {
            console.error('Failed to load images', err);
        }
    };

    // Handle image upload
    uploadForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const file = imageInput.files[0];
        if (!file) {
            statusMessage.textContent = 'Please select an image.';
            return;
        }

        const formData = new FormData();
        formData.append('imageFile', file);

        statusMessage.textContent = 'Uploading...';

        try {
            const res = await fetch('/upload', {
                method: 'POST',
                body: formData
            });

            if (!res.ok) throw new Error('Upload failed');

            statusMessage.textContent = 'Upload successful!';
            uploadForm.reset();
            loadImages();
        } catch (err) {
            console.error(err);
            statusMessage.textContent = 'Upload failed.';
        }
    });

    // Hover preview (follow mouse)
    imageList.addEventListener('mousemove', (e) => {
        if (e.target.tagName === 'LI') {
            const path = e.target.dataset.imagePath;
            if (path) {
                previewImg.src = path;
                previewPopup.style.display = 'block';
                previewPopup.style.left = `${e.pageX + 15}px`;
                previewPopup.style.top = `${e.pageY + 15}px`;
            }
        }
    });

    // Hide preview when leaving the list
    imageList.addEventListener('mouseleave', () => {
        previewPopup.style.display = 'none';
    });

    // Hide preview when hovering over delete button
    imageList.addEventListener('mouseover', (e) => {
        if (e.target.tagName === 'BUTTON') {
            previewPopup.style.display = 'none';
        }
    });

    // Initial load
    loadImages();
});
