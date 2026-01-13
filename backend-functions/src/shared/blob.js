const {
  StorageSharedKeyCredential,
  generateBlobSASQueryParameters,
  BlobSASPermissions,
} = require("@azure/storage-blob");

// ✅ YOUR FIX: Use YOUR SAS token that works until Jan 15, 2026
const SAS_TOKEN = "?sp=rcwdl&st=2026-01-12T16:18:14Z&se=2026-01-15T00:33:14Z&spr=https&sv=2024-11-04&sr=c&sig=hUVW8lvnr3c5PCjEfKhCPMBCkrlwJULNBhqlCG%2Brad0%3D";

// ✅ FIXED: Returns FULL URL with SAS token for VIEWING
function getPublicMediaUrl(blobName) {
  const accountName = "sameer1768228960";
  const containerName = "media";
  
  // ✅ CORRECT: Direct blob URL + SAS token (NO API URL prepended!)
  return `https://${accountName}.blob.core.windows.net/${containerName}/${blobName}${SAS_TOKEN}`;
}

// Generate SAS for UPLOADS only (not for viewing)
function makeUploadSasUrl({ blobName, expiresMinutes = 15 }) {
  const accountName = "sameer1768228960";
  const accountKey = "AzqxL0YuaD1lE2SrwgwiA8+3nQAzreTug/MoyipebHSjJiGKxVoJejekgfSTf5Kh7oYm8tjnf7I4+AStx7Yknw==";
  const containerName = "media";

  const cred = new StorageSharedKeyCredential(accountName, accountKey);

  const sas = generateBlobSASQueryParameters(
    {
      containerName,
      blobName,
      permissions: BlobSASPermissions.parse("cw"), // create + write only
      expiresOn: new Date(Date.now() + expiresMinutes * 60 * 1000),
    },
    cred
  ).toString();

  return `https://${accountName}.blob.core.windows.net/${containerName}/${blobName}?${sas}`;
}

module.exports = { 
  getPublicMediaUrl, 
  makeUploadSasUrl 
};