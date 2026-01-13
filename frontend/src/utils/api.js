export const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:7071/api";

// ✅ FIX for wrong image URLs
export function fixImageUrl(url) {
    if (!url) return url;
    
    // If URL contains API domain concatenated with blob URL (your current error)
    if (url.includes('fncloudmedia1768229424.azurewebsites.net/apihttps://')) {
        // Extract just the blob URL part
        const fixedUrl = url.replace('https://fncloudmedia1768229424.azurewebsites.net/api', '');
        console.log('Fixed concatenated URL:', fixedUrl);
        return fixedUrl;
    }
    
    // If it's a blob URL without proper SAS token
    if (url.includes('.blob.core.windows.net/media/') && !url.includes('sp=rcwdl')) {
        const blobName = url.split('/media/')[1];
        const sasToken = '?sp=rcwdl&st=2026-01-12T16:18:14Z&se=2026-01-15T00:33:14Z&spr=https&sv=2024-11-04&sr=c&sig=hUVW8lvnr3c5PCjEfKhCPMBCkrlwJULNBhqlCG%2Brad0%3D';
        const fixedUrl = `https://sameer1768228960.blob.core.windows.net/media/${blobName}${sasToken}`;
        console.log('Added SAS token to URL:', fixedUrl);
        return fixedUrl;
    }
    
    return url;
}

// Enhanced fetchPosts with URL fixing
export const fetchPosts = async (token) => {
    try {
        const res = await fetch(`${API_BASE}/posts`, {
            headers: { Authorization: `Bearer ${token}` },
        });

        const data = await res.json();
        if (!res.ok) {
            throw new Error(data.message || "Failed to load posts");
        }

        // ✅ Fix all image URLs in posts
        const fixedPosts = data.map(post => ({
            ...post,
            mediaUrl: fixImageUrl(post.mediaUrl)
        }));

        return fixedPosts;
    } catch (error) {
        console.error('Error fetching posts:', error);
        throw error;
    }
};

// ✅ Test if an image exists
export const testImageUrl = async (url) => {
    try {
        const res = await fetch(url, { method: 'HEAD' });
        return res.ok;
    } catch {
        return false;
    }
};