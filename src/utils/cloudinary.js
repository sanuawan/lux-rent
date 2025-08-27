export const uploadToCloudinary = async (file) => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', 'rental-upload');
  formData.append('cloud_name', 'dh7zzxp9y');
  formData.append('api_key', '113898653422331');

  try {
    const response = await fetch('https://api.cloudinary.com/v1_1/dh7zzxp9y/image/upload', {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      throw new Error('Image upload failed');
    }

    const data = await response.json();
    return data.secure_url;
  } catch (error) {
    console.error('Error uploading image:', error);
    throw error;
  }
};