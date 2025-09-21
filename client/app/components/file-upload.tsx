'use client';

import * as React from 'react';
import { Upload } from 'lucide-react';

const FileUploadComponent: React.FC = () => {
  const [uploading, setUploading] = React.useState(false);
  const [status, setStatus] = React.useState<string | null>(null);

  const handleFileUploadButtonClick = () => {
    const el = document.createElement('input');
    el.setAttribute('type', 'file');
    el.setAttribute('accept', 'application/pdf');

    el.addEventListener('change', async () => {
      if (el.files && el.files.length > 0) {
        const file = el.files.item(0);
        if (file) {
          try {
            setUploading(true);
            setStatus(null);

            const formData = new FormData();
            formData.append('pdf', file);

            const res = await fetch('http://localhost:8000/upload/pdf', {
              method: 'POST',
              body: formData,
            });

            if (res.ok) {
              setStatus('✅ File uploaded successfully');
            } else {
              setStatus('⚠️ Upload failed');
            }
          } catch (error) {
            console.error('Upload error:', error);
            setStatus('❌ Error uploading file');
          } finally {
            setUploading(false);
          }
        }
      }
    });

    el.click();
  };

  return (
    <div className="bg-slate-900 text-white shadow-2xl flex flex-col items-center justify-center p-6 rounded-lg border-white border-2 cursor-pointer hover:bg-slate-800 transition"
      onClick={handleFileUploadButtonClick}
    >
      <Upload size={40} className="mb-2" />
      <h3 className="text-lg font-semibold">Upload PDF File</h3>
      {uploading && <p className="mt-2 text-sm animate-pulse">Uploading...</p>}
      {status && <p className="mt-2 text-sm">{status}</p>}
    </div>
  );
};

export default FileUploadComponent;
