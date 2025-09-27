import { NextRequest, NextResponse } from 'next/server';
import { writeFile } from 'fs/promises';
import path from 'path';
import prisma from '../../../../prisma/client';
import { v4 as uuidv4 } from 'uuid';
import fs from 'fs';

// Ensure the upload directory exists
const uploadDir = path.join(process.cwd(), 'public', 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const files = formData.getAll('files') as File[];
    const studentId = formData.get('studentId') as string;
    const title = formData.get('title') as string;
    const detail = formData.get('detail') as string | null;
    const date = formData.get('date') as string;

    // 1. Validate input
    if (!files || files.length === 0) {
      return NextResponse.json({ success: false, error: 'No files uploaded.' }, { status: 400 });
    }
    if (!studentId || !title || !date) {
      return NextResponse.json({ success: false, error: 'Missing required fields: studentId, title, date.' }, { status: 400 });
    }

    // 2. Check if student exists
    const student = await prisma.student.findUnique({ where: { id: studentId } });
    if (!student) {
      return NextResponse.json({ success: false, error: 'Student not found.' }, { status: 404 });
    }

    // 3. Create a new StudentActivity
    const newActivity = await prisma.studentActivity.create({
      data: {
        title,
        detail,
        date: new Date(date),
        studentId,
      },
    });

    const uploadedPhotos = [];

    // 4. Process each file
    for (const file of files) {
      // Check if the file is an image
      if (!file.type.startsWith('image/')) {
        console.warn(`Skipping non-image file: ${file.name}`);
        continue; // Skip this file
      }

      const buffer = Buffer.from(await file.arrayBuffer());
      const filename = `${uuidv4()}-${file.name.replace(/\s/g, '_')}`;
      const filePath = path.join(uploadDir, filename);

      // Save file to the server
      await writeFile(filePath, buffer);

      const url = `/uploads/${filename}`;

      // Save photo metadata to the database
      const savedPhoto = await prisma.studentActivityPhoto.create({
        data: {
          filename: file.name,
          url,
          activityId: newActivity.id,
        },
      });
      uploadedPhotos.push(savedPhoto);
    }
    
    if (uploadedPhotos.length === 0) {
        // If no valid images were uploaded, rollback the activity creation
        await prisma.studentActivity.delete({ where: { id: newActivity.id } });
        return NextResponse.json({ success: false, error: 'No valid image files were uploaded.' }, { status: 400 });
    }

    return NextResponse.json({ success: true, photos: uploadedPhotos });
  } catch (error) {
    console.error('Error uploading files:', error);
    return NextResponse.json({ success: false, error: 'Internal Server Error' }, { status: 500 });
  }
}
