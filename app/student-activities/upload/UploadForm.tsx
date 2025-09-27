"use client";

import { useState, useCallback, useEffect } from 'react';
import { useDropzone } from 'react-dropzone';
import { Student, StudentActivityPhoto } from '@prisma/client';
import Image from 'next/image';

interface FileWithPreview extends File {
  preview: string;
}

interface UploadFormProps {
  students: Student[];
}

export default function UploadForm({ students }: UploadFormProps) {
  const [files, setFiles] = useState<FileWithPreview[]>([]);
  const [studentId, setStudentId] = useState(students[0]?.id || '');
  const [title, setTitle] = useState('');
  const [detail, setDetail] = useState('');
  const [date, setDate] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploadedPhotos, setUploadedPhotos] = useState<StudentActivityPhoto[]>([]);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const filesWithPreview = acceptedFiles.map(file => Object.assign(file, {
      preview: URL.createObjectURL(file)
    }));
    setFiles(prevFiles => [...prevFiles, ...filesWithPreview]);
  }, []);

  useEffect(() => {
    // Make sure to revoke the data uris to avoid memory leaks
    return () => files.forEach(file => URL.revokeObjectURL(file.preview));
  }, [files]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': ['.jpeg', '.png', '.jpg', '.gif'] },
    multiple: true,
  });

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (files.length === 0 || !studentId || !title || !date) {
      setError('Please fill in all required fields and select at least one file.');
      return;
    }

    setLoading(true);
    setError(null);
    setUploadedPhotos([]);

    const formData = new FormData();
    formData.append('studentId', studentId);
    formData.append('title', title);
    formData.append('detail', detail);
    formData.append('date', date);
    files.forEach(file => {
      formData.append('files', file);
    });

    try {
      const res = await fetch('/api/student-activities/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();

      if (data.success) {
        setUploadedPhotos(data.photos);
        setFiles([]); // Clear files after successful upload
      } else {
        setError(data.error || 'An unknown error occurred.');
      }
    } catch (err) {
      setError('Failed to upload files. Please check the console for more details.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto mt-10 p-8 border rounded-lg shadow-lg bg-white">
      <h1 className="text-2xl font-bold mb-6 text-gray-800">Upload Student Activity</h1>
      
      <form onSubmit={handleUpload}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div>
            <label htmlFor="studentId" className="block text-sm font-medium text-gray-700 mb-1">Student</label>
            <select
              id="studentId"
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              required
            >
              <option value="" disabled>Select a student</option>
              {students.map(student => (
                <option key={student.id} value={student.id}>
                  {student.name} ({student.id})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="date" className="block text-sm font-medium text-gray-700 mb-1">Activity Date</label>
            <input
              id="date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              required
            />
          </div>
        </div>

        <div className="mb-6">
          <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">Activity Title</label>
          <input
            id="title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
            required
          />
        </div>

        <div className="mb-6">
          <label htmlFor="detail" className="block text-sm font-medium text-gray-700 mb-1">Details (Optional)</label>
          <textarea
            id="detail"
            value={detail}
            onChange={(e) => setDetail(e.target.value)}
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
          />
        </div>

        <div
          {...getRootProps()}
          className={`h-40 border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition flex justify-center items-center
          ${isDragActive ? "bg-indigo-50 border-indigo-400" : "border-gray-300 hover:border-gray-400"}`}
        >
          <input {...getInputProps()} />
          {isDragActive ? (
            <p className="text-indigo-600">Drop the files here ...</p>
          ) : (
            <p className="text-gray-500">Drag &#39;n&#39; drop some files here, or click to select files</p>
          )}
        </div>

        {files.length > 0 && (
          <div className="mt-6">
            <h3 className="font-semibold text-gray-700 mb-2">Image Previews:</h3>
            <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {files.map((file, i) => (
                <div key={i} className="relative aspect-square border rounded-lg overflow-hidden">
                  <Image
                    src={file.preview}
                    alt={`Preview of ${file.name}`}
                    layout="fill"
                    objectFit="cover"
                    onLoad={() => { URL.revokeObjectURL(file.preview) }} // free memory
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="mt-6 w-full px-4 py-2 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 disabled:bg-indigo-300 transition"
        >
          {loading ? 'Uploading...' : 'Upload Activity'}
        </button>
      </form>

      {error && <p className="mt-4 text-sm text-red-600 bg-red-100 p-3 rounded-md">{error}</p>}

      {uploadedPhotos.length > 0 && (
        <div className="mt-6">
          <h2 className="font-semibold text-green-700">Upload Successful!</h2>
          <ul className="list-disc list-inside text-sm text-gray-800 mt-2">
            {uploadedPhotos.map((photo) => (
              <li key={photo.id}>
                <a href={photo.url} target="_blank" rel="noopener noreferrer" className="text-blue-600 underline hover:text-blue-800">
                  {photo.filename}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
